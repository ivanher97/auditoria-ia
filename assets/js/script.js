/* ==========================================================================
   script.js · Landing. Requiere site.js antes (SITE_CONFIG, siteTrack).
   ========================================================================== */
document.addEventListener('DOMContentLoaded', function () {
    'use strict';
    var cfg = window.SITE_CONFIG || {};

    /* ── 1. Menú móvil ──────────────────────────────────────────────────── */
    var toggle = document.querySelector('.nav-toggle');
    var menu = document.getElementById('nav-menu');
    var toggleLabel = toggle ? toggle.querySelector('.visually-hidden') : null;

    function setMenu(open) {
        if (!toggle || !menu) return;
        toggle.setAttribute('aria-expanded', String(open));
        menu.classList.toggle('is-open', open);
        if (toggleLabel) toggleLabel.textContent = open ? 'Cerrar menú' : 'Abrir menú';
    }

    if (toggle && menu) {
        toggle.addEventListener('click', function () {
            setMenu(toggle.getAttribute('aria-expanded') !== 'true');
        });
        menu.addEventListener('click', function (e) {
            if (e.target.closest('a')) setMenu(false);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
                setMenu(false);
                toggle.focus();
            }
        });
        window.matchMedia('(min-width: 901px)').addEventListener('change', function (mq) {
            if (mq.matches) setMenu(false);
        });
    }

    /* ── 2. Sombra de la cabecera al hacer scroll ───────────────────────── */
    var header = document.querySelector('.site-header');
    if (header) {
        var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* ── 3. Formulario de contacto ──────────────────────────────────────── */
    var form = document.getElementById('contact-form');
    if (form) {
        var status = form.querySelector('.form-status');
        var submitBtn = form.querySelector('button[type="submit"]');

        var setStatus = function (msg, kind) {
            status.textContent = msg;
            status.classList.toggle('is-error', kind === 'error');
            status.classList.toggle('is-ok', kind === 'ok');
        };

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            var firstInvalid = null;
            form.querySelectorAll('[required]').forEach(function (field) {
                var valid = field.type === 'checkbox' ? field.checked : field.checkValidity() && field.value.trim() !== '';
                field.setAttribute('aria-invalid', valid ? 'false' : 'true');
                if (!valid && !firstInvalid) firstInvalid = field;
            });
            if (firstInvalid) {
                setStatus(firstInvalid.type === 'checkbox'
                    ? 'Para enviar el mensaje tienes que aceptar la política de privacidad.'
                    : 'Revisa los campos marcados: nombre, un correo válido y la tarea son obligatorios.', 'error');
                firstInvalid.focus();
                return;
            }
            if (form.elements._gotcha && form.elements._gotcha.value) return; // bot

            var data = {
                nombre: form.elements.nombre.value.trim(),
                empresa: form.elements.empresa.value.trim(),
                email: form.elements.email.value.trim(),
                tarea: form.elements.tarea.value.trim()
            };

            /* Sin servicio de formularios configurado: se abre el correo del visitante */
            if (!cfg.formEndpoint) {
                var body = 'Nombre: ' + data.nombre + '\nEmpresa: ' + (data.empresa || '-') +
                    '\nCorreo: ' + data.email + '\n\nTarea que quiero automatizar:\n' + data.tarea;
                window.location.href = 'mailto:' + cfg.contactEmail +
                    '?subject=' + encodeURIComponent('Diagnóstico gratuito: ' + (data.empresa || data.nombre)) +
                    '&body=' + encodeURIComponent(body);
                setStatus('Se ha abierto tu programa de correo con el mensaje preparado. Si no se abre, escríbeme a ' +
                    cfg.contactEmail + '.', 'ok');
                return;
            }

            submitBtn.disabled = true;
            setStatus('Enviando…');
            fetch(cfg.formEndpoint, {
                method: 'POST',
                headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            }).then(function (res) {
                if (!res.ok) throw new Error('HTTP ' + res.status);
                form.reset();
                setStatus('Mensaje enviado. Te respondo en menos de 24 h laborables.', 'ok');
                if (window.siteTrack) window.siteTrack('Formulario enviado', {});
            }).catch(function () {
                setStatus('No se ha podido enviar. Escríbeme a ' + cfg.contactEmail + ' o por WhatsApp.', 'error');
            }).finally(function () {
                submitBtn.disabled = false;
            });
        });

        form.addEventListener('input', function (e) {
            if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false');
        });
    }

    /* ── 4. Navegadores integrados (Instagram/Facebook) ─────────────────────
       Bloquean los enlaces a apps externas como LinkedIn y devuelven al
       usuario a la página sin avisar: se copia el enlace y se explica. */
    if (/Instagram|FBAN|FBAV/i.test(navigator.userAgent)) {
        var toast = document.createElement('div');
        toast.className = 'inapp-toast';
        toast.setAttribute('role', 'status');
        document.body.appendChild(toast);
        var toastTimeout;

        document.querySelectorAll('a[href*="linkedin.com"]').forEach(function (link) {
            link.addEventListener('click', function (e) {
                e.preventDefault();
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(link.href).catch(function () {});
                }
                toast.textContent = 'Enlace copiado. Ábrelo pegándolo en Safari o Chrome: Instagram no permite abrirlo directamente.';
                toast.classList.add('visible');
                clearTimeout(toastTimeout);
                toastTimeout = setTimeout(function () { toast.classList.remove('visible'); }, 6000);
            });
        });
    }
});
