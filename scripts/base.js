/* Shared by the hotel, the pocket guide and the post editor. All times are local to El Salvador. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const paths = {
    chev:'M5 9l7 7 7-7',
    pin:'M19.3 10c0 5-7.3 12-7.3 12S4.7 15 4.7 10a7.3 7.3 0 1 1 14.6 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    arrow:'M3 12h17m-7-7 7 7-7 7',
    left:'M21 12H4m7-7-7 7 7 7',
    down:'M12 3v18m-7-7 7 7 7-7',
    up:'M12 21V3m-7 7 7-7 7 7',
    ne:'M5 19 19 5M6 5h13v13',
    close:'M5 5l14 14M5 19 19 5',
    menu:'M2 8h20M2 16h20',
    plus:'M4 12h16M12 4v16',
    minus:'M4 12h16',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    whatsapp:'M21.6 11.8a9.55 9.55 0 0 1-14 8.45L2 21.7l1.53-5.44A9.55 9.55 0 1 1 21.6 11.8Z',
    copy:'M8 8h12v13H8zM4 16V3h11',
    check:'m3 12 6 6L21 5',
    download:'M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5',
    expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
    people:'M10 10a3.7 3.7 0 1 1 0-7.4 3.7 3.7 0 1 1 0 7.4ZM3 21v-2a7 6 0 0 1 14 0v2M16 3q6 4 0 7m2 3q4 1 4 7',
    wave:'M2 8q3-3 6 0t6 0 7 0M2 13q3-3 6 0t6 0 7 0M2 18q3-3 6 0t6 0 7 0',
    mail:'M2 5h20v14H2zM2 5l10 8L22 5',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2'
  };
  function icon(name) {
    const phone = name==='whatsapp' ? '<path stroke="none" fill="currentColor" d="M7.45 6.95c.27-.29.58-.36.91-.36h.6c.27 0 .45.12.56.4l1.07 2.57c.1.28.05.45-.11.69l-.87 1.12c-.13.19-.16.34-.04.55.75 1.36 2.06 2.44 3.44 3 .27.11.42.08.59-.13l1.02-1.27c.19-.22.36-.26.65-.16l2.5 1.17c.24.13.4.23.36.61-.13 1.91-1.67 2.81-3.07 2.69-1.21-.11-3.28-.88-4.88-2.19-1.64-1.35-3.69-3.93-3.73-5.96-.03-1.06.33-1.99 1-2.73Z"/>' : '';
    return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/>'+phone+'</svg>';
  }
  let saved;
  try { saved = localStorage.getItem('ltv_lang'); } catch {}
  let lang = (new URLSearchParams(location.search).get('lang') || saved)==='en' ? 'en' : 'es';
  const t = (es,en) => typeof es==='object' ? es[lang] : lang==='en' && en!==undefined ? en : es;
  const wa = msg => 'https://wa.me/'+(window.LTV_DATA?.whatsappNumber||'50373389646')+'?text='+encodeURIComponent(msg+(referral?'\nRef. '+referral:''));
  const source=new URLSearchParams(location.search).get('ref')||'';
  const referral=/^[a-z0-9_-]{1,32}$/i.test(source)?source:'';
  const local = () => new Date(Date.now()-21600000);
  const iso = (date,days=0) => new Date(date.getTime()+days*864e5).toISOString().slice(0,10);
  function clock() {
    const now = local();
    const min = now.getUTCHours()*60+now.getUTCMinutes();
    const next = min>=1050, during=min>=990 && !next;
    const time = (next ? t('Mañana','Tomorrow') : t('Hoy','Today')) + ' · 4:30 PM';
    all('[data-time]').forEach(el=>{
      el.classList.remove('off','confirmed');
      el.textContent=during ? t('Hoy · 4:30–5:30 PM','Today · 4:30–5:30 PM') : time;
      if(el.closest('.guide')&&!during)el.textContent=t(time+' · Si nacen',time.replace(' · ',' ')+' · Ask us');
    });
    all('[data-count]').forEach(el=>el.hidden=false);
    const remaining = 990+(next?1440:0)-min;
    all('[data-count]').forEach(el=>el.textContent=during ? t('Hasta las 5:30 PM','Until 5:30 PM') : t('Faltan ','In ')+(remaining>=60?Math.floor(remaining/60)+' h ':'')+remaining%60+' min');
    all('[data-release]').forEach(el=>el.href=wa(t('¡Hola! ¿Me confirman si '+(next?'mañana':'hoy')+' hay liberación de tortuguitas a las 4:30 PM en Playa El Esterón?', 'Hello! Could you confirm whether there is a 4:30 PM turtle release at Playa El Esterón '+(next?'tomorrow':'today')+'?')));
    document.dispatchEvent(new CustomEvent('ltv:clock',{detail:{date:iso(now,next?1:0),next,during}}));
  }
  function translate() {
    document.documentElement.lang=lang;
    all('[data-en]').forEach(el=>{
      if(!el.hasAttribute('data-es')) el.dataset.es=el.textContent;
      el.textContent=el.dataset[lang];
    });
    all('[data-alt]').forEach(el=>{
      el.dataset.original ||= el.alt;
      el.alt=t(el.dataset.original,el.dataset.alt);
    });
    all('[data-label]').forEach(el=>el.setAttribute('aria-label',t(...el.dataset.label.split('|'))));
    all('[data-lang]').forEach(b=>{
      b.setAttribute('aria-pressed',String(b.dataset.lang===lang));
      b.title=b.dataset.lang==='es'?'Español':'English';
    });
    all('[data-internal]').forEach(a=>{
      a.dataset.target ||= a.getAttribute('href');
      const [url,id]=a.dataset.target.split('#');
      a.href=url+'?lang='+lang+(referral?'&ref='+referral:'')+(id?'#'+id:'');
    });
    all('[data-chat]').forEach(el=>el.href=wa(t('¡Hola La Tortuga Verde! Tengo una pregunta sobre mi visita.','Hi La Tortuga Verde! I have a question about visiting.')));
    clock();
    document.dispatchEvent(new Event('ltv:language'));
  }
  async function copy(value,btn) {
    let done=false;
    try { await navigator.clipboard.writeText(value); done=true; } catch {
      const tmp=document.createElement('textarea');
      tmp.value=value; tmp.style.cssText='position:fixed;left:-9999px';
      (btn.closest('dialog') || document.body).append(tmp); tmp.select();
      try {done=document.execCommand('copy');} catch {}
      tmp.remove();btn.focus();
    }
    if(!done) return window.prompt(t('Copiá este texto','Copy this text'),value);
    const node=btn.querySelector('span')||btn;
    const orig=node.textContent;
    node.textContent=t('¡Copiado!','Copied!'); btn.disabled=true;
    setTimeout(()=>{node.textContent=node.dataset[lang] || orig;btn.disabled=false;},1400);
  }
  function boot() {
    all('i[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
    all('[data-lang]').forEach(btn=>btn.onclick=()=>{
      const set=btn.closest('.langs');
      lang=btn.dataset.lang;
      if(set && matchMedia('(max-width:760px)').matches && document.activeElement===btn){
        requestAnimationFrame(()=>set.querySelector('[aria-pressed=false]')?.focus({preventScroll:true}));
      }
      try {localStorage.setItem('ltv_lang',lang);}catch{}
      try {
        const url=new URL(location.href); url.searchParams.set('lang',lang);
        history.replaceState(null,'',url);
      }catch{}
      translate();
    });
    all('dialog').forEach(d=>{
      d.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>d.close());
      d.addEventListener('click',e=>{if(e.target===d) {
        const r=d.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) d.close();
      }});
    });
    translate();
    if($('[data-time]')) {
      setInterval(clock,15000);
      document.addEventListener('visibilitychange',clock);
    }
  }
  window.LTV={ $,all,t,icon,wa,local,iso,copy,boot,referral };
})();

