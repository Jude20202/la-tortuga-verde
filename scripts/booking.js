/* Live Shared-DB Quote, Calendar Availability & Direct Hold Engine (33 Official Units · A/C & Bath Included) */
(() => {
  'use strict';
  const {$, all, t, wa, iso, local, copy} = LTV;
  const {rooms} = LTV_DATA;
  const dialog = $('#quote'), form = $('#quote-form'), unit = $('#q-unit');
  const arrival = $('#q-in'), depart = $('#q-out'), guests = $('#q-guests');
  const dogBox = $('#q-dog'), promoInput = $('#q-promo');
  const total = $('#q-total'), send = $('#q-send'), copyBtn = $('#q-copy');
  const heartBox = $('#heart-live-box'), heartStatus = $('#heart-status'), heartAlts = $('#heart-alts');
  const heartFields = $('#heart-hold-fields'), lockBtn = $('#h-lock-btn'), heartConfirm = $('#heart-confirm-msg');

  const money = n => '$' + (Number.isInteger(n) ? n : Number(n).toFixed(2));
  const nights = () => (depart.valueAsNumber - arrival.valueAsNumber) / 86400000;
  const day = () => unit.value === 'daypass';
  const today = () => iso(local());
  const plusOne = val => iso(new Date(val + 'T12:00Z'), 1);
  const weekend = d => [0, 6].includes(new Date(d + 'T12:00Z').getUTCDay());
  const nextSaturday = () => iso(local(), (6 - local().getUTCDay()) % 7);

  const guestState = {stay: {}, pass: {}};
  let mode = 'stay', message = '', lastRoom = rooms[0]?.id || 'MASOS_3';
  let liveTimer = null, liveMatch = null, reqSeq = 0;

  function isHighNight(isoDay) {
    const seasons = LTV_DATA.seasons || [];
    const hits = seasons.filter(s => s.season_type === 'HIGH' && s.start_date <= isoDay && isoDay <= s.end_date);
    return hits.length > 0;
  }

  function dates() {
    arrival.min = today();
    if (!arrival.value || arrival.value < today()) arrival.value = day() && !weekend(today()) ? nextSaturday() : today();
    depart.min = plusOne(arrival.value);
    if (!depart.value || depart.value < depart.min) depart.value = depart.min;
  }

  function populateUnits(keepValue) {
    const prev = keepValue || unit.value;
    unit.replaceChildren(
      ...rooms.map(r => new Option(`${t(r.short)} · $${r.baseEstimate}` + (r.cashOnly ? t(' (Efectivo)', ' (Cash)') : ''), r.id)),
      new Option(t('Pasadía · $15 por persona', 'Day pass · $15 per guest'), 'daypass')
    );
    unit.lastElementChild.hidden = true;
    const valid = prev === 'daypass' || rooms.some(r => r.id === prev);
    unit.value = valid ? prev : (rooms[0]?.id || 'MASOS_3');
    if (!day()) lastRoom = unit.value;
  }

  function hideHeart() {
    if (heartBox) heartBox.hidden = true;
    liveMatch = null;
  }

  function layout() {
    const next = day() ? 'pass' : 'stay';
    if (mode !== next) {
      guestState[mode] = {in: arrival.value, out: depart.value, n: guests.value};
      const last = guestState[next];
      guests.value = last.n || guests.value || 2;
      arrival.value = last.in || '';
      depart.value = last.out || '';
      dates();
      mode = next;
    }
    if (!day()) lastRoom = unit.value;
    $('#unit-row').hidden = day();
    all('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    depart.parentNode.hidden = depart.disabled = day();
    $('#extras').hidden = day();
    $('.date-fields').classList.toggle('day-fields', day());
    update();
  }

  function update() {
    const room = rooms.find(r => r.id === unit.value);
    const n = guests.valueAsNumber, count = nights();
    arrival.min = today();
    if (arrival.value) depart.min = plusOne(arrival.value);
    const visit = day();
    $('[data-qty="-1"]').disabled = n <= 1;
    $('.quote-end').classList.toggle('blocked', false);

    const weekday = visit && arrival.value && !weekend(arrival.value);
    const outTime = LTV_DATA.policyFlags?.checkout_time_local || '14:00';
    const outLabel = outTime === '14:00' ? '2:00 PM' : outTime === '12:00' ? '12:00 PM' : outTime;
    const stayInfo = room
      ? (room.cashOnly
          ? t(`Máx. ${room.sleeps} pers. · Piscina privada · A/C en los 5 dormitorios · Comida externa permitida (sin cocina) · SOLO EFECTIVO.`,
              `Sleeps up to ${room.sleeps} · Private pool · A/C in all 5 bedrooms · Outside food welcome (no stove) · CASH ONLY.`)
          : t(`Máx. ${room.sleeps} pers. · A/C y baño privado incluidos · Sin agua caliente · Entrada 3–8 PM, salida ${outLabel}.`,
              `Sleeps ${room.sleeps} · A/C & private bath included · Ambient showers · Check-in 3–8 PM, check-out ${outLabel}.`))
      : '';
    const passInfo = weekday
      ? t('Elegiste un día de semana. El pase solo aplica si es feriado. De lo contrario, la entrada es gratis y solo pagás tu consumo.',
          'Your date is a weekday. The pass applies only on holidays. Otherwise entry is free and you only pay for what you order.')
      : t('Sábados, domingos y feriados. Los $15 por persona se canjean completos en comida y bebidas.',
          'Weekends and holidays. The full $15 per person goes toward food and drinks.');
    $('#q-info').textContent = visit ? passInfo : stayInfo;

    let error = '';
    if (!arrival.value || arrival.value < today() || (!visit && !(count >= 1))) error = t('Revisá las fechas. La salida debe ser después de la llegada.', 'Check the dates. Departure must be after arrival.');
    else if (!Number.isSafeInteger(n) || n < 1) error = t('Ingresá un número entero de personas.', 'Enter a whole number of guests.');
    else if (room && n > room.sleeps) error = t(`Esta unidad admite hasta ${room.sleeps} personas.`, `This unit sleeps up to ${room.sleeps} guests.`);

    $('#q-error').textContent = error;
    send.setAttribute('aria-disabled', String(!!error));
    copyBtn.disabled = !!error;

    if (error) {
      hideHeart();
      $('.quote-end').classList.add('blocked');
      total.textContent = '—';
      $('#breakdown').textContent = '';
      send.removeAttribute('href');
      message = '';
      if (room && n > room.sleeps) {
        const fits = rooms.find(r => r.sleeps >= n);
        if (fits) {
          const pick = document.createElement('button');
          pick.className = 'link';
          pick.type = 'button';
          pick.textContent = t('Cambiar a ', 'Switch to ') + t(fits.short) + ' · ' + money(fits.baseEstimate);
          pick.onclick = () => { unit.value = fits.id; layout(); unit.focus({preventScroll: true}); };
          $('#q-error').append(pick);
          return;
        }
        const a = document.createElement('a');
        a.className = 'link'; a.target = '_blank'; a.rel = 'noopener';
        a.textContent = t('Consultar por WhatsApp', 'Ask on WhatsApp');
        a.href = wa(t(`¡Hola! ¿Qué habitaciones tienen para ${n} personas del ${arrival.value} al ${depart.value}?`, `Hi! What rooms do you have for ${n} guests from ${arrival.value} to ${depart.value}?`));
        $('#q-error').append(' ', a);
      }
      return;
    }

    const lines = [t('¡Hola La Tortuga Verde! Quisiera confirmar esta reserva por escrito.', 'Hi La Tortuga Verde! Please confirm this quote in writing.')];
    let amount = 0, parts = [];
    if (visit) {
      amount = n * 15;
      lines.push(t('Pasadía', 'Day pass') + ' · ' + arrival.value, t('Personas: ', 'Guests: ') + n);
      parts.push(n + t(' pers. × $15 de consumo', n === 1 ? ' guest × $15 credit' : ' guests × $15 credit'));
      if (weekday) lines.push(t('¿Aplica el pasadía por feriado? Si no es feriado, entiendo que solo pago mi consumo.', 'Is this a holiday with a day pass? If not, I understand I pay only for what I order.'));
    } else {
      const duration = count + t(count === 1 ? ' noche' : ' noches', count === 1 ? ' night' : ' nights');
      let roomSubtotal = 0, highNights = 0;
      const startDate = new Date(arrival.value + 'T12:00Z');
      for (let i = 0; i < count; i++) {
        const dIso = iso(startDate, i);
        const isHigh = isHighNight(dIso);
        if (isHigh) highNights++;
        roomSubtotal += isHigh ? (room.highEstimate || room.baseEstimate) : room.baseEstimate;
      }
      const extraPax = room.cashOnly ? 0 : Math.max(0, n - 2);
      const extraCost = extraPax * (room.extraGuest || 0) * count;
      amount = roomSubtotal + extraCost;
      lines.push(t(room.name), `${arrival.value} → ${depart.value} · ${duration}`, `${t('Personas', 'Guests')}: ${n}`);
      parts.push(`${duration} (${highNights ? t('incl. temporada alta', 'incl. high season') : t('temporada regular', 'regular season')}) · ${money(roomSubtotal)}`);
      if (extraPax > 0) parts.push(`${extraPax} ${t('pers. extra', 'extra guest(s)')} +${money(extraCost)}`);
      if (dogBox && dogBox.checked) {
        amount += 10 * count;
        parts.push(t('1 perro ≤10 kg +', '1 dog ≤22 lb +') + money(10 * count));
      }
      parts.push(t('A/C y baño privado incluidos', 'A/C & private bath included'));
      if (room.cashOnly) lines.push(t('Casa de Sueño: pago solo en efectivo.', 'Casa de Sueño: cash payment only.'));
    }

    const result = money(amount) + ' USD';
    total.textContent = weekday ? t('Si es feriado, ', 'If holiday, ') + result : result;
    total.classList.toggle('conditional', !!weekday);
    $('#breakdown').textContent = parts.join(' · ') + (visit ? t(' · 10% servicio de restaurante aparte.', ' · 10% restaurant service extra.') : '');
    lines.push($('#breakdown').textContent, t('Total oficial estimado', 'Official estimate') + ': ' + result, t('¿Me confirman disponibilidad y el total final?', 'Please confirm availability and final total.'));
    message = lines.join('\n');
    send.href = wa(message);

    if (!visit && room && window.LTV_HEART) scheduleLiveCheck(room, arrival.value, depart.value, n, Boolean(dogBox?.checked), (promoInput?.value || '').trim());
    else hideHeart();
  }

  function scheduleLiveCheck(room, ci, co, n, hasPet, promo) {
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => runLiveCheck(room, ci, co, n, hasPet, promo), 180);
  }

  async function runLiveCheck(room, ci, co, n, hasPet, promo) {
    const seq = ++reqSeq;
    try {
      const data = await window.LTV_HEART.checkAvailability({
        check_in: ci,
        check_out: co,
        adults: n,
        has_pet: hasPet,
        promo_code: promo || null,
      });
      if (seq !== reqSeq || !data) { if (!data) hideHeart(); return; }
      heartBox.hidden = false;
      heartAlts.replaceChildren();
      heartConfirm.textContent = '';

      const match = (data.single_matches || []).find(m => m.unit_code === room.id);
      if (match) {
        liveMatch = match;
        const lockedTotal = money(match.total_cents / 100) + ' USD';
        total.textContent = lockedTotal;
        const bfText = match.breakfast_included
          ? t(` · ${match.breakfast_pax} desayunos incluidos`, ` · ${match.breakfast_pax} breakfasts included`)
          : t(' · Solo hospedaje', ' · Room only');
        const promoText = match.promo_code ? ` · Promo ${match.promo_code} (-${money(match.discount_cents / 100)})` : '';
        $('#breakdown').textContent = t(
          `Calendario en vivo (${match.tax_mode}) · Base ${money(match.lodging_base_cents / 100)} · IVA ${money(match.iva_13_cents / 100)} · CORSATUR ${money(match.corsatur_5_cents / 100)}${bfText}${promoText}`,
          `Live calendar rate (${match.tax_mode}) · Base ${money(match.lodging_base_cents / 100)} · IVA ${money(match.iva_13_cents / 100)} · CORSATUR ${money(match.corsatur_5_cents / 100)}${bfText}${promoText}`
        );
        heartStatus.className = 'avail';
        heartStatus.textContent = t(
          `Disponible en calendario en vivo (${data.total_available_units}/${rooms.length} unidades libres para estas fechas).`,
          `Available on live calendar (${data.total_available_units}/${rooms.length} units open for these dates).`
        );
        heartFields.hidden = false;
      } else {
        liveMatch = null;
        heartFields.hidden = true;
        heartStatus.className = 'busy';
        heartStatus.textContent = t(
          `${t(room.short)} ya está ocupada del ${ci} al ${co}. Elegí una unidad disponible:`,
          `${t(room.short)} is already booked ${ci} to ${co}. Pick an available unit:`
        );
        const alts = (data.single_matches || []).slice(0, 4);
        alts.forEach(m => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = `${m.display_name} · ${money(m.total_cents / 100)}`;
          btn.onclick = () => { unit.value = m.unit_code; layout(); };
          heartAlts.append(btn);
        });
        if (!alts.length && data.multi_room_combos?.length) {
          const c = data.multi_room_combos[0];
          heartStatus.textContent += ' ' + t(`Combo sugerido: ${c.label} (${money(c.total_cents / 100)}).`, `Suggested group combo: ${c.label} (${money(c.total_cents / 100)}).`);
        }
      }
    } catch {
      hideHeart();
    }
  }

  if (lockBtn) {
    lockBtn.onclick = async () => {
      if (!liveMatch) return;
      const gName = ($('#h-name')?.value || '').trim();
      const gPhone = ($('#h-phone')?.value || '').trim();
      if (!gName || !gPhone) {
        heartConfirm.style.color = '#991b1b';
        heartConfirm.textContent = t('Ingresá tu nombre y WhatsApp para apartar.', 'Enter your name and WhatsApp number to hold.');
        return;
      }
      lockBtn.disabled = true;
      try {
        const res = await window.LTV_HEART.createHold({
          unit_code: liveMatch.unit_code,
          check_in: liveMatch.check_in,
          check_out: liveMatch.check_out,
          adults: liveMatch.adults,
          has_pet: liveMatch.has_pet,
          promo_code: liveMatch.promo_code,
          guest_name: gName,
          guest_phone_e164: gPhone,
          guest_lang: document.documentElement.lang === 'en' ? 'en' : 'es',
          source: 'DIRECT_WEB',
          status: 'HOLD_UNPAID',
        });
        if (!res.ok) {
          heartConfirm.style.color = '#991b1b';
          heartConfirm.textContent = res.code === 'BLACKLIST_BLOCKED'
            ? t('Por favor escribinos directo por WhatsApp para atender tu solicitud.', 'Please message us directly on WhatsApp so reception can assist.')
            : (res.error || t('No se pudo apartar. Intentá otra unidad.', 'Could not hold this unit. Try another unit.'));
          return;
        }
        const ref = res.booking_refs[0];
        heartConfirm.style.color = '#14532d';
        heartConfirm.textContent = t(
          `Apartada en el calendario. Código: ${ref} · Total: ${money(liveMatch.total_cents / 100)} USD. Tocá WhatsApp abajo para enviarnos tu código.`,
          `Held on the live calendar. Code: ${ref} · Total: ${money(liveMatch.total_cents / 100)} USD. Tap WhatsApp below to send your code.`
        );
        const lockedMsg = t(
          `¡Hola La Tortuga Verde! Acabo de apartar en la web:\n• Código: ${ref}\n• Unidad: ${liveMatch.display_name}\n• Fechas: ${liveMatch.check_in} → ${liveMatch.check_out}\n• Personas: ${liveMatch.adults}\n• Total oficial: ${money(liveMatch.total_cents / 100)} USD\n• Nombre: ${gName}`,
          `Hi La Tortuga Verde! I just locked a direct hold on the website:\n• Code: ${ref}\n• Unit: ${liveMatch.display_name}\n• Dates: ${liveMatch.check_in} → ${liveMatch.check_out}\n• Guests: ${liveMatch.adults}\n• Locked total: ${money(liveMatch.total_cents / 100)} USD\n• Name: ${gName}`
        );
        message = lockedMsg;
        send.href = wa(lockedMsg);
      } catch {
        heartConfirm.style.color = '#991b1b';
        heartConfirm.textContent = t('Error de conexión. Usá el botón de WhatsApp abajo.', 'Connection error. Use the WhatsApp button below.');
      } finally {
        lockBtn.disabled = false;
      }
    };
  }

  function open(id, count) {
    if (id) unit.value = id;
    layout();
    if (count) guests.value = count;
    dates();
    update();
    dialog.showModal();
    $('.fields').scrollTop = 0;
    dialog.scrollTop = 0;
  }

  all('[data-mode]').forEach(b => b.onclick = () => {
    if (mode === b.dataset.mode) return;
    unit.value = b.dataset.mode === 'pass' ? 'daypass' : lastRoom;
    layout();
    $('.fields').scrollTop = 0;
    dialog.scrollTop = 0;
  });

  all('[data-qty]').forEach(b => b.onclick = () => {
    guests.value = Math.max(1, Math.min(18, (Math.floor(Number(guests.value)) || 0) + Number(b.dataset.qty)));
    update();
  });

  dialog.addEventListener('close', () => {
    if (!day() && !$('#q-error').textContent) {
      document.dispatchEvent(new CustomEvent('ltv:party', {detail: guests.valueAsNumber}));
    }
  });

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-book]');
    if (btn) open(btn.dataset.preferred || btn.dataset.book, btn.dataset.fromFilter);
  });

  document.addEventListener('ltv:language', () => { populateUnits(); layout(); });
  document.addEventListener('ltv:heart-ready', () => { populateUnits(); layout(); });

  form.onsubmit = e => e.preventDefault();
  $('#q-in').addEventListener('input', () => { if (!day() && arrival.value && depart.value <= arrival.value) depart.value = plusOne(arrival.value); });
  form.oninput = e => { if (e.target !== unit && !e.target.closest('#heart-hold-fields')) update(); };
  form.onchange = e => {
    if (e.target === guests || e.target.closest('#heart-hold-fields')) return;
    if (e.target === arrival && arrival.value && depart.value <= arrival.value) depart.value = plusOne(arrival.value);
    layout();
  };
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === guests) { e.preventDefault(); guests.blur(); } });
  send.onclick = e => { update(); if (!message) e.preventDefault(); };
  copyBtn.onclick = () => { update(); if (message) copy(message, copyBtn); };
  dates();
  window.openQuote = open;
})();
