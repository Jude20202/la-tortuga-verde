/* All artwork is drawn at export resolution. No photo, draft or caption leaves the browser. */
(() => {
  'use strict';
  const {$,all,t,copy,local,iso}=LTV;
  const ink='#123f32', cream='#fffaeb', sky='#c6ddd1',sun='#f5cf85';
  const art=$('#art'),topic=$('#topic'),bg=$('#bg'),date=$('#ed-date'),price=$('#ed-price'),caption=$('#caption'),download=$('#download'),status=$('#editor-status');
  const images=[
    ['turtle-release-golden-hour.jpg','Cría al atardecer','Hatchling at sunset'],
    ['turtle-hatchling-macro.jpg','Vivero','Turtle nursery'],
    ['turtle-hatchling-hands.jpg','Cuidado de las crías','Hatchery team'],
    ['beach-volleyball-ramadas.webp','Ramadas','Beach shelters'],
    ['pool-tropical-shade.jpg','Piscina','Pool'],
    ['sunset-surfboard-palapa.jpg','El Esterón','El Esterón'],
    ['room-screened-patio-klook.jpg','Porche','Porch'],
    ['room-bungalow-exterior.webp','Búngalo','Bungalow'],
    ['surf-walk-sunset.jpg','Surf','Surf'],
    ['boat-meanguera-volcano.jpg','Golfo de Fonseca','Gulf of Fonseca'],
    ['sunset-palm-neon.jpg','Palmeras','Palms'],
    ['food-lobster-stuffed.webp','Langosta','Lobster'],
    ['turtle-tom-release.jpg','Tom y las familias','Tom and the families'],
    ['turtle-eggs-nursery.jpg','Los nidos','The nests'],
    ['vecinos-esteron.jpg','Foto de grupo','Group photo'],
    ['fogata-esteron.jpg','Fogata en la playa','Beach bonfire']
  ];
  const defaults=[0,3,6,9,12];
  const titles=[['Tortuguitas','Hatchlings'],['Pasadía','Day pass'],['Hospedaje','Stay'],['Cómo llegar','Directions'],['Nuestra gente','Community']];
  const highlights=[['Tortugas','Turtles'],['Cuartos','Rooms'],['Comida','Food'],['Surf','Surf'],['Cómo llegar','Directions'],['Atardeceres','Sunsets']];
  const cache=new Map(),edits=new Map();
  let format='feed',index=0,version=0;
  const getImage=file=>{
    if(!cache.has(file)){
      const image=new Image();image.src=window.ART_FILES?.[file]||'assets/'+file;
      cache.set(file,image.decode().then(()=>image));
    }
    return cache.get(file);
  };
  const photo=n=>getImage('images/'+images[n][0]);
  const mark=name=>getImage('brand/'+name+'.svg');
  function cover(c,image,x,y,w,h,focus=.5){
    const k=Math.max(w/image.naturalWidth,h/image.naturalHeight),sw=w/k,sh=h/k;
    c.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)*focus,sw,sh,x,y,w,h);
  }
  function text(c,words,x,y,size,opts={}){
    c.save();c.fillStyle=opts.color||ink;
    c.font=(opts.ital?'italic ':'')+(opts.weight||(opts.display?500:570))+' '+size+'px '+(opts.display?'EB':'Figtree');
    c.textAlign=opts.align||'left';
    if(opts.space)c.letterSpacing=opts.space+'px';
    c.fillText(words,x,y,opts.max||940);c.restore();
  }
  function fade(c,y1,y2,w,alpha=.75){
    const g=c.createLinearGradient(0,y1,0,y2);
    g.addColorStop(0,'rgba(6,26,25,0)');g.addColorStop(1,'rgba(6,26,25,'+alpha+')');
    c.fillStyle=g;c.fillRect(0,Math.min(y1,y2),w,Math.abs(y2-y1));
  }
  const dayLabel=()=>date.value?new Intl.DateTimeFormat(t('es-SV','en-US'),{month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(date.value+'T12:00Z')):'';
  const rate=()=>Number.isInteger(price.valueAsNumber)&&price.checkValidity()?price.value:45;
  function content(n){
    const day=dayLabel();
    return [
      [t('Liberación de','Baby sea turtle'),t('tortuguitas.','release.'),(day?day+'   ·   ':'')+'4:30 PM',t('Entrada libre. Confirmá si hay nacimientos.','Free to attend. Check for hatchlings first.'),t('Sin flash ni luces. No tocarlas una vez liberadas.','No flash or lights. No touching once released.')],
      [t('Pasá el día','Spend a day'),t('en la playa.','by the sea.'),t('$15 por persona','$15 per guest'),t('Todo el pase se canjea en comida y bebida.','Use the full pass for food and drinks.'),t('Fines de semana y feriados. Entrada libre.','Weekends and holidays. Free beach entry.')],
      [t('Dormí entre','Sleep beneath'),t('palmeras.','the palms.'),t('Desde $'+rate()+' la noche','From $'+rate()+' a night'),t('Habitaciones para dos y casas para familias.','Rooms for two and houses for families.'),t('Ventilador incluido. A/C +$10. Sin agua caliente.','Fan included. A/C +$10. No hot water.')],
      [t('Cómo llegar','On your way'),t('a El Esterón.','to El Esterón.'),t('Guardá la ruta','Save the route'),t('Shuttle de El Tunco o traslado desde SAL.','El Tunco shuttle or transfer from SAL.'),t('Lancha de La Unión a Potosí, Nicaragua.','Boat from La Unión to Potosí, Nicaragua.')],
      [t('Entre todos','Together we care'),t('las cuidamos.','for our turtles.'),t('Sumate a la limpieza de playa','Join a beach cleanup'),t('¿Querés venir a la próxima?','Want to come along next time?'),t('Escribinos por WhatsApp.','Send us a message on WhatsApp.')]
    ][n];
  }
  function postText(){
    if(format==='high')return '';
    if(format==='cover')return t('Vení a Playa El Esterón.','Come visit Playa El Esterón.')+'\n+503 7338-9646 · latortugaverde.com/go';
    const info=content(index);
    if(index===4)return t('Los que vivimos en El Cuco y El Esterón cuidamos la playa donde nacen las tortuguitas. ¿Querés venir a la próxima limpieza? Escribinos.', 'We live in El Cuco and El Esterón and care for the beach where the turtles hatch. Want to join the next cleanup? Send us a message.')+'\n\nWhatsApp +503 7338-9646 · latortugaverde.com/go\n\n#LaTortugaVerde #PlayaElEsteron #ElSalvador';
    const detail=[
      t('Esperá detrás del cordón y seguí al guía. Dejá que cada cría llegue sola al mar.','Stay behind the rope and follow the guide. Give each hatchling room to reach the sea.'),
      t('Pedí tu brazalete en recepción para usar piscinas, hamacas y duchas. Servicio de restaurante del 10% para el personal.','Pick up your wristband at reception for pools, hammocks and showers. The 10% restaurant service charge goes to staff.'),
      t('Hasta 16 personas en la casa de playa. Un perro de hasta 10 kg por $10 la noche. Confirmá por escrito antes de viajar.','Up to 16 in the beach house. One dog up to 22 lb is $10 per night. Confirm your quote in writing before you come.'),
      t('En bus, tomá el 301 a San Miguel y el 320 a El Cuco. Retirá efectivo en San Miguel. Los últimos 4 km se hacen en taxi.','Take bus 301 to San Miguel and 320 to El Cuco. Get cash in San Miguel and take a taxi for the last 4 km.')
    ][index];
    return info[0]+' '+info[1]+' '+info[2]+'\n\n'+info[3]+' '+info[4]+' '+detail+'\n\nPlaya El Esterón · El Salvador\nWhatsApp +503 7338-9646 · latortugaverde.com/go\n\n#LaTortugaVerde #PlayaElEsteron #ElSalvador';
  }
  async function paint(canvas,kind,n,bgId){
    const story=kind==='story',high=kind==='high',banner=kind==='cover';
    const w=canvas.width=banner?1640:1080,h=canvas.height=banner?624:high?1080:story?1920:1350;
    const c=canvas.getContext('2d');
    c.imageSmoothingQuality='high';
    const pic=await photo(bgId);
    if(high){
      cover(c,pic,0,0,w,h);
      c.fillStyle='#0c312acd';c.fillRect(0,0,w,h);
      c.drawImage(await mark('tortuga-cream'),440,310,200,185);
      text(c,t(...highlights[n]),540,629,136,{display:true,ital:true,color:cream,align:'center',max:790});
      text(c,'LA TORTUGA VERDE',540,727,30,{align:'center',color:sun,space:8});
      return;
    }
    const white=await mark('wordmark-cream'),green=await mark('wordmark');
    if(banner){
      cover(c,pic,0,0,w,h,.485);
      c.fillStyle='#0d252678';c.fillRect(0,0,w,h);
      c.drawImage(white,393,169,854,202);
      text(c,'PLAYA EL ESTERÓN   ·   EL SALVADOR',820,439,27,{align:'center',color:cream,space:6});
      return;
    }
    const [top,italic,call,one,two]=content(n);
    const base=story?202:74;
    const floor=h-(story?270:70);
    const dark=n===0||n===3;
    c.fillStyle=dark?ink:cream;c.fillRect(0,0,w,h);
    const cut=floor-370;
    if(n===4){
      c.drawImage(green,62,base,375,89);
      text(c,top,66,base+213,108,{display:true,space:-4});
      text(c,italic,66,base+322,122,{display:true,ital:true,space:-4});
      cover(c,pic,68,base+362,944,cut-base-354,.38);
    }else if(n===0){
      cover(c,pic,0,0,w,h,.55);
      fade(c,h*.47,0,w,.72);fade(c,h*.49,h,w,.96);
      c.drawImage(white,66,base,411,97);
      text(c,top,68,base+258,127,{display:true,color:cream,space:-4});
      text(c,italic,68,base+397,152,{display:true,ital:true,color:cream,space:-5});
    }else if(n===1){
      cover(c,pic,0,0,w,cut,.6);
      fade(c,cut*.65,cut,w,.86);
      fade(c,330,0,w,.68);
      c.drawImage(white,66,base,411,97);
      text(c,top,68,cut-186,134,{display:true,color:cream,space:-4});
      text(c,italic,68,cut-58,155,{display:true,color:cream,ital:true,space:-6});
    }else{
      c.drawImage(dark?white:green,62,base,390,92);
      text(c,top,66,base+230,119,{display:true,space:-5,color:dark?cream:ink});
      text(c,italic,66,base+353,140,{display:true,ital:true,color:dark?sun:ink,space:-4});
      cover(c,pic,68,base+409,944,cut-base-383,.52);
    }
    const color=dark?cream:ink;
    text(c,call,69,floor-249,66,{display:true,weight:570,color:dark?sun:ink,max:945});
    text(c,one,70,floor-175,39,{color});
    text(c,two,70,floor-119,39,{color});
    c.fillStyle=color;c.globalAlpha=.5;c.fillRect(70,floor-71,940,2);c.globalAlpha=1;
    text(c,'PLAYA EL ESTERÓN',70,floor,27,{color,space:5,weight:650});
    text(c,'+503 7338-9646',1010,floor,33,{color,align:'right'});
  }
  const key=()=>[document.documentElement.lang,format==='cover'?'cover':index,dayLabel(),rate()].join('/');
  async function refresh(){
    const seq=++version;
    download.disabled=true;status.textContent='';
    caption.value=edits.get(key())??postText();
    try{
      await Promise.all([document.fonts.load('500 48px EB'),document.fonts.load('italic 500 48px EB'),document.fonts.load('570 30px Figtree')]);
      const tmp=document.createElement('canvas');
      await paint(tmp,format,index,Number(bg.value));
      if(seq!==version)return;
      art.width=tmp.width;art.height=tmp.height;art.getContext('2d').drawImage(tmp,0,0);
      $('#dimensions').textContent=art.width+' × '+art.height+' px';
      download.disabled=false;
    }catch{status.textContent=t('No se pudo cargar la imagen. Probá con otra foto.','Couldn’t load this image. Try another photo.');}
  }
  function setup(keep=false){
    const isPost=['feed','story'].includes(format);
    topic.parentElement.hidden=format==='cover';
    caption.parentElement.hidden=$('#copy-post').hidden=format==='high';
    const prior=bg.value;
    topic.replaceChildren(...(format==='high'?highlights:titles).map((p,n)=>new Option(t(...p),n)));
    topic.value=index;
    bg.replaceChildren(...images.map(([src,es,en],i)=>new Option(t(es,en),i)));
    bg.value=keep && prior!==''?prior:format==='cover'?5:format==='high'?[1,7,11,8,9,10][index]:defaults[index];
    date.parentElement.hidden=!isPost||index!==0;
    price.parentElement.hidden=!isPost||index!==2;
    all('[data-format]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.format===format)));
    refresh();
  }
  function samples(){
    $('#thumbnails').replaceChildren();
    titles.forEach((pair,n)=>{
      const btn=document.createElement('button'),cv=document.createElement('canvas'),label=document.createElement('span');
      label.textContent=t(...pair);btn.append(cv,label);$('#thumbnails').append(btn);
      btn.onclick=()=>{format='feed';index=n;setup();$('.editor').scrollIntoView();};
      document.fonts.ready.then(()=>paint(cv,'feed',n,defaults[n])).catch(()=>cv.remove());
    });
  }
  all('[data-format]').forEach(b=>b.onclick=()=>{
    const old=format;format=b.dataset.format;
    if(format==='high'||old==='high'||format==='cover') index=0;
    setup(['feed','story'].includes(old)&&['feed','story'].includes(format));
  });
  topic.onchange=()=>{index=Number(topic.value);setup();};
  date.oninput=price.oninput=bg.onchange=refresh;
  caption.oninput=()=>edits.set(key(),caption.value);
  $('#copy-post').onclick=e=>copy(caption.value,e.currentTarget);
  download.onclick=()=>{
    if(!price.parentElement.hidden && (!price.value||!price.checkValidity())){price.required=true;price.reportValidity();return;}
    try{
      art.toBlob(blob=>{
        if(!blob)return;
        const a=document.createElement('a');a.href=URL.createObjectURL(blob);
        a.download='tortuga-'+format+'-'+(index+1)+'-'+document.documentElement.lang+'.png';
        document.body.append(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      },'image/png');
    }catch{status.textContent=t('Abrí el estudio desde el sitio web para descargar.','Open the studio on the website to download.');}
  };
  // Only load the other campaign photographs when the collection is in view.
  let collectionVisible=!('IntersectionObserver' in window);
  if(!collectionVisible){
    const watch=new IntersectionObserver(entries=>{
      if(entries[0].isIntersecting){collectionVisible=true;watch.disconnect();samples();}
    },{rootMargin:'80px'});
    watch.observe($('.samples'));
  }
  document.addEventListener('ltv:language',()=>{setup(true);if(collectionVisible)samples();});
  if(location.protocol==='file:'){
    const script=document.createElement('script');
    script.src='scripts/offline-art.js';script.onload=script.onerror=()=>LTV.boot();document.head.append(script);
  }else LTV.boot();
})();
