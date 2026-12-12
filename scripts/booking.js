/* Prices are estimates until reception replies. Use calendar days, never browser-local midnight. */
(() => {
  'use strict';
  const {$, all, t, wa, iso, local, copy, icon}=LTV;
  const {rooms}=LTV_DATA;
  const direct=$('#q-direct');
  let request;
  direct.onclick=()=>{update();if(request)window.Tortuga?.check(request);};
  const dialog=$('#quote'), form=$('#quote-form'), unit=$('#q-unit'), arrival=$('#q-in'), depart=$('#q-out');
  const guests=$('#q-guests'), total=$('#q-total'), send=$('#q-send'), copyBtn=$('#q-copy');
  const money=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
  const nights=()=> (depart.valueAsNumber-arrival.valueAsNumber)/86400000;
  const day=()=>unit.value==='daypass';
  const today=()=>iso(local());
  const plusOne=val=>iso(new Date(val+'T12:00Z'),1);
  const weekend=d=>[0,6].includes(new Date(d+'T12:00Z').getUTCDay());
  const nextSaturday=()=>iso(local(),(6-local().getUTCDay())%7);
  const guestState={stay:{},pass:{}};
  let mode='stay', message='',lastRoom=rooms[0].id;
  function dates(){
    arrival.min=today();
    if(!arrival.value || arrival.value<today()) arrival.value=day() && !weekend(today())?nextSaturday():today();
    depart.min=plusOne(arrival.value);
    if(!depart.value || depart.value<depart.min) depart.value=depart.min;
  }
  function layout(){
    const next=day()?'pass':'stay';
    if(mode!==next){
      guestState[mode]={in:arrival.value,out:depart.value,n:guests.value};
      const last=guestState[next];
      guests.value=last.n||guests.value||2;
      arrival.value=last.in||'';
      depart.value=last.out||'';
      dates();
      mode=next;
    }
    if(!day())lastRoom=unit.value;
    $('#unit-row').hidden=day();
    all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    depart.parentNode.hidden=depart.disabled=day();
    $('#extras').hidden=day();
    $('.date-fields').classList.toggle('day-fields',day());
    update();
  }
  function update(){
    const room=rooms.find(r=>r.id===unit.value);
    const n=guests.valueAsNumber, count=nights();
    arrival.min=today();
    if(arrival.value) depart.min=plusOne(arrival.value);
    const visit=day();
    $('[data-qty="-1"]').disabled=n<=1;
    $('.quote-end').classList.toggle('blocked',false);
    const canBundle=room?.baseEstimate===45 && $('#q-food').checked;
    $('#meal-choice').hidden=!canBundle;
    const bundled=canBundle && $('#q-meal').value==='bundle';
    $('#q-food').nextElementSibling.textContent=bundled?t('Desayuno en paquete','Breakfast package'):t('Desayuno por persona','Breakfast per guest');
    $('#q-food').parentNode.lastElementChild.hidden=bundled;
    const weekday=visit && arrival.value && !weekend(arrival.value);
    const stayInfo=room ? t('Máx. '+room.sleeps+' · Ventilador incluido. Sin agua caliente. Entrada 3–8 PM y salida 12–1 PM.','Sleeps '+room.sleeps+'. No hot water. Fan included. Check-in 3–8 PM, check-out noon–1 PM.'):'';
    const passInfo=weekday
      ? t('Elegiste un día de semana. El pase solo aplica si es feriado. De lo contrario, la entrada es gratis y solo pagás tu consumo.', 'Your date is a weekday. The pass applies only on holidays. Otherwise entry is free and you only pay for what you order.')
      : t('Sábados, domingos y feriados. Los $15 por persona se canjean completos en comida y bebidas.','Weekends and holidays. The full $15 per person goes toward food and drinks.');
    $('#q-info').textContent=visit?passInfo:stayInfo;
    let error='';
    if(!arrival.value || arrival.value<today() || (!visit && !(count>=1))) error=t('Revisá las fechas. La salida debe ser después de la llegada.','Check the dates. Departure must be after arrival.');
    else if(!Number.isSafeInteger(n) || n<1) error=t('Ingresá un número entero de personas.','Enter a whole number of guests.');
    else if(room && n>room.sleeps) error=t('Este cuarto admite hasta '+room.sleeps+' personas.','This room sleeps up to '+room.sleeps+'.');
    $('#q-error').textContent=error;
    send.setAttribute('aria-disabled',String(!!error));copyBtn.disabled=!!error;
    if(error) {
      request=null;direct.hidden=true;$('.quote-end').classList.add('blocked');
      total.textContent='—';$('#breakdown').textContent='';send.removeAttribute('href');message='';
      if(room && n>room.sleeps) {
        const fits=rooms.find(r=>r.sleeps>=n);
        if(fits){
          const pick=document.createElement('button');
          pick.className='link';pick.type='button';
          pick.textContent=t('Cambiar a ','Switch to ')+t(fits.short)+' · '+money(fits.baseEstimate);
          pick.onclick=()=>{unit.value=fits.id;layout();unit.focus({preventScroll:true});};
          $('#q-error').append(pick);
          return;
        }
        const a=document.createElement('a');a.className='link';a.target='_blank';a.rel='noopener';
        a.textContent=t('Consultar por WhatsApp','Ask on WhatsApp');
        a.href=wa(t('¡Hola! ¿Qué habitaciones tienen para '+n+' personas del ','Hi! What rooms do you have for '+n+' guests from ')+arrival.value+' – '+depart.value+'?');
        $('#q-error').append(' ',a);
      }
      return;
    }
    const lines=[t('¡Hola La Tortuga Verde! Quisiera una cotización por escrito.','Hi La Tortuga Verde! Please confirm this quote in writing.')];
    let amount, parts=[];
    if(visit){
      amount=n*15;
      lines.push(t('Pasadía','Day pass')+' · '+arrival.value);
      lines.push(t('Personas: ','Guests: ')+n);
      parts.push(n+t(' pers. × $15 de consumo',n===1?' guest × $15 credit':' guests × $15 credit'));
      if(weekday) lines.push(t('¿Aplica el pasadía por feriado? Si no es feriado, entiendo que solo pago mi consumo.','Is this a holiday with a day pass? If not, I understand I pay only for what I order.'));
    }else{
      const duration=count+t(count===1?' noche':' noches',count===1?' night':' nights');
      lines.push(t(room.name),arrival.value+' → '+depart.value+' · '+duration,t('Personas: ','Guests: ')+n);
      const nightly=bundled?60:room.baseEstimate;
      amount=nightly*count;
      parts.push((bundled?t('Paquete con desayuno desde ','Breakfast package from '):'')+money(nightly)+' × '+duration);
      const ac=$('#q-ac').checked,dog=$('#q-dog').checked,bf=$('#q-food').checked;
      if(ac){amount+=10*count;parts.push('A/C +'+money(10*count));}
      else parts.push(t('Solo ventilador','Fan only'));
      if(dog){amount+=10*count;parts.push(t('1 perro ≤10 kg +','1 dog ≤22 lb +')+money(10*count));}
      if(bf && !bundled){amount+=2.5*n*count;parts.push(t('Desayuno ','Breakfast ')+n+' × '+count+' × $2.50 = '+money(2.5*n*count));}
      lines.push(t('Sin agua caliente.','No hot water.'));
    }
    const note=t('Servicio de restaurante del 10% aparte, para el personal.','Restaurant service is 10% extra, paid to staff.');
    const result=money(amount)+' USD';
    total.textContent=weekday?t('Si es feriado, ','If holiday, ')+result:result;
    total.classList.toggle('conditional',!!weekday);
    $('#breakdown').textContent=parts.join(' · ')+(weekday?t(' (solo feriados)',' (holidays only)'):'')+((visit||$('#q-food').checked)?' · '+note:'');
    lines.push($('#breakdown').textContent,t('Estimado web','Web estimate')+(weekday?t(' si es feriado',' if a holiday'):'')+': '+result,t('¿Me confirman disponibilidad, qué incluye y el total final con todos los cargos?','Please confirm availability, what’s included and the final total with all charges.'));
    request={kind:mode,roomId:visit?null:unit.value,arrival:arrival.value,departure:visit?null:depart.value,
      guests:n,lang:document.documentElement.lang,airConditioning:!visit&&$('#q-ac').checked,
      dog:!visit&&$('#q-dog').checked,breakfast:visit||!$('#q-food').checked?'none':bundled?'bundle':'each'};
    direct.hidden=!window.Tortuga;
    message=lines.join('\n');send.href=wa(message);
  }
  function open(id,count){
    if(id)unit.value=id;
    layout();
    if(count)guests.value=count;
    dates();update();dialog.showModal();$('.fields').scrollTop=0;dialog.scrollTop=0;
  }
  all('[data-mode]').forEach(b=>b.onclick=()=>{
    if(mode===b.dataset.mode)return;
    unit.value=b.dataset.mode==='pass'?'daypass':lastRoom;
    layout();$('.fields').scrollTop=0;dialog.scrollTop=0;
  });
  all('[data-qty]').forEach(b=>b.onclick=()=>{
    guests.value=Math.max(1,(Math.floor(Number(guests.value))||0)+Number(b.dataset.qty));
    update();
  });
  dialog.addEventListener('close',()=>{
    if(!day()&&!$('#q-error').textContent){
      document.dispatchEvent(new CustomEvent('ltv:party',{detail:guests.valueAsNumber}));
    }
  });
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-book]');
    if(btn) open(btn.dataset.preferred||btn.dataset.book,btn.dataset.fromFilter);
  });
  document.addEventListener('ltv:language',()=>{
    const prev=unit.value;
    unit.replaceChildren(...rooms.map(r=>new Option(t(r.short)+' · '+money(r.baseEstimate),r.id)),new Option(t('Pasadía · $15 por persona','Day pass · $15 per guest'),'daypass'));
    unit.lastElementChild.hidden=true;
    unit.value=prev||rooms[0].id; layout();
  });
  form.onsubmit=e=>e.preventDefault();
  $('#q-food').addEventListener('change',()=>{if(!$('#meal-choice').hidden)$('#meal-choice').scrollIntoView({block:'nearest'});});
  $('#q-in').addEventListener('input',()=>{if(!day()&&arrival.value&&depart.value<=arrival.value) depart.value=plusOne(arrival.value);});
  form.oninput=e=>{if(e.target!==unit)update();};
  form.onchange=e=>{
    if(e.target===guests)return;
    if(e.target===arrival && arrival.value && depart.value<=arrival.value) depart.value=plusOne(arrival.value);
    layout();
  };
  form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===guests){e.preventDefault();guests.blur();}});
  send.onclick=e=>{update();if(!message)e.preventDefault();};
  copyBtn.onclick=()=>{update();if(message)copy(message,copyBtn);};
  dates();
  window.openQuote=open;
})();

