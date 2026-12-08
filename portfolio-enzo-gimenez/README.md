# Portfolio — Enzo Gimenez

Sitio estático de una sola página con un endpoint de formulario (Cloudflare Pages Function).

## Estructura
- `index.html` — todo el sitio (HTML, CSS y JavaScript sin dependencias).
- `functions/api/contact.js` — endpoint `POST /api/contact`: valida y envía el mensaje por email con Resend.
- `assets/enzo-gimenez.jpg` — fotografía optimizada.
- `assets/projects/` — capturas de los proyectos (`eclat.png`, `Altura.png`, `Novara.png`).

## Publicar en Cloudflare Pages
1. Creá un proyecto en Cloudflare Pages conectado a esta carpeta (o a un repositorio de GitHub).
   - Build command: *(vacío)*. Output directory: `/` (raíz).
   - Las funciones en `functions/` se despliegan solas.
2. Creá una cuenta en [Resend](https://resend.com) y generá una **API key**.
3. Para enviar desde tu propio dominio, verificalo en Resend. Para probar sin dominio, podés usar `onboarding@resend.dev`.
4. En Cloudflare Pages → Settings → Environment variables, agregá:
   - `RESEND_API_KEY` — la API key de Resend.
   - `CONTACT_TO` — `enzogimenez742@gmail.com`
   - `CONTACT_FROM` — remitente, por ejemplo `Portfolio <contacto@tudominio.com>` o `Portfolio <onboarding@resend.dev>`.
5. Volvé a desplegar (Deployments → Retry) para que tome las variables.

El formulario valida en el navegador y en el servidor, tiene protección anti-spam (campo trampa) y solo muestra "enviado" cuando el email realmente salió.

**Nota:** el formulario no funciona si abrís `index.html` directamente como archivo (`file://`); necesita el despliegue en Cloudflare Pages (o `wrangler pages dev` en local).

## Pendiente
- **Capturas de proyectos:** se muestran completas, sin recortes: el recuadro toma la proporción de cada imagen. Si las reemplazás, mantené el mismo nombre (respetando mayúsculas) o cambiá el `src` en `index.html`.
- **Textos de proyectos:** revisalos contra los sitios originales.

## Animaciones (capa añadida en `index.html`)
Todo está al final del CSS (`CAPA DE ANIMACIONES`) y en el último `<script>`. Si algo falla, el sitio sigue usable.
- Intro de marca (una vez por sesión) y barra de progreso de lectura.
- Titulares que se revelan palabra por palabra y brillo dorado en la palabra destacada del hero.
- Hero: fondo aurora que reacciona al puntero, foto con inclinación 3D y paralaje al hacer scroll.
- Cinta infinita de tecnologías (se arma sola con las tecnologías de la sección "Tecnologías").
- Servicios y tecnologías con luz que sigue al cursor; proyectos con cortina de revelado y paneo suave de la captura.
- Botones magnéticos, cursor personalizado (solo con mouse, no oculta el cursor del sistema) y pulso al enviar el formulario.
- Con `prefers-reduced-motion` se desactivan intro, cursor, cinta, aurora y revelados; el contenido queda visible.
- Las capturas de proyectos no se tocaron: siguen mostrando el panel de respaldo (las capturas se muestran completas).
