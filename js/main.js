// AG Strength: Verhalten der Website. Ohne JavaScript bleiben Inhalte, FAQ und Formular nutzbar.
'use strict';

// ── Statistik (tut nichts, solange Umami nicht eingebunden ist) ──
function trackEvent(name, daten) {
    try {
        if (window.umami && typeof window.umami.track === 'function') window.umami.track(name, daten);
    } catch (e) { /* Statistik darf die Seite nie stören. */ }
}

// ── Menü am Handy und Tablet ──
(function () {
    const menue = document.getElementById('menue');
    const auf = document.querySelector('.menue-auf');
    if (!menue || !auf) return;
    auf.addEventListener('click', () => menue.showModal());
    menue.addEventListener('click', e => {
        if (e.target.closest('a, .menue-zu')) menue.close();
    });
    window.matchMedia('(min-width: 1040px)').addEventListener('change', e => { if (e.matches) menue.close(); });
})();

// ── Kopfzeile der Startseite: Hintergrund beim Scrollen ──
(function () {
    const kopf = document.querySelector('.kopf-transparent');
    if (!kopf) return;
    const aktualisieren = () => kopf.classList.toggle('gescrollt', window.scrollY > 40);
    aktualisieren();
    window.addEventListener('scroll', aktualisieren, { passive: true });
})();

// ── Klicks auf Kontaktwege zählen, Angebot aus der Preiskarte ins Formular übernehmen ──
document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const ziel = link.getAttribute('href');
    if (ziel.startsWith('https://wa.me/')) trackEvent('whatsapp_click');
    else if (ziel.startsWith('tel:')) trackEvent('phone_click');
    else if (ziel.startsWith('mailto:')) trackEvent('email_click');
    else if (link.classList.contains('booking-ext')) trackEvent('cal_open', { source: 'external' });

    const auswahl = document.getElementById('interesse');
    if (link.dataset.angebot && auswahl) auswahl.value = link.dataset.angebot;
});

// ── Kontaktformular ──
(function () {
    const formular = document.querySelector('.formular');
    if (!formular) return;
    formular.noValidate = true; // eigene Hinweise direkt am Feld statt Browser-Sprechblasen
    const knopf = formular.querySelector('[type="submit"]');
    const ok = formular.querySelector('.meldung-ok');
    const fehler = formular.querySelector('.meldung-fehler');
    const pflichtfelder = [...formular.querySelectorAll('[data-fehler]')];

    function pruefen(feld) {
        const gueltig = feld.value.trim() !== '' && feld.validity.valid;
        const id = feld.id + '-fehler';
        let hinweis = document.getElementById(id);
        if (gueltig) {
            if (hinweis) hinweis.remove();
            feld.removeAttribute('aria-invalid');
            feld.removeAttribute('aria-describedby');
        } else if (!hinweis) {
            hinweis = document.createElement('p');
            hinweis.id = id;
            hinweis.className = 'feld-fehler';
            hinweis.textContent = feld.dataset.fehler;
            feld.after(hinweis);
            feld.setAttribute('aria-invalid', 'true');
            feld.setAttribute('aria-describedby', id);
        }
        return gueltig;
    }
    pflichtfelder.forEach(feld => feld.addEventListener('input', () => {
        if (feld.hasAttribute('aria-invalid')) pruefen(feld);
    }));

    formular.addEventListener('submit', async e => {
        e.preventDefault();
        ok.hidden = fehler.hidden = true;
        const falsch = pflichtfelder.filter(feld => !pruefen(feld));
        if (falsch.length) { falsch[0].focus(); return; }

        const daten = Object.fromEntries(new FormData(formular));
        daten.replyto = daten.email;
        const beschriftung = knopf.textContent;
        knopf.disabled = true;
        knopf.textContent = 'Wird gesendet …';
        try {
            const antwort = await fetch(formular.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(daten)
            });
            const ergebnis = await antwort.json().catch(() => ({}));
            if (!antwort.ok || ergebnis.success === false) throw new Error(ergebnis.message || antwort.status);
            formular.reset();
            ok.hidden = false;
            trackEvent('form_submit', { page: daten.seite });
        } catch (err) {
            fehler.hidden = false;
        } finally {
            knopf.disabled = false;
            knopf.textContent = beschriftung;
            (ok.hidden ? fehler : ok).scrollIntoView({ block: 'center' });
        }
    });
})();

// ── Terminbuchung: Cal.com wird erst nach dem Klick geladen (Datenschutz) ──
(function () {
    const rahmen = document.getElementById('cal-inline');
    const knopf = rahmen && rahmen.querySelector('.booking-load');
    if (!knopf) return;
    knopf.addEventListener('click', () => {
        trackEvent('cal_open', { source: 'embed' });
        const laedt = document.createElement('p');
        laedt.className = 'buchung-laedt';
        laedt.setAttribute('role', 'status');
        laedt.textContent = 'Kalender wird geladen …';
        rahmen.replaceChildren(laedt);
        rahmen.classList.add('is-loaded');

        // Offizieller Lade-Code von Cal.com
        (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; const s = d.createElement('script'); s.onerror = nichtGeladen; d.head.appendChild(s).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, 'https://app.cal.com/embed/embed.js', 'init');

        function nichtGeladen() {
            const link = document.createElement('a');
            link.href = 'https://cal.com/' + rahmen.dataset.calLink;
            link.target = '_blank';
            link.rel = 'noopener';
            link.textContent = 'Buchungsseite in neuem Tab öffnen';
            laedt.replaceChildren('Der Kalender konnte nicht geladen werden. ', link);
        }

        Cal('init', 'erstgespraech', { origin: 'https://app.cal.com' });
        const cal = Cal.ns.erstgespraech;
        cal('inline', { elementOrSelector: '#cal-inline', calLink: rahmen.dataset.calLink, config: { layout: 'month_view', theme: 'light' } });
        cal('on', { action: 'linkReady', callback: () => laedt.remove() });
        let gebucht = false;
        const beiBuchung = () => { if (!gebucht) { gebucht = true; trackEvent('cal_booked'); } };
        cal('on', { action: 'bookingSuccessful', callback: beiBuchung });
        cal('on', { action: 'bookingSuccessfulV2', callback: beiBuchung });
        cal('ui', {
            theme: 'light', hideEventTypeDetails: false, layout: 'month_view',
            cssVarsPerTheme: { light: { 'cal-brand': '#0a0a0a', 'cal-brand-emphasis': '#333333', 'cal-brand-text': '#ffffff' } }
        });
    });
})();
