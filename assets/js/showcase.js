/* ==========================================================================
   showcase.js · Comportamiento común a todos los casos.
   Cada página define antes sus datos en window.SHOWCASE:
     steps:       [{ t, hr, pm }]       pasos del pipeline (doble lectura)
     modules:     [{ c, s, d }]         módulos de la vista técnica (opcional)
     arch:        { clave: { t, d } }   piezas del diagrama (opcional)
     archDefault: 'clave'               pieza seleccionada al cargar
   Requiere site.js antes (enlaces de reserva y analítica).
   ========================================================================== */
(function () {
    'use strict';

    var data = window.SHOWCASE || {};
    var body = document.body;

    /* Orden de los casos para "Caso anterior / Caso siguiente" (mismo que la landing) */
    var CASES = [
        { file: 'Showcase_Licitaciones_Subscriber.html', name: 'Licitaciones Subscriber' },
        { file: 'Showcase_Offer_Subscriber.html', name: 'Offer Subscriber' },
        { file: 'Showcase_Licitaciones_Agents.html', name: 'Analizador de pliegos con IA' },
        { file: 'Showcase_CV_Auto.html', name: 'CV Auto Processor' },
        { file: 'Showcase_Consumo_Energetico.html', name: 'Monitor de Consumo Energético' },
        { file: 'Showcase_Email_Auto.html', name: 'Email Auto' },
        { file: 'Showcase_Annotations_App.html', name: 'Annotations App' }
    ];

    var HASH_TECH = '#tecnica';

    function escapeHtml(s) {
        return String(s).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }

    /* ── Vista general / técnica, reflejada en la URL ───────────────────── */
    var viewBtns = document.querySelectorAll('[data-view-btn]');

    function setView(view, updateUrl) {
        body.dataset.view = view;
        viewBtns.forEach(function (b) {
            var on = b.dataset.viewBtn === view;
            b.classList.toggle('active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        if (updateUrl && window.history && history.replaceState) {
            var url = location.pathname + location.search + (view === 'pm' ? HASH_TECH : '');
            history.replaceState(null, '', url);
        }
        renderStepDetail();
        renderModuleDetail();
    }

    function viewFromHash() {
        return location.hash === HASH_TECH ? 'pm' : 'hr';
    }

    viewBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            setView(btn.dataset.viewBtn, true);
            if (window.siteTrack) window.siteTrack('Cambio de vista', { vista: btn.dataset.viewBtn === 'pm' ? 'tecnica' : 'general' });
        });
    });
    window.addEventListener('hashchange', function () { setView(viewFromHash(), false); });

    /* ── Pasos del pipeline ─────────────────────────────────────────────── */
    var steps = data.steps || [];
    var stepsEl = document.getElementById('steps');
    var stepDetailEl = document.getElementById('stepDetail');
    var currentStep = 0;

    if (stepsEl) {
        stepsEl.setAttribute('role', 'tablist');
        stepsEl.setAttribute('aria-label', 'Pasos');
        steps.forEach(function (s, i) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'step' + (i === 0 ? ' active' : '');
            b.setAttribute('role', 'tab');
            b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
            b.setAttribute('aria-controls', 'stepDetail');
            b.innerHTML = '<span class="n">' + (i + 1) + '</span><span class="t">' + s.t + '</span>';
            b.addEventListener('click', function () {
                currentStep = i;
                stepsEl.querySelectorAll('.step').forEach(function (el, j) {
                    el.classList.toggle('active', j === i);
                    el.setAttribute('aria-selected', j === i ? 'true' : 'false');
                });
                renderStepDetail();
            });
            stepsEl.appendChild(b);
        });
    }
    if (stepDetailEl) {
        stepDetailEl.setAttribute('role', 'tabpanel');
        stepDetailEl.setAttribute('aria-live', 'polite');
    }

    function renderStepDetail() {
        if (!stepDetailEl || !steps.length) return;
        var s = steps[currentStep];
        var mode = body.dataset.view === 'pm' ? 'pm' : 'hr';
        stepDetailEl.innerHTML = '<h3>Paso ' + (currentStep + 1) + ' — ' + s.t + '</h3><p>' + s[mode] + '</p>';
    }

    /* ── Módulos (vista técnica) ────────────────────────────────────────── */
    var modules = data.modules || [];
    var modulesEl = document.getElementById('modules');
    var moduleDetailEl = document.getElementById('moduleDetail');
    var currentModule = 0;

    if (modulesEl) {
        modules.forEach(function (m, i) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'module' + (i === 0 ? ' active' : '');
            b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
            b.innerHTML = '<code>' + m.c + '</code><span>' + m.s + '</span>';
            b.addEventListener('click', function () {
                currentModule = i;
                modulesEl.querySelectorAll('.module').forEach(function (el, j) {
                    el.classList.toggle('active', j === i);
                    el.setAttribute('aria-pressed', j === i ? 'true' : 'false');
                });
                renderModuleDetail();
            });
            modulesEl.appendChild(b);
        });
    }
    if (moduleDetailEl) moduleDetailEl.setAttribute('aria-live', 'polite');

    function renderModuleDetail() {
        if (!moduleDetailEl || !modules.length) return;
        var m = modules[currentModule];
        moduleDetailEl.innerHTML = '<h3>' + m.c + ' · ' + m.s + '</h3><p>' + m.d + '</p>';
    }

    /* ── Diagrama de arquitectura ───────────────────────────────────────── */
    var arch = data.arch || {};
    var archDetailEl = document.getElementById('archDetail');
    var archNodes = document.querySelectorAll('[data-arch]');
    if (archDetailEl) archDetailEl.setAttribute('aria-live', 'polite');

    function selectArch(key) {
        if (!arch[key] || !archDetailEl) return;
        archNodes.forEach(function (n) {
            var on = n.dataset.arch === key;
            n.classList.toggle('on', on);
            n.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        archDetailEl.innerHTML = '<h3>' + arch[key].t + '</h3><p>' + arch[key].d + '</p>';
    }

    archNodes.forEach(function (n) {
        n.addEventListener('click', function () { selectArch(n.dataset.arch); });
        n.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectArch(n.dataset.arch); }
        });
    });

    /* ── Preguntas frecuentes (acordeón) ────────────────────────────────── */
    document.querySelectorAll('.faq-q').forEach(function (q, i) {
        var answer = q.nextElementSibling;
        if (answer && answer.classList.contains('faq-a')) {
            if (!answer.id) answer.id = 'faq-a-' + i;
            q.setAttribute('aria-controls', answer.id);
        }
        q.addEventListener('click', function () {
            var item = q.parentElement;
            var wasOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item.open').forEach(function (o) {
                o.classList.remove('open');
                o.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
            });
            if (!wasOpen) item.classList.add('open');
            q.setAttribute('aria-expanded', String(!wasOpen));
        });
    });

    /* ── Caso anterior / siguiente ──────────────────────────────────────── */
    var caseNav = document.getElementById('caseNav');
    if (caseNav) {
        var current = decodeURIComponent(location.pathname.split('/').pop());
        var idx = -1;
        CASES.forEach(function (c, i) { if (c.file === current) idx = i; });
        if (idx !== -1) {
            var prev = CASES[(idx - 1 + CASES.length) % CASES.length];
            var next = CASES[(idx + 1) % CASES.length];
            caseNav.innerHTML =
                '<a class="prev" href="' + prev.file + '"><span class="dir">' + arrow('left') + 'Caso anterior</span>' +
                '<span class="name">' + escapeHtml(prev.name) + '</span></a>' +
                '<a class="next" href="' + next.file + '"><span class="dir">Caso siguiente' + arrow('right') + '</span>' +
                '<span class="name">' + escapeHtml(next.name) + '</span></a>';
        } else {
            caseNav.hidden = true;
        }
    }

    function arrow(dir) {
        var d = dir === 'left' ? '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>' : '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>';
        return '<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24">' + d + '</svg>';
    }

    /* ── Botón de reserva fijo en móvil, desde el segundo pantallazo ────── */
    var sticky = document.querySelector('.sticky-cta');
    var finalCta = document.querySelector('.cta-final');
    if (sticky) {
        body.classList.add('has-sticky-cta');
        var finalVisible = false;
        var updateSticky = function () {
            var show = window.scrollY > window.innerHeight && !finalVisible;
            sticky.classList.toggle('is-visible', show);
            sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
            sticky.tabIndex = show ? 0 : -1;
        };
        if (finalCta && 'IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                finalVisible = entries[0].isIntersecting;
                updateSticky();
            }).observe(finalCta);
        }
        window.addEventListener('scroll', updateSticky, { passive: true });
        updateSticky();
    }

    /* ── Arranque ───────────────────────────────────────────────────────── */
    setView(viewFromHash(), false);
    if (data.archDefault) selectArch(data.archDefault);
})();
