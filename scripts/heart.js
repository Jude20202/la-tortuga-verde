/* Live Shared DB Heart Bridge — hydrates rooms, menu, policies, turtle status, availability & atomic holds from /api/* */
(() => {
  'use strict';
  const base = typeof window.LTV_API_BASE === 'string'
    ? window.LTV_API_BASE.replace(/\/$/, '')
    : (location.protocol.startsWith('http') ? '' : null);

  function fmtMoney(cents) {
    const v = Number(cents || 0) / 100;
    return '$' + (Number.isInteger(v) ? v : v.toFixed(2));
  }

  function mapUnit(u) {
    const grp = u.unit_kind === 'POOL_HOUSE' ? 'houses' : (Number(u.max_guests) <= 3 ? 'couples' : 'families');
    const reg = Number(u.regular_couple_cents) / 100;
    const high = Number(u.high_couple_cents) / 100;
    const extra = Number(u.extra_guest_cents) / 100;
    return {
      id: u.code,
      section: u.section_code,
      category: grp,
      baseEstimate: reg,
      highEstimate: high,
      extraGuest: extra,
      sleeps: Number(u.max_guests),
      cashOnly: Boolean(u.cash_only),
      acIncluded: Boolean(u.ac_included),
      privatePool: Boolean(u.private_pool),
      outsideFoodAllowed: Boolean(u.outside_food_allowed),
      availableTonight: u.available_tonight !== false,
      name: { es: u.display_name, en: u.display_name },
      short: { es: u.display_name, en: u.display_name },
      beds: { es: u.beds_summary_es, en: u.beds_summary_en },
      desc: {
        es: u.cash_only
          ? 'Casa privada frente al mar con piscina propia. Comida y bebidas externas permitidas (sin cocina). Pago solo en efectivo.'
          : `A/C y baño privado incluidos. Tarifa base para 2 personas (${fmtMoney(u.regular_couple_cents)} regular / ${fmtMoney(u.high_couple_cents)} alta)` + (extra ? `, +${fmtMoney(u.extra_guest_cents)} por huésped adicional.` : '.'),
        en: u.cash_only
          ? 'Private beachfront 5BR pool house. Outside food & drinks welcome (no stove). Cash payment only.'
          : `A/C and private bath included. Couple base rate (${fmtMoney(u.regular_couple_cents)} regular / ${fmtMoney(u.high_couple_cents)} high season)` + (extra ? `, +${fmtMoney(u.extra_guest_cents)} per extra guest.` : '.'),
      },
    };
  }

  function mapMenu(items) {
    const cats = { seafood: [], breakfast: [], happyhour: [], veg: [] };
    for (const m of items || []) {
      const entry = {
        sku: m.sku,
        name: { es: m.name, en: m.name },
        desc: { es: m.category, en: m.category },
        price: fmtMoney(m.price_cents),
      };
      const c = (m.category || '').toLowerCase();
      if (c.includes('desayuno')) cats.breakfast.push(entry);
      else if (c.includes('veg') || c.includes('tofu') || m.sku === 'DR-01') cats.veg.push(entry);
      else if (c.includes('bebida') || c.includes('licor') || c.includes('pasad') || c.includes('fin de semana') || c.includes('boca')) cats.happyhour.push(entry);
      else cats.seafood.push(entry);
    }
    return cats;
  }

  function formatCheckout(hhmm, lang) {
    if (!hhmm || !hhmm.includes(':')) return lang === 'en' ? '2:00 PM' : '2:00 PM';
    const [hRaw, mRaw] = hhmm.split(':');
    const h = Number(hRaw);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${mRaw} ${suffix}`;
  }

  const heart = {
    base,
    live: false,
    catalog: null,

    async hydrate() {
      if (base === null) return null;
      try {
        const resp = await fetch(`${base}/api/public/catalog`, { cache: 'no-store' });
        if (!resp.ok) return null;
        const cat = await resp.json();
        if (!cat || !cat.ok || !Array.isArray(cat.units) || !cat.units.length) return null;
        heart.live = true;
        heart.catalog = cat;

        // Mutate window.LTV_DATA in place so existing references stay fresh
        const rooms = cat.units.map(mapUnit);
        window.LTV_DATA.rooms.splice(0, window.LTV_DATA.rooms.length, ...rooms);
        const mappedMenu = mapMenu(cat.menu);
        for (const k of Object.keys(mappedMenu)) {
          if (mappedMenu[k].length) window.LTV_DATA.menuCategories[k] = mappedMenu[k];
        }
        window.LTV_DATA.policyFlags = cat.policy_flags || window.LTV_DATA.policyFlags;
        window.LTV_DATA.seasons = cat.seasons || window.LTV_DATA.seasons;
        window.LTV_DATA.turtleRelease = cat.turtle_release || null;

        heart.applyLiveDom();
        document.dispatchEvent(new CustomEvent('ltv:heart-ready', { detail: cat }));
        return cat;
      } catch {
        return null;
      }
    },

    applyLiveDom() {
      if (!heart.catalog) return;
      const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
      const count = window.LTV_DATA.rooms.length;
      const minRate = Math.min(...window.LTV_DATA.rooms.map(r => r.baseEstimate));
      const allBtn = document.querySelector('[data-group="all"] span');
      if (allBtn) {
        allBtn.dataset.es = `Todas (${count})`;
        allBtn.dataset.en = `All (${count})`;
        allBtn.textContent = lang === 'en' ? `All (${count})` : `Todas (${count})`;
      }
      const stayEye = document.querySelector('#habitaciones .rates .eyebrow');
      if (stayEye && Number.isFinite(minRate)) {
        const minStr = Number.isInteger(minRate) ? `$${minRate}` : `$${minRate.toFixed(2)}`;
        const avail = heart.catalog.counts?.available_tonight;
        stayEye.dataset.es = `${count} unidades con A/C · Desde ${minStr}/noche` + (typeof avail === 'number' ? ` · ${avail} libres hoy` : '');
        stayEye.dataset.en = `${count} A/C units · From ${minStr}/night` + (typeof avail === 'number' ? ` · ${avail} open tonight` : '');
        stayEye.textContent = stayEye.dataset[lang];
      }
      const checkoutNode = document.querySelector('#checkout-policy-copy');
      if (checkoutNode && heart.catalog.policy_flags) {
        const outTime = formatCheckout(heart.catalog.policy_flags.checkout_time_local, lang);
        checkoutNode.dataset.es = `Entrada de 3:00 a 8:00 PM y salida a las ${outTime}. Confirmá llegada tardía con recepción.`;
        checkoutNode.dataset.en = `Check-in 3:00–8:00 PM and check-out at ${outTime}. Let reception know about late arrivals.`;
        checkoutNode.textContent = checkoutNode.dataset[lang];
      }
      heart.applyTurtleStatus();
    },

    applyTurtleStatus() {
      const rel = window.LTV_DATA.turtleRelease;
      if (!rel || !rel.status || rel.status === 'scheduled') return;
      const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
      const confirmed = rel.status === 'confirmed';
      const none = rel.status === 'none';
      const nodes = [...document.querySelectorAll('[data-time]')];
      const counts = [...document.querySelectorAll('[data-count]')];
      counts.forEach(el => { el.hidden = none; });
      nodes.forEach(node => {
        node.classList.toggle('confirmed', confirmed);
        node.classList.toggle('off', none);
        if (confirmed) {
          const note = lang === 'en' ? rel.note_en : rel.note_es;
          node.textContent = (lang === 'en' ? 'Confirmed · Today 4:30 PM' : 'Confirmada · Hoy 4:30 PM') + (note ? ` · ${note}` : '');
        } else if (none) {
          node.textContent = lang === 'en' ? 'Today · No release' : 'Hoy · Sin liberación';
        }
      });
    },

    async checkAvailability(payload) {
      if (base === null) return null;
      const resp = await fetch(`${base}/api/availability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!resp.ok) return null;
      return await resp.json();
    },

    async createHold(payload) {
      if (base === null) throw new Error('Offline');
      const resp = await fetch(`${base}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return await resp.json();
    },
  };

  window.LTV_HEART = heart;
  document.addEventListener('ltv:language', () => heart.applyLiveDom());
  document.addEventListener('ltv:clock', () => heart.applyTurtleStatus());
})();
