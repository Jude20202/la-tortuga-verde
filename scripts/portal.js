/* Optional integration. A blank apiRoot leaves the static guest site entirely local. */
(() => {
  'use strict';
  const root=LTV_DATA.apiRoot, demo=window.TORTUGA_DEMO;
  if(!demo && !root)return;
  const {$,all,t,icon,wa,referral}=LTV;
  const box=$('#portal'),money=cents=>'$'+(cents/100).toFixed(2);
  let generation=0, timer, poll;
  const el=(tag,text='',className='')=>{
    const node=document.createElement(tag);
    if(className)node.className=className;
    node.textContent=text;
    return node;
  };
  const button=(label,click,cls='btn')=>{
    const b=el('button',label,cls);b.type='button';b.onclick=click;return b;
  };
  async function request(path,data,key){
    if(demo)return demo(path,data,key);
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8500);
    try{
      const url=new URL(root+path,location.origin);
      if(url.origin!==location.origin)throw Error('Use the site API');
      const headers={Accept:'application/json'};
      if(data)headers['Content-Type']='application/json';
      if(key)headers['Idempotency-Key']=key;
      const r=await fetch(url,{method:data?'POST':'GET',headers,body:JSON.stringify(data),cache:'no-store',signal:controller.signal});
      if(!r.ok)throw Error('Service unavailable');
      return await r.json();
    } finally {clearTimeout(timeout);}
  }
  function stop(){clearTimeout(timer);clearTimeout(poll);generation++;}
  function close(){stop();box.close();}
  box.addEventListener('cancel',stop);
  function screen(title,note){
    const panel=el('section'),head=el('div','','confirm-head');
    const x=button('',close,'circle');x.innerHTML=icon('close');x.setAttribute('aria-label',t('Cerrar','Close'));
    head.append(el('b',demo?t('Simulación · Sin cobro','Demo · No charge'):'La Tortuga Verde','eyebrow'),x);
    const h=el('h2',title);h.id='portal-title';h.tabIndex=-1;
    panel.append(head,h);
    if(note)panel.append(el('p',note));
    box.replaceChildren(panel);
    if(!box.open)box.showModal();
    box.scrollTop=0;h.focus({preventScroll:true});
    return panel;
  }
  const validId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{4,100}$/.test(id);
  const validMoney=n=>Number.isSafeInteger(n)&&n>=0;
  const fallback=(title,text,reference='')=>{
    const p=screen(title,text);
    const a=el('a',t('Hablar con recepción','Contact reception'),'btn');
    a.href=reference?wa(t('¡Hola! Quisiera revisar mi reserva. Referencia ','Hi! Please check my booking. Reference ')+reference):$('#q-send').href;
    a.target='_blank';a.rel='noopener';
    p.append(a,button(t('Volver','Go back'),close,'link'));
  };
  function line(parent,name,value,cls=''){
    const row=el('div','','bill '+cls);row.append(el('span',name),el('strong',value));parent.append(row);
  }
  function summary(p,s){
    if(!s||!validMoney(s.totalCents)||s.currency!=='USD'||!validMoney(s.dueNowCents)||s.dueNowCents>s.totalCents||!s.lines?.length||!s.lines.every(x=>typeof x.label==='string'&&validMoney(x.cents))||s.lines.reduce((n,x)=>n+x.cents,0)!==s.totalCents||!s.terms)throw Error('Incomplete price');
    for(const x of s.lines)line(p,x.label,money(x.cents));
    line(p,'Total · USD',money(s.totalCents),'sum');
    line(p,t('A pagar ahora','Due now'),money(s.dueNowCents));
    line(p,t('En el hotel','At the hotel'),money(s.totalCents-s.dueNowCents));
    p.append(el('p',s.terms,'small'));
  }
  async function check(criteria){
    stop();
    const current=generation;
    screen(t('Consultando fechas…','Checking dates…'),t('Todavía no se ha reservado nada.','Nothing has been booked yet.'));
    try{
      const q=await request('/quotes',{...criteria,ref:referral||null});
      if(generation!==current)return;
      if(q.status==='unavailable'){
        const p=screen(t('Sin cupo para esa fecha.','Those dates are full.'),t('Probá con otra fecha o consultá otras opciones con recepción.','Try different dates or ask reception about other options.'));
        p.append(button(t('Cambiar fechas','Change dates'),()=>{close();$('#q-in').focus();}));
        const a=el('a',t('Preguntar por WhatsApp','Ask on WhatsApp'),'link');
        a.href=$('#q-send').href;a.target='_blank';a.rel='noopener';p.append(a);
        return;
      }
      if(q.status==='manual')return fallback(t('Hablemos de tu visita.','Let’s check with reception.'),t('Recepción confirma el precio y las condiciones de esta fecha.','The team can check pricing and terms for this date.'));
      const expiry=Date.parse(q.expiresAt);
      if(q.status!=='available'||!validId(q.quoteId)||!(expiry>Date.now()))throw Error('Invalid quote');
      const item=criteria.kind==='pass'?t('Pasadía','Day pass'):t(LTV_DATA.rooms.find(r=>r.id===criteria.roomId).short);
      const p=screen(t('Revisá tu visita.','Review your visit.'),item+' · '+criteria.arrival+(criteria.departure?' → '+criteria.departure:'')+' · '+criteria.guests+t(' pers.',criteria.guests===1?' guest':' guests'));
      summary(p,q);
      const expires=()=>fallback(t('La cotización venció.','This quote expired.'),t('Volvé a consultar para ver el precio actualizado.','Go back to check the latest price.'));
      timer=setTimeout(expires,Math.min(expiry-Date.now(),2147483647));
      const attempt=demo?'demo-attempt':crypto.randomUUID();
      p.append(button(demo?t('Simular pago','Simulate payment'):t('Continuar al pago','Continue to payment'),async()=>{
        clearTimeout(timer);if(expiry<=Date.now())return expires();
        screen(t('Preparando la reserva…','Preparing your booking…'));
        try{
          const next=await request('/checkouts',{quoteId:q.quoteId},attempt);
          if(current!==generation)return;
          if(next.status==='expired')return expires();
          if(demo && next.status==='demo')return receipt(next.reference);
          const dest=new URL(next.url);
          if(next.status!=='ready'||dest.protocol!=='https:'||dest.origin!==location.origin)throw Error('Invalid checkout');
          location.assign(dest.href);
        }catch{
          if(current===generation)fallback(t('Revisemos la reserva.','Let’s check the booking.'),t('No repitás el pago. Consultá con recepción usando esta referencia.','Please check this reference with reception before trying again.'),q.quoteId);
        }
      }),button(t('Editar visita','Edit visit'),close,'link'));
    }catch{
      if(current===generation)fallback(t('Consultá por WhatsApp.','Ask on WhatsApp.'),t('No logramos consultar el calendario. Tu cotización sigue lista para enviar.','The calendar is unavailable. Your quote is still ready to send.'));
    }
  }
  async function receipt(reference,round=0){
    if(!validId(reference))return;
    if(round===0){stop();screen(t('Verificando reserva…','Checking booking…'));}
    const current=generation;
    try{
      const r=await request('/reservations/'+encodeURIComponent(reference));
      if(generation!==current)return;
      if(r.status==='pending'){
        const p=screen(t('Esperando confirmación.','Awaiting confirmation.'),t('No volvás a pagar. Guardá esta referencia. ','Please don’t pay again. Keep this reference. ')+reference);
        if(round<5)poll=setTimeout(()=>receipt(reference,round+1),demo?900:4000);
        else p.append(button(t('Revisar estado','Check status'),()=>receipt(reference)));
        return;
      }
      if(r.status!=='confirmed'||r.reference!==reference||!validMoney(r.paidCents)||!validMoney(r.balanceCents)||!r.visit)throw Error('Needs review');
      const p=screen(demo?t('Reserva de prueba.','Demo booking.'):t('Reserva confirmada.','Booking confirmed.'),r.visit);
      line(p,t('Referencia','Reference'),r.reference);
      line(p,t('Pagado','Paid'),money(r.paidCents));
      line(p,t('Saldo en el hotel','Balance at the hotel'),money(r.balanceCents));
      const contact=el('a',t('Hablar con recepción','Contact reception'),'link');
      contact.href=wa(t('Consulta sobre mi reserva ','About my booking ')+reference);contact.target='_blank';contact.rel='noopener';
      p.append(button(t('Cómo llegar','Get directions'),()=>{close();$('#quote').close();location.hash='como-llegar';$('#como-llegar').scrollIntoView();}),contact);
    }catch{
      if(current===generation)fallback(t('Revisemos el estado.','Let’s check the status.'),t('No hay confirmación todavía. Consultá antes de volver a pagar.','No confirmation yet. Check with reception before paying again.'),reference);
    }
  }
  // A time window is never proof of hatchlings. Use only a current staff report.
  let report,refreshAt=0;
  document.addEventListener('ltv:clock',async e=>{
    const {date,next}=e.detail;
    if(Date.now()>refreshAt||report?.date!==date){
      refreshAt=Date.now()+60000;
      report={date};
      try{
        const r=await request('/releases/'+date);
        if(date===report.date&&date===r.date)report=r;
      }catch{}
    }
    const confirmed=report.status==='confirmed',none=report.status==='none';
    all('[data-time]').forEach(node=>node.classList.remove('off'));
    if(report.date!==date||(!confirmed&&!none)||Date.parse(report.expiresAt)<=Date.now()||!Number.isFinite(Date.parse(report.expiresAt)))return;
    all('[data-count]').forEach(el=>el.hidden=none);
    const when=next?t('Mañana','Tomorrow'):t('Hoy','Today');
    all('[data-time]').forEach(node=>{
      node.textContent=confirmed?t('Confirmada','Confirmed')+' · '+when+' 4:30 PM':when+t(' sin liberación',' · No release');
      node.classList.toggle('off',none);
      node.classList.toggle('confirmed',confirmed);
    });
  });
  window.Tortuga={check};
  const ref=new URLSearchParams(location.search).get('reservation');
  if(ref)document.addEventListener('DOMContentLoaded',()=>receipt(ref));
})();
