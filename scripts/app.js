(() => {
  'use strict';
  const {$,all,t,icon,wa,copy}=LTV;
  const {rooms,menuCategories,gps}=LTV_DATA;
  const photos=window.ALBUM, img=key=>'assets/images/'+key;
  const pick=key=>photos.find(p=>p.file.startsWith(key+'.'));
  const routeData={
    sal:[
      ['Desde San Salvador o el aeropuerto','From San Salvador or the airport'],
      ['Calculá unas 2½–3½ horas en carro por la CA-2. Podemos coordinar un traslado privado desde SAL por unos $170 por vehículo, ida y vuelta. Confirmá antes de salir.','Allow 2½–3½ hours by car via CA-2. Ask about a private round trip from SAL, around $170 per vehicle. Confirm before traveling.'],
      ['El Aeropuerto del Pacífico en Conchagua está en construcción. La apertura está prevista para 2027, con fecha por confirmar.','Pacific Airport in Conchagua is under construction. Opening is planned for 2027, subject to confirmation.']
    ],
    bus:[
      ['San Salvador → San Miguel → El Cuco','San Salvador → San Miguel → El Cuco'],
      ['En la Terminal de Oriente, tomá el 301 a San Miguel (2½ h, $3–$5). Ahí podés sacar efectivo antes de subir al 320 hacia El Cuco (1–1½ h, $1–$2).','Take bus 301 from Terminal de Oriente to San Miguel (2½ h, $3–$5). Get cash here before boarding bus 320 for El Cuco (1–1½ h, $1–$2).'],
      ['Desde El Cuco, un taxi te lleva los últimos 4 km por unos $5.','From El Cuco, a taxi covers the last 4 km for about $5.']
    ],
    tunco:[
      ['Traslado compartido desde El Tunco','Shared shuttle from El Tunco'],
      ['El Tunco queda a unas 3–4 horas al oeste. Los traslados suelen salir de martes a domingo cerca de las 8 AM y cuestan unos $25–$50 por persona.','El Tunco is 3–4 hours west of us. Shuttles usually leave around 8 AM Tuesday to Sunday, at about $25–$50 per person.'],
      ['Escribinos para confirmar el horario o pedir una van privada para tu grupo y las tablas.','Check the schedule with us or ask for a private van for your group and boards.']
    ],
    nica:[
      ['La Unión → Potosí, Nicaragua','La Unión → Potosí, Nicaragua'],
      ['Coordiná el traslado al muelle de La Unión. La lancha cruza el golfo de Fonseca en unas 2–3 h. Calculá $45–$65 o más por persona y unos $13 en tasas en efectivo.','Arrange a ride to the port of La Unión. The boat crosses the Gulf of Fonseca in about 2–3 hours. Budget $45–$65 or more per person, plus around $13 in cash fees.'],
      ['Confirmá salidas, tarifas y hora de presentación (suele ser a las 7 AM). Revisá los requisitos migratorios y llevá una bolsa impermeable para desembarcar en la playa.','Confirm fares, departure days and check-in (usually 7 AM). Check current entry requirements and bring a dry bag for the beach landing.']
    ]
  };
  const activities=[
    ['surf-walk-sunset',['Surf en el oriente','East coast surf'],['Empezá en El Esterón con una tabla de alquiler (aprox. $3/h o $10/día). Las Flores está a unos 10 minutos. Para surfistas con experiencia están los tubos de Punta Mango.','Start at El Esterón with a rental board (about $3/hour or $10/day). Las Flores is about 10 minutes away. Experienced surfers can head to the barrels of Punta Mango.']],
    ['mangrove-forest',['Estero y manglares','Estuary and mangroves'],['Salí a remar entre los manglares tranquilos del estero de El Esterón, rodeado de aves costeras y naturaleza.','Paddle through the calm mangrove estuary right by El Esterón, surrounded by coastal birds and quiet water.']],
    ['pool-tropical-shade',['Un día en familia','Time with the family'],['En Tortugaland hay una piscina para los peques. El carrito Mip Mip ayuda a los adultos mayores y a quienes tienen movilidad reducida a cruzar la arena.','There’s a kids’ pool in Tortugaland. Our Mip Mip golf cart helps older guests and visitors with limited mobility get across the sand.']],
    ['wedding-beach-ceremony',['Bodas y retiros','Weddings and retreats'],['Casate frente al mar o reuní a tu grupo bajo las palmeras. Consultá por banquetes, eventos para hasta 500 personas y alojamiento en nuestras 31 unidades.','Get married by the water or bring your group together under the palms. Ask about catering, events for up to 500 people and stays in our 31 units.']]
  ];
  const state={group:'all',menu:'seafood',route:'sal',album:'all',more:false,activity:0,slide:0,roomslide:0};
  const hero=[photos[0],pick('turtle-tom-release'),pick('sunset-surfboard-palapa'),pick('family-surfboard-sign'),pick('surf-walk-sunset')];
  const roomViews=['room-screened-patio-klook','room-bungalow-exterior','pool-tropical-shade','room-palm-tree-interior','hammock-couple-palms'].map(pick).filter(Boolean);
  const narrow=matchMedia('(max-width:760px)');
  const party=$('#party-size');
  let guests=2,full=false,partyChosen=false;
  const groupPicker=$('#room-type'),albumPicker=$('#photo-type');
  const showAll=$('#room-more');
  function picker(node,key) {
    const choices=all('[data-'+key+']');
    node.replaceChildren(...choices.map(b=>new Option((b.innerText || b.textContent).replace(/\s*\(\d+\)/,''),b.dataset[key])));
    node.value=state[key];
    node.onchange=()=>choices.find(b=>b.dataset[key]===node.value).click();
  }
  function renderRooms(){
    picker(groupPicker,'group');
    const selected=rooms.filter(r=>state.group==='all'||state.group===r.category);
    const candidates=narrow.matches?selected.filter(r=>r.sleeps>=guests):selected;
    const n=candidates.length;
    party.value=guests;
    all('[data-guests]').forEach(b=>b.disabled=Number(b.dataset.guests)<0?guests<=1:guests>=18);
    $('#matches').textContent=n+t(n===1?' opción':' opciones',n===1?' unit':' units');
    const limit=narrow.matches?4:8;
    showAll.hidden=n<=limit;
    showAll.setAttribute('aria-expanded',String(full));
    showAll.querySelector('span').textContent=full?t('Ver menos','Show fewer'):t('Ver las '+n+' unidades','See all '+n+' units');
    if(!n){
      $('#rooms').innerHTML='<p>'+t('Esta categoría no tiene espacio para '+guests+'.','This category sleeps fewer than '+guests+'.')+'</p><button class="link" id="all-fits">'+t('Ver otras opciones','Show other units')+icon('arrow')+'</button>';
      $('#all-fits').onclick=()=>$('[data-group=all]').click();
      return;
    }
    let rows=candidates;
    if(!full && n>limit){
      // Pick a balanced representative spread (cheapest -> mid -> suites -> Casa de Sueno)
      const picks=[];
      for(let i=0;i<limit;i++) picks.push(candidates[Math.round(i*(n-1)/(limit-1))]);
      rows=[...new Map(picks.map(r=>[r.id,r])).values()];
    }

    const opened=all('#rooms details[open]').map(e=>e.id);
    $('#rooms').innerHTML=rows.map(r=>{
      const rate='$'+r.baseEstimate+(r.highEstimate&&r.highEstimate!==r.baseEstimate?'–'+r.highEstimate:'');
      const liveTag=window.LTV_HEART?.live?(r.availableTonight?t(' · Disponible hoy',' · Open tonight'):t(' · Ocupada hoy',' · Booked tonight')):'';
      const note=r.cashOnly
        ? t('Tarifa fija para hasta 18 personas ($'+r.baseEstimate+' regular / $'+r.highEstimate+' alta). Pago solo en efectivo. Comida externa permitida (sin cocina).','Flat rate up to 18 guests ($'+r.baseEstimate+' regular / $'+r.highEstimate+' high season). Cash payment only. Outside food welcome (no stove).')
        : t('Base pareja ($'+r.baseEstimate+' regular / $'+r.highEstimate+' alta)'+(r.extraGuest?' · +$'+r.extraGuest+'/noche por huésped extra (11+)':'')+'. A/C y baño privado incluidos.','Couple base ($'+r.baseEstimate+' regular / $'+r.highEstimate+' high season)'+(r.extraGuest?' · +$'+r.extraGuest+'/night per extra guest (11+)':'')+'. A/C and private bath included.');
      return '<details id="'+r.id+'" '+(opened.includes(r.id)?'open':'')+'><summary><span>'+t(r.short)+'</span><span class="cap" aria-label="'+t('Capacidad ','Sleeps ')+r.sleeps+'">'+icon('people')+r.sleeps+'</span><span class="rate">'+rate+'</span>'+icon('plus')+'</summary><div><strong>'+t(r.beds)+liveTag+'</strong><p>'+t(r.desc)+'</p><p class="small">'+note+'</p><button class="btn" data-book="'+r.id+'">'+t('Ver disponibilidad y apartar','Check availability & book')+icon('arrow')+'</button></div></details>';
    }).join('');
  }
  all('[data-guests]').forEach(b=>b.onclick=()=>{
    guests=Math.min(18,Math.max(1,guests+Number(b.dataset.guests)));
    full=false;partyChosen=true;renderRooms();
  });
  showAll.onclick=()=>{
    full=!full;
    renderRooms();
    const top=$('#rooms').getBoundingClientRect().top;
    if(top<76 || !full) ($('.find-room')?.offsetParent?$('.find-room'):$('#habitaciones')).scrollIntoView({block:'start'});
  };
  // Pass along an explicit filter choice only. A returning guest keeps their existing quote.
  document.addEventListener('click',e=>{
    const choice=e.target.closest('[data-book]');
    if(narrow.matches&&choice&&partyChosen&&choice.dataset.book!=='daypass'){
      const match=rooms.find(r=>r.id===choice.dataset.book)||rooms.find(r=>r.sleeps>=guests && r.category===state.group)||rooms.find(r=>r.sleeps>=guests);
      choice.dataset.fromFilter=guests;
      choice.dataset.preferred=match.id;
      setTimeout(()=>{delete choice.dataset.fromFilter;delete choice.dataset.preferred;},0);
    }
  },true);
  document.addEventListener('ltv:party',e=>{
    if(!narrow.matches||guests===e.detail){partyChosen=false;return;}
    guests=Math.min(16,Math.max(1,e.detail));
    partyChosen=false;
    renderRooms();
  });
  all('.disclosure').forEach(btn=>btn.onclick=()=>{
    const expand=btn.getAttribute('aria-expanded')!=='true';
    btn.setAttribute('aria-expanded',String(expand));
    document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('revealed',expand);
  });
  function loadMedia(pic){
    pic.src=window.ART_FILES?.[pic.dataset.media] || 'assets/'+pic.dataset.media;
    delete pic.dataset.media;
  }
  if('IntersectionObserver' in window){
    const watch=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
      if(isIntersecting){watch.unobserve(target);loadMedia(target);}
    }),{rootMargin:'330px'});
    all('img[data-media]').forEach(pic=>watch.observe(pic));
  }else all('img[data-media]').forEach(loadMedia);
  function setPhoto(el,photo){
    el.dataset.open=photo.file;
    const pic=el.querySelector('img');
    if(pic.dataset.showing!==photo.file){
      pic.dataset.showing=photo.file;
      const path=photo.file==='room-screened-patio-klook.jpg'?'thumb/room-800.webp':'images/'+photo.file;
      if(pic.dataset.media)pic.dataset.media=path;
      else pic.src=window.ART_FILES?.[path] || 'assets/'+path;
    }
    pic.alt=t(photo);
  }
  function renderMenu(){
    $('#menu-list').innerHTML=menuCategories[state.menu].map(item=>
      narrow.matches?'<details><summary><b>'+t(item.name)+'</b><span>'+t(item.price)+'</span>'+icon('plus')+'</summary><div><p>'+t(item.desc)+'</p></div></details>':
      '<article><b>'+t(item.name)+'</b><span>'+t(item.price)+'</span><p>'+t(item.desc)+'</p></article>'
    ).join('');
    const section=$('[data-menu='+state.menu+']').textContent;
    $('#food-chat').href=wa(t('¡Hola! Tengo una pregunta sobre el menú de ','Hi! I have a question about the restaurant menu for ')+section+'.');
    setPhoto($('.food-pic .photo'),pick(({seafood:'food-lobster-stuffed',breakfast:'food-crepe-surfboard',happyhour:'pelican-sign-bar',veg:'food-coco-stand'})[state.menu])||pick('beach-volleyball-ramadas'));
  }
  $('#bar-link').onclick=()=>$('[data-menu=happyhour]').click();
  function renderRoute(){
    const [title,...body]=routeData[state.route].map(pair=>t(...pair));
    $('#directions').innerHTML='<b>'+title+'</b>'+body.map(str=>'<p>'+str+'</p>').join('');
    $('#ride').href=wa(t('¡Hola! Quisiera coordinar mi viaje. Ruta: ','Hi! I’d like to arrange transport. Route: ')+title+'.');
    const map=$('#map-print img');
    map.src='assets/brand/costa.svg#'+state.route;
  }
  function renderActivities(){
    $('#activities').innerHTML=[0,1].map(i=>{
      const [key,name,desc]=activities[(state.activity+i)%activities.length], photo=pick(key);
      return '<article><button class="photo" data-open="'+photo.file+'"><img loading="lazy" decoding="async" src="'+img(photo.file)+'" alt="'+t(photo)+'"><span>'+icon('expand')+'</span></button><h3>'+t(...name)+'</h3><p>'+t(...desc)+'</p><a target="_blank" rel="noopener" class="link" href="'+wa(t('¡Hola! Me interesa esta actividad: ','Hello! I’m interested in ')+t(...name))+'">'+t('Consultar','Ask about this')+icon('ne')+'</a></article>';
    }).join('');
  }
  function renderSlides(){
    const pic=hero[state.slide];
    const bg=$('#backdrop');
    if(bg.dataset.current!==pic.file) {
      bg.dataset.current=pic.file;
      const el=new Image();el.alt=t(pic);el.src=img(pic.file);
      el.style.objectPosition=state.slide===0?'':state.slide===1?'50% 40%':state.slide===4?'50% 57%':'center';
      el.dataset.asset=pic.file;el.style.opacity='0';
      el.decode().then(()=>{
        if(bg.dataset.current!==pic.file)return;
        bg.append(el);requestAnimationFrame(()=>requestAnimationFrame(()=>el.style.opacity=1));
        setTimeout(()=>{if(el.isConnected)while(el.previousSibling)el.previousSibling.remove();},600);
      }).catch(()=>{});
    }else bg.lastElementChild.alt=t(pic);
    $('.hero').classList.toggle('secondary',state.slide!==0);
    $('#slide-number').textContent='0'+(state.slide+1);
    $('.progress').style.setProperty('--step',state.slide*20+'%');
  }
  $('#backdrop').dataset.current=hero[0].file;
  $('#backdrop img').dataset.asset=hero[0].file;
  function renderStay(){
    const pic=roomViews[state.roomslide];
    setPhoto($('.room-img'),pic);$('#room-caption').textContent=t(pic);
  }
  const filtered=()=>photos.filter(p=>state.album==='all'||state.album===p.category);
  function renderAlbum(){
    const list=filtered();
    picker(albumPicker,'album');
    $('#photo-count').textContent=list.length+t(' fotos',' photos');
    $('#photos').innerHTML=list.slice(0,state.more?list.length:6).map(p=>'<button data-open="'+p.file+'"><img loading="lazy" decoding="async" src="'+img(p.file)+'" alt="'+t(p)+'"></button>').join('');
    $('#more-photos').hidden=state.more||list.length<=6;
  }
  const light=$('#light');
  let collection=[],pos=0;
  function showLight(){
    const photo=collection[pos];
    const map=!!photo.map;
    $('.viewer').classList.toggle('map-mode',map);
    $('#light-pic').src=map?photo.map:img(photo.file);
    $('#light-pic').alt=t(photo);
    $('#lightcap').textContent=t(photo);
    $('#lightnum').textContent=map?'':(pos+1)+' / '+collection.length;
    all('[data-light]').forEach(b=>b.hidden=map);
    if(!light.open)light.showModal();
    if(map){
      const viewport=$('.viewer');
      requestAnimationFrame(()=>viewport.scrollLeft=Math.max(0,viewport.scrollWidth*.69-viewport.clientWidth/2));
    }
  }
  function moveLight(d){pos=(pos+d+collection.length)%collection.length;showLight();}
  document.addEventListener('click',e=>{
    const opener=e.target.closest('[data-open]');
    if(opener){
      collection=opener.closest('#photos')?filtered():opener.closest('.stay')?roomViews:photos;
      pos=collection.findIndex(p=>p.file===opener.dataset.open);
      if(pos!==-1)showLight();
    }
  });
  $('#map-print').onclick=()=>{
    collection=[{map:$('#map-print img').src,es:'Costa de El Salvador · Mapa orientativo',en:'El Salvador coast · Route overview'}];
    pos=0;showLight();
  };
  $('.gallery-link').addEventListener('click',e=>{
    e.preventDefault();
    collection=photos;
    pos=photos.indexOf(hero[state.slide]);
    showLight();
  });
  $('#more-photos').onclick=()=>{state.more=true;renderAlbum();all('#photos button')[6]?.focus({preventScroll:true});};
  $('#gps').onclick=e=>copy(gps,e.currentTarget);
  const menu=$('#nav'),toggle=$('#nav-toggle');
  const closeNav=()=>{document.documentElement.classList.remove('nav-open');menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');};
  toggle.onclick=()=>{
    const opened=menu.classList.toggle('open');
    document.documentElement.classList.toggle('nav-open',opened);
    toggle.setAttribute('aria-expanded',String(opened));
    if(opened)menu.querySelector('a').focus({preventScroll:true});
  };
  document.addEventListener('click',e=>{if(!toggle.contains(e.target))closeNav();});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menu.classList.contains('open')){closeNav();toggle.focus();}
    if(light.open && collection.length>1 && ['ArrowLeft','ArrowRight'].includes(e.key))moveLight(e.key==='ArrowLeft'?-1:1);
  });
  for(const [key,render] of Object.entries({group:renderRooms,menu:renderMenu,route:renderRoute,album:renderAlbum})){
    const buttons=all('[data-'+key+']');
    buttons.forEach(b=>b.onclick=()=>{
      state[key]=b.dataset[key];
      buttons.forEach(other=>other.setAttribute('aria-pressed',String(b===other)));
      if(key==='album')state.more=false;
      if(key==='group'){full=false;partyChosen=narrow.matches;}
      render();
    });
  }
  function swipe(el,action){
    let start;
    el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
    el.addEventListener('touchcancel',()=>start=null,{passive:true});
    el.addEventListener('touchend',e=>{
      if(!start||e.touches.length||window.visualViewport?.scale>1)return;
      const end=e.changedTouches[0],dx=start.clientX-end.clientX;
      if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(start.clientY-end.clientY)*1.7)action(Math.sign(dx));
      start=null;
    });
  }
  for(const [key,size,render,el] of [['slide',hero.length,renderSlides,'.hero'],['activity',activities.length,renderActivities,'#activities'],['roomslide',roomViews.length,renderStay,'.stay-photo']]){
    const change=d=>{state[key]=(state[key]+size+d)%size;render();};
    all('[data-'+key+']').forEach(btn=>btn.onclick=()=>change(Number(btn.dataset[key])));
    swipe($(el),change);
  }
  all('[data-light]').forEach(b=>b.onclick=()=>moveLight(Number(b.dataset.light)));
  swipe($('.viewer'),d=>{if(collection.length>1)moveLight(d);});
  document.addEventListener('ltv:language',()=>{
    $('#community-contact').href=wa(t('¡Hola! Me quiero sumar a la próxima limpieza de playa en El Esterón. ¿Me cuentan cómo participar?', 'Hi! I’d love to join the next beach cleanup at El Esterón. How can I take part?'));
    renderRooms();renderMenu();renderRoute();renderActivities();renderStay();renderSlides();renderAlbum();
  });
  narrow.addEventListener('change',()=>{renderRooms();renderMenu();renderAlbum();closeNav();});
  document.addEventListener('focusin',e=>{
    if(!menu.contains(e.target)&&!toggle.contains(e.target))closeNav();
  });
  document.addEventListener('ltv:heart-ready',()=>{
    renderRooms();
    renderMenu();
  });
  LTV.boot();
  window.LTV_HEART?.hydrate();
  function deepLink(initial=false){
    if(location.hash==='#reservar')openQuote();
    else if(rooms.some(r=>'#'+r.id===location.hash))openQuote(location.hash.slice(1));
    else if(location.hash==='#bar'){
      $('[data-menu=happyhour]').click();
      $('#restaurante').scrollIntoView({behavior:'instant'});
    }else if(location.hash==='#cotizar-pasadia')openQuote('daypass');
    else if(initial&&location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}));
  }
  deepLink(true);
  window.addEventListener('hashchange',()=>deepLink());
  if('IntersectionObserver' in window){
    const links=all('#nav a[href^="#"]');
    const byId=new Map(links.map(a=>[a.getAttribute('href').slice(1),a]));
    const spy=new IntersectionObserver(entries=>{
      const hit=entries.find(e=>e.isIntersecting);
      if(!hit)return;
      links.forEach(a=>a.classList.toggle('current',a===byId.get(hit.target.id)));
    },{rootMargin:'-35% 0px -55% 0px'});
    byId.forEach((_,id)=>{const sec=document.getElementById(id);if(sec)spy.observe(sec);});
  }
})();
