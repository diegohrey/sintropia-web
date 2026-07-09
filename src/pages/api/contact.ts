import type { APIRoute } from 'astro';

// Este endpoint corre como Cloudflare Worker en producción.
// Recibe el POST del formulario, valida los campos y llama la API de Resend.

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const data = await request.formData();

    const nombre       = data.get('nombre')?.toString().trim()       ?? '';
    const email        = data.get('email')?.toString().trim()        ?? '';
    const organizacion = data.get('organizacion')?.toString().trim() ?? 'No especificada';
    const interes      = data.get('interes')?.toString().trim()      ?? 'No especificado';
    const mensaje      = data.get('mensaje')?.toString().trim()      ?? '';

    // Validación básica
    if (!nombre || !email || !mensaje) {
      return new Response(
        JSON.stringify({ error: 'Por favor completa todos los campos requeridos.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new Response(
        JSON.stringify({ error: 'El correo electrónico no es válido.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const resendKey = import.meta.env.RESEND_API_KEY;

    if (!resendKey) {
      console.error('RESEND_API_KEY no configurada.');
      return new Response(
        JSON.stringify({ error: 'El servicio de email no está configurado. Contáctanos directamente.' }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Email de notificación a SINTROPIA
    const htmlNotificacion = `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /></head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #F8FAFC; padding: 40px 0; margin: 0;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0"
          style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background: #0B3A82; padding: 32px 40px;">
              <p style="margin:0; color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">
                SINTROPIA
              </p>
              <p style="margin: 4px 0 0; color: #93C5FD; font-size: 11px; letter-spacing: 3px; text-transform: uppercase;">
                Nuevo mensaje de contacto
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 40px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #F1F5F9;">
                    <span style="font-size: 11px; color: #94A3B8; text-transform: uppercase; letter-spacing: 1px;">Nombre</span>
                    <p style="margin: 4px 0 0; font-size: 16px; font-weight: 600; color: #0F172A;">${nombre}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #F1F5F9;">
                    <span style="font-size: 11px; color: #94A3B8; text-transform: uppercase; letter-spacing: 1px;">Email</span>
                    <p style="margin: 4px 0 0; font-size: 16px; font-weight: 600; color: #0F172A;">
                      <a href="mailto:${email}" style="color: #0B3A82; text-decoration: none;">${email}</a>
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #F1F5F9;">
                    <span style="font-size: 11px; color: #94A3B8; text-transform: uppercase; letter-spacing: 1px;">Organización</span>
                    <p style="margin: 4px 0 0; font-size: 16px; font-weight: 600; color: #0F172A;">${organizacion}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #F1F5F9;">
                    <span style="font-size: 11px; color: #94A3B8; text-transform: uppercase; letter-spacing: 1px;">Interés</span>
                    <p style="margin: 4px 0 0;">
                      <span style="background: #EFF6FF; color: #0B3A82; font-size: 13px; font-weight: 600; padding: 4px 12px; border-radius: 20px;">${interes}</span>
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 20px 0 0;">
                    <span style="font-size: 11px; color: #94A3B8; text-transform: uppercase; letter-spacing: 1px;">Mensaje</span>
                    <p style="margin: 8px 0 0; font-size: 15px; color: #334155; line-height: 1.7; background: #F8FAFC; padding: 16px; border-radius: 10px; border-left: 3px solid #00B894;">
                      ${mensaje.replace(/\n/g, '<br>')}
                    </p>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" style="margin-top: 32px;">
                <tr>
                  <td align="center">
                    <a href="mailto:${email}?subject=Re: ${interes} — SINTROPIA"
                      style="display: inline-block; background: #0B3A82; color: #ffffff; font-size: 14px; font-weight: 700; padding: 14px 28px; border-radius: 10px; text-decoration: none;">
                      Responder a ${nombre}
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background: #F8FAFC; padding: 20px 40px; border-top: 1px solid #E2E8F0;">
              <p style="margin: 0; font-size: 12px; color: #94A3B8; text-align: center;">
                Mensaje enviado desde sintropia.uno · ${new Date().toLocaleDateString('es-CO', { dateStyle: 'long' })}
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    // Email de confirmación al usuario
    const htmlConfirmacion = `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /></head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #F8FAFC; padding: 40px 0; margin: 0;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0"
          style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">

          <tr>
            <td style="background: #0B3A82; padding: 32px 40px;">
              <p style="margin:0; color: #ffffff; font-size: 22px; font-weight: 800;">SINTROPIA</p>
              <p style="margin: 4px 0 0; color: #93C5FD; font-size: 11px; letter-spacing: 3px; text-transform: uppercase;">
                Imaginación · Conocimiento · Evolución
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 40px;">
              <h1 style="margin: 0 0 16px; font-size: 24px; font-weight: 800; color: #0F172A;">
                Recibimos tu mensaje, ${nombre}.
              </h1>
              <p style="margin: 0 0 20px; font-size: 15px; color: #475569; line-height: 1.7;">
                Gracias por contactar a SINTROPIA. Hemos recibido tu consulta sobre
                <strong>${interes}</strong> y nos pondremos en contacto contigo en menos de 24 horas hábiles.
              </p>
              <p style="margin: 0 0 32px; font-size: 15px; color: #475569; line-height: 1.7;">
                Mientras tanto, puedes explorar nuestras capacidades y casos de aplicación en el sitio web.
              </p>
              <a href="https://sintropia.uno/soluciones"
                style="display: inline-block; background: #00B894; color: #ffffff; font-size: 14px; font-weight: 700; padding: 14px 28px; border-radius: 10px; text-decoration: none;">
                Explorar capacidades →
              </a>
            </td>
          </tr>

          <tr>
            <td style="background: #F8FAFC; padding: 20px 40px; border-top: 1px solid #E2E8F0;">
              <p style="margin: 0; font-size: 12px; color: #94A3B8; text-align: center;">
                SINTROPIA · Bucaramanga, Colombia · sintropia@sintropia.uno
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    // Enviar email de notificación a SINTROPIA
    const resNotificacion = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'SINTROPIA Web <contacto@sintropia.uno>',
        to: ['sintropia@sintropia.uno'],
        reply_to: email,
        subject: `[Contacto] ${interes} — ${nombre}`,
        html: htmlNotificacion,
      }),
    });

    if (!resNotificacion.ok) {
      const err = await resNotificacion.text();
      console.error('Resend error (notificación):', err);
      return new Response(
        JSON.stringify({ error: 'Error al enviar el mensaje. Por favor intenta de nuevo.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Enviar confirmación al usuario (no crítico — ignorar fallo)
    fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'SINTROPIA <contacto@sintropia.uno>',
        to: [email],
        subject: 'Recibimos tu mensaje — SINTROPIA',
        html: htmlConfirmacion,
      }),
    }).catch(() => {});

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    console.error('Error inesperado en /api/contact:', err);
    return new Response(
      JSON.stringify({ error: 'Ocurrió un error inesperado. Por favor intenta de nuevo.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
