// Cloudflare Pages Function: POST /api/contact
// Valida el formulario y envía el mensaje por email usando Resend (https://resend.com).
//
// Variables de entorno requeridas (Cloudflare Pages > Settings > Environment variables):
//   RESEND_API_KEY  — clave de API de Resend
//   CONTACT_TO      — email que recibe los mensajes (enzogimenez742@gmail.com)
//   CONTACT_FROM    — remitente verificado en Resend, p. ej. "Portfolio <contacto@tudominio.com>"
//                     (para pruebas, Resend permite "onboarding@resend.dev")

const TYPES = [
  "Diseño UI/UX",
  "Sitio web",
  "Plataforma digital",
  "E-commerce",
  "Panel administrativo",
  "Oportunidad laboral",
  "Otro",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_BODY_BYTES = 16 * 1024;

function reply(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function oneLine(s) {
  return s.replace(/[\r\n]+/g, " ").trim();
}

function validate(data) {
  const errors = {};
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const type = typeof data.type === "string" ? data.type.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";

  if (name.length < 2 || name.length > 120) errors.name = "Nombre inválido.";
  if (!EMAIL_RE.test(email) || email.length > 160) errors.email = "Email inválido.";
  if (!TYPES.includes(type)) errors.type = "Tipo de proyecto inválido.";
  if (message.length < 10 || message.length > 3000) errors.message = "Mensaje inválido.";

  return { errors, clean: { name, email, type, message } };
}

export async function onRequestPost({ request, env }) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) return reply(413, { ok: false, error: "Solicitud demasiado grande." });

  let raw;
  try {
    raw = await request.text();
  } catch {
    return reply(400, { ok: false, error: "No se pudo leer la solicitud." });
  }
  if (raw.length > MAX_BODY_BYTES) return reply(413, { ok: false, error: "Solicitud demasiado grande." });

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return reply(400, { ok: false, error: "Formato inválido." });
  }
  if (!data || typeof data !== "object") return reply(400, { ok: false, error: "Formato inválido." });

  // Campo trampa (honeypot): los bots lo completan, las personas no.
  // Respondemos OK sin enviar nada.
  if (typeof data.company === "string" && data.company.trim() !== "") {
    return reply(200, { ok: true });
  }

  const { errors, clean } = validate(data);
  if (Object.keys(errors).length) {
    return reply(422, { ok: false, error: "Revisá los campos marcados.", fields: errors });
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    console.error("Contact form: faltan variables RESEND_API_KEY, CONTACT_TO o CONTACT_FROM");
    return reply(500, { ok: false, error: "El servicio de contacto no está configurado." });
  }

  const text = [
    `Nombre: ${clean.name}`,
    `Email: ${clean.email}`,
    `Tipo de proyecto: ${clean.type}`,
    "",
    clean.message,
  ].join("\n");

  let upstream;
  try {
    upstream = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO],
        reply_to: clean.email,
        subject: oneLine(`Nuevo contacto: ${clean.type} — ${clean.name}`).slice(0, 200),
        text,
      }),
    });
  } catch (err) {
    console.error("Contact form: error de red con Resend", err);
    return reply(502, { ok: false, error: "No se pudo enviar el mensaje." });
  }

  if (!upstream.ok) {
    console.error("Contact form: Resend respondió", upstream.status, await upstream.text().catch(() => ""));
    return reply(502, { ok: false, error: "No se pudo enviar el mensaje." });
  }

  return reply(200, { ok: true });
}
