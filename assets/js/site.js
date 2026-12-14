/* ==========================================================================
   site.js · Configuración y comportamiento comunes a todas las páginas
   --------------------------------------------------------------------------
   Todo lo que depende de cuentas externas se configura AQUÍ, en un solo
   sitio. Mientras un valor esté vacío, la web sigue funcionando con la
   alternativa indicada.
   ========================================================================== */
window.SITE_CONFIG = {
    /* Agenda del diagnóstico: enlace público de una "Agenda de citas" de
       Google Calendar (Crear > Agenda de citas > Compartir > Página de
       reservas), p. ej. 'https://calendar.app.google/XXXXXXXX'.
       También vale un enlace de Cal.com o Calendly.
       Vacío → los botones "Reservar" abren WhatsApp. */
    bookingUrl: '',

    /* WhatsApp: número en formato internacional sin "+" y mensaje predefinido. */
    whatsappNumber: '34624124889',
    whatsappText: 'Hola Iván, me gustaría reservar mi sesión de diagnóstico gratuita de 15 min.',

    /* Formulario de contacto (Formspree o similar), p. ej.
       'https://formspree.io/f/abcdwxyz'.
       Vacío → el formulario abre el correo del visitante con los datos. */
    formEndpoint: '',
    contactEmail: 'ivan.herrero@proton.me',

    /* Analítica sin cookies (Plausible). Dominio tal como se dio de alta,
       p. ej. 'ivanher97.github.io'. Vacío → sin analítica. */
    plausibleDomain: '',
    plausibleScript: 'https://plausible.io/js/script.js'
};

(function () {
    'use strict';
    var cfg = window.SITE_CONFIG;

    /* ── Analítica sin cookies ──────────────────────────────────────────── */
    window.plausible = window.plausible || function () {
        (window.plausible.q = window.plausible.q || []).push(arguments);
    };
    if (cfg.plausibleDomain) {
        var s = document.createElement('script');
        s.defer = true;
        s.src = cfg.plausibleScript;
        s.setAttribute('data-domain', cfg.plausibleDomain);
        document.head.appendChild(s);
    }

    function track(name, props) {
        try { window.plausible(name, { props: props || {} }); } catch (e) { /* sin analítica */ }
    }
    window.siteTrack = track;

    /* ── Enlaces de reserva ─────────────────────────────────────────────── */
    var whatsappUrl = 'https://wa.me/' + cfg.whatsappNumber + '?text=' + encodeURIComponent(cfg.whatsappText);

    function wireBooking(root) {
        (root || document).querySelectorAll('a[data-booking]').forEach(function (a) {
            var channel = a.getAttribute('data-booking');
            if (channel === 'whatsapp') {
                a.href = whatsappUrl;
            } else if (cfg.bookingUrl) {
                a.href = cfg.bookingUrl;
            } else {
                a.href = whatsappUrl;
            }
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
        });
    }
    window.siteWireBooking = wireBooking;

    document.addEventListener('DOMContentLoaded', function () {
        wireBooking(document);

        /* Si hay agenda, el bloque de contacto la muestra como vía principal */
        document.querySelectorAll('[data-booking-only]').forEach(function (el) {
            el.hidden = !cfg.bookingUrl;
        });

        /* Un evento por clic en cualquier "Reservar" o vía de contacto */
        document.addEventListener('click', function (e) {
            var el = e.target.closest('[data-track]');
            if (!el) return;
            track(el.getAttribute('data-track'), {
                ubicacion: el.getAttribute('data-track-location') || 'sin-ubicacion',
                canal: el.hasAttribute('data-booking')
                    ? (el.getAttribute('data-booking') || (cfg.bookingUrl ? 'agenda' : 'whatsapp'))
                    : (el.getAttribute('data-track-channel') || 'otro'),
                pagina: location.pathname.split('/').pop() || 'index.html'
            });
        });
    });
})();
