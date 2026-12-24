// ── Conversion tracking (no-op until Umami is loaded) ──
function trackEvent(eventName, data) {
    try {
        if (!eventName || !window.umami || typeof window.umami.track !== 'function') return;
        if (data && typeof data === 'object') window.umami.track(eventName, data);
        else window.umami.track(eventName);
    } catch (err) {
        // Analytics must never break the page.
    }
}

function setFormNotice(el, visible) {
    if (!el) return;
    el.hidden = !visible;
    el.classList.toggle('is-visible', visible);
}

// ── FAQ ──
function toggleFaq(btn) {
    const panelId = btn.getAttribute('aria-controls');
    const answer = panelId ? document.getElementById(panelId) : btn.nextElementSibling;
    const icon = btn.querySelector('.faq-icon');
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('.faq-q').forEach(other => {
        other.setAttribute('aria-expanded', 'false');
        const otherIcon = other.querySelector('.faq-icon');
        if (otherIcon) otherIcon.textContent = '+';
        const otherPanelId = other.getAttribute('aria-controls');
        const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : other.nextElementSibling;
        if (otherPanel) otherPanel.classList.remove('open');
    });
    if (!isOpen && answer) {
        btn.setAttribute('aria-expanded', 'true');
        answer.classList.add('open');
        if (icon) icon.textContent = '−';
    }
}

// ── FORM ──
async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const nameInput  = form.querySelector('[name="name"]');
    const emailInput = form.querySelector('[name="email"]');
    const successEl  = form.querySelector('.form-success');
    const errorEl    = form.querySelector('.form-error');
    const button     = form.querySelector('.form-submit');

    if (!nameInput.value.trim() || !emailInput.value.trim()) {
        alert('Bitte fülle Name und E-Mail aus.'); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
        alert('Bitte gib eine gültige E-Mail-Adresse ein.'); return;
    }

    setFormNotice(successEl, false);
    setFormNotice(errorEl, false);
    const label = button.textContent;
    button.disabled = true;
    button.textContent = 'Wird gesendet …';

    const data = Object.fromEntries(new FormData(form));
    data.replyto = data.email;

    try {
        const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(data)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === false) throw new Error(json.message || res.status);
        setFormNotice(successEl, true);
        form.reset();
        trackEvent('form_submit', { page: data.seite || location.pathname });
    } catch (err) {
        setFormNotice(errorEl, true);
    } finally {
        button.disabled = false;
        button.textContent = label;
        const notice = successEl && !successEl.hidden ? successEl : errorEl;
        if (notice) notice.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// ── MOBILE MENU ──
function setMenuOpen(open) {
    const menu = document.getElementById('mobileMenu');
    const toggle = document.querySelector('.hamburger');
    if (!menu) return;
    menu.classList.toggle('open', open);
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
}
function openMenu() { setMenuOpen(true); }
function closeMenu() { setMenuOpen(false); }
const mobileMenu = document.getElementById('mobileMenu');
if (mobileMenu) {
    mobileMenu.addEventListener('click', function(e) {
        if (e.target === this) closeMenu();
    });
}
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeMenu();
});

// ── NAV: Hintergrund beim Scrollen (Startseite) ──
(function () {
    const nav = document.querySelector('nav.nav-overlay');
    if (!nav) return;
    const update = () => nav.classList.toggle('scrolled', window.scrollY > 40);
    update();
    window.addEventListener('scroll', update, { passive: true });
})();

// ── Direct contact clicks ──
document.addEventListener('click', function (e) {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (href.indexOf('https://wa.me/') === 0 || href.indexOf('whatsapp:') === 0) {
        trackEvent('whatsapp_click');
    } else if (href.indexOf('tel:') === 0) {
        trackEvent('phone_click');
    } else if (href.indexOf('mailto:') === 0) {
        trackEvent('email_click');
    } else if (link.classList.contains('booking-ext')) {
        trackEvent('cal_open', { source: 'external' });
    }
});

// Terminbuchung: Cal.com erst nach Klick laden (Datenschutz)
(function () {
    var box = document.getElementById('cal-inline');
    if (!box) return;
    var btn = box.querySelector('.booking-load');
    if (!btn) return;
    btn.addEventListener('click', function () {
        trackEvent('cal_open', { source: 'embed' });
        box.innerHTML = '<div class="booking-loading">Kalender wird geladen …</div>';
        box.classList.add('is-loaded');
        (function (C, A, L) { var p = function (a, ar) { a.q.push(ar); }; var d = C.document; C.Cal = C.Cal || function () { var cal = C.Cal; var ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { var api = function () { p(api, arguments); }; var namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
        Cal("init", "erstgespraech", { origin: "https://app.cal.com" });
        // Cal.com steuert Sprache und Wochenstart über die Buchungsseite
        // (Browsersprache bzw. Appearance: Interface language / Start of week).
        // Das Embed selbst bietet dafür keine stabile locale-/weekStart-Option.
        Cal.ns.erstgespraech("inline", {
            elementOrSelector: "#cal-inline",
            calLink: box.getAttribute('data-cal-link'),
            config: { layout: "month_view", theme: "light" }
        });
        Cal.ns.erstgespraech("on", { action: "linkReady", callback: function () {
            var l = box.querySelector('.booking-loading'); if (l) l.remove();
        } });
        var booked = false;
        function onBooked() {
            if (booked) return;
            booked = true;
            trackEvent('cal_booked');
        }
        Cal.ns.erstgespraech("on", { action: "bookingSuccessful", callback: onBooked });
        Cal.ns.erstgespraech("on", { action: "bookingSuccessfulV2", callback: onBooked });
        Cal.ns.erstgespraech("ui", {
            theme: "light",
            hideEventTypeDetails: false,
            layout: "month_view",
            cssVarsPerTheme: { light: { "cal-brand": "#0a0a0a", "cal-brand-emphasis": "#333333", "cal-brand-text": "#ffffff" } }
        });
    });
})();
