// UI 图标的每个坐标对应一个格点，使用同一组主色。
const pixels = (() => {
  const svg = (w,h,body) => '<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
  const path = (d,fill='currentColor') => '<path fill="'+fill+'" fill-rule="evenodd" d="'+d+'"/>';
  const icons = {
    sound:'M1 6H4V5H6V3H8V1H10V17H8V15H6V13H4V12H1ZM12 6h2v6h-2ZM14 3h2v2h-2ZM16 5h2v8h-2ZM14 13h2v2h-2Z',
    mute:'M1 6H4V5H6V3H8V1H10V17H8V15H6V13H4V12H1ZM12 6h2v2h-2ZM16 6h2v2h-2ZM14 8h2v2h-2ZM16 10h2v2h-2ZM12 10h2v2h-2Z',
    settings:'M7 0H11V2H13V3H14V2H16V3H17V5H16V7H18V11H16V13H17V15H16V16H14V15H13V16H11V18H7V16H5V15H4V16H2V15H1V13H2V11H0V7H2V5H1V3H2V2H4V3H5V2H7ZM7 5H11V6H12V7H13V11H12V12H11V13H7V12H6V11H5V7H6V6H7Z',
    archive:'M0 3H2V2H7V3H8V4H10V3H11V2H16V3H18V16H11V17H7V16H0ZM2 4V14H7V15H8V6H7V5H6V4ZM16 4H12V5H11V6H10V15H11V14H16Z',
    back:'M1 8H3V6H5V4H7V2H9V7H17V11H9V16H7V14H5V12H3V10H1Z',
    close:'M2 2h3v2h2v2h2v1h1V6h1V4h2V2h3v3h-2v2h-2v4h2v2h2v3h-3v-2h-2v-2H7v2H5v2H2v-3h2v-2h2V7H4V5H2Z',
    play:'M3 1H6V3H9V5H12V7H15V8H17V10H15V11H12V13H9V15H6V17H3Z',
    check:'M1 8H4V10H6V12H8V10H10V8H12V6H14V4H17V7H15V9H13V11H11V13H9V15H5V13H3V11H1Z',
    mail:'M0 2H18V16H0ZM2 4V5H4V7H6V8H8V10H10V8H12V7H14V5H16V4ZM2 8V14H16V8H14V9H12V11H10V12H8V11H6V9H4V8Z',
    next:'M4 2H8V4H10V6H12V8H14V10H12V12H10V14H8V16H4V13H6V11H8V7H6V5H4Z',
    signal:'M1 12H4V17H1ZM6 9H9V17H6ZM11 5H14V17H11ZM16 1H18V17H16Z'
  };
  function icon(type) {return svg(18,18,path(icons[type]))}
  function radio() {
    return svg(26,22,
      path('M2 7H5V5H7V4H9V3H11V2H13V1H15V0H18V2H16V3H14V4H12V5H10V6H8V7H24V8H26V21H24V22H2V21H0V8H2Z','#36192a')+
      path('M2 9H24V20H2Z','#ed8042')+path('M2 9H24V11H2Z M3 11H5V18H3Z','#ffcd68')+
      path('M4 12H13V13H4ZM4 14H13V15H4ZM4 16H13V17H4ZM15 11H23V15H15ZM16 16H18V19H16ZM20 16H22V19H20Z','#512130')+
      path('M16 12H22V14H16Z M16 16H18V18H16Z M20 16H22V18H20Z','#fff197')+
      path('M19 11H20V14H19Z','#cf2821'));
  }
  // Hand-drawn display lettering, with a narrow dark keyline and a warm bevel.
  function title() {
    const glyphs=[
      'M11 96 Q33 76 35 27 L58 28 Q55 85 22 112 L5 101 Z M64 11 L86 9 Q89 68 116 96 L99 111 Q69 79 64 11Z',
      'M130 49 H231 V71 H130Z',
      'M253 12 H354 V110 H335 V103 H272 V110 H253Z M272 29 V86 H335 V29 Z M281 37 H326 V78 H281 Z M296 51 V64 H311 V51Z',
      'M374 24 H411 V95 H388 V102 H374Z M388 40 V79 H397 V40 Z M419 21 H437 L443 5 L461 7 L455 21 H482 V99 Q482 111 470 111 H455 L451 95 H463 Q466 95 466 92 V36 H434 V111 H419Z M439 45 H461 V86 H439 Z M446 56 V75 H454 V56Z'
    ].join(' ');
    return `<svg viewBox="-4 0 496 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="gold" x2="0" y2="1">
          <stop stop-color="#fffde5"/><stop offset=".52" stop-color="#ffe8a3"/><stop offset="1" stop-color="#ffbb57"/>
        </linearGradient>
        <path id="letters" fill-rule="evenodd" d="${glyphs}"/>
      </defs>
      <g stroke-linejoin="round">
        <use href="#letters" y="8" stroke="#4d1b20" stroke-width="8" fill="#4d1b20"/>
        <use href="#letters" y="4" stroke="#80231a" stroke-width="7" fill="#a12b1e"/>
        <use href="#letters" stroke="#5b1c19" stroke-width="7" fill="#e48832"/>
        <use href="#letters" y="-2" fill="url(#gold)" stroke="#fff6c3" stroke-width="1.3"/>
      </g>
    </svg>`;
  }

  function wing() {
    return svg(44,10,path('M0 0H42V3H38V6H33V9H12V7H7V5H3V3H0Z','#75232a')+
      path('M0 0H42V2H2V1H0ZM6 3H38V5H8V4H6ZM12 6H33V8H14V7H12Z','#ffd167')+
      path('M0 0H42V1H0ZM6 3H38V4H6ZM12 6H33V7H12Z','#fff6b0'));
  }
  function crest() {
    const glyph={1:'010110010010010010111',9:'111101101111001001111',2:'111001001111100100111',7:'111001001010010100100',0:'111101101101101101111'};
    function year(num){
      let d='';
      for(let i=0;i<4;i++) [...glyph[num[i]]].forEach((v,n)=>{if(+v)d+='M'+(i*5+n%3)+' '+Math.floor(n/3)+'h1v1h-1Z'});
      return svg(18,7,path(d,'#fff8be'));
    }
    return wing()+year('1927')+'<img alt="" src="assets/star.svg">'+year('2027')+wing();
  }
  return {title,icon,crest,radio};
})();

// Keep the illustrations at display resolution. Source-space positions keep
// controls aligned when the image or its crop changes with the viewport.
const scenery = (() => {
  const canvas=document.querySelector('#art'), ctx=canvas.getContext('2d');
  const cache=new Map();
  let scene='radio', pending,guide;
  const rows=['dawn','room','field','campus','cart','classroom','levee','sea','parade','lab','room-tall'];
  const strip=new Image();
  strip.fetchPriority='low';
  strip.onload=()=>{if(!cache.get(variant(scene))?.ready)render()};
  function prepareStrip(){
    if(!strip.src&&!navigator.connection?.saveData)strip.src='assets/web/scenes.webp';
  }
  function variant(name){
    if(innerWidth/innerHeight<=.92){
      if(name==='radio')return 'mobile';
      if(name==='room')return 'room-tall';
    }
    return name;
  }
  // Keep the same decoded image for the stage and the postcard. A detached
  // picture lets the browser choose a supported format before downloading.
  function photo(src,priority='high'){
    if(cache.has(src)){
      const entry=cache.get(src);
      cache.delete(src);cache.set(src,entry);
      if(priority==='high')entry.image.fetchPriority='high';
      return entry;
    }
    const image=new Image();
    const entry={image,ready:false};
    cache.set(src,entry);
    if(cache.size>4)cache.delete(cache.keys().next().value);
    image.fetchPriority=priority;
    image.decoding='async';
    const picture=document.createElement('picture');
    const avif=document.createElement('source');
    avif.type='image/avif';
    avif.srcset='assets/web/'+src+'.avif';
    picture.append(avif,image);
    entry.loaded=new Promise(resolve=>{
      image.onload=async()=>{
        try{await image.decode()}catch{/* Some browsers already decoded on load. */}
        entry.ready=true;
        resolve(image);
        if(cache.get(src)===entry&&src===variant(scene))render();
      };
      image.onerror=()=>{
        if(image.currentSrc.endsWith('.avif')){
          avif.remove();
        }else if(!image.src.endsWith('.png')){
          picture.replaceChildren();
          image.src='assets/'+src+'.png';
        }else{
          if(cache.get(src)===entry)cache.delete(src);
          resolve(null);
        }
      };
      image.src='assets/web/'+src+'.webp';
    });
    return entry;
  }
  function render(next) {
    if(next)scene=next;
    const ww=innerWidth, hh=innerHeight, aspect=ww/hh;
    const src=variant(scene);
    const entry=photo(src);
    const preview=!entry.ready;
    if(entry.ready||scene!=='radio')prepareStrip();
    const row=rows.indexOf(src);
    if(preview&&(row<0||!strip.complete||!strip.naturalWidth)){
      if(canvas.dataset.art!==src){
        ctx.clearRect(0,0,canvas.width,canvas.height);
        canvas.classList.remove('painted');
      }
      return;
    }
    const image=preview?strip:entry.image;
    const offset=preview?row*90:0;
    const iw=image.naturalWidth,ih=preview&&src!=='room-tall'?90:image.naturalHeight-offset;
    const limits={mobile:[0.46,0.62],radio:[1.43,1.91],room:[1.18,2.05],'room-tall':[0.474,0.6],dawn:[0.54,2.18]};
    const [lo,hi]=limits[src]||[0.72,2.06];
    // In portrait views the lower fifth is under the notebook. Crop the
    // action to the space above it, preserving proportions on narrow phones.
    const illustrated=!limits[src];
    const framed=illustrated&&aspect<.78;
    const visible=framed?.78:1;
    const crop=illustrated?aspect/visible:Math.max(lo,Math.min(hi,aspect));
    const sw=Math.min(iw,ih*crop),sh=Math.min(ih,iw/crop);
    const focus={room:.88,radio:.85,mobile:.65,dawn:.65,sea:.381,cart:.416,lab:.38,levee:.54,field:.49};
    const sx=(iw-sw)*(focus[src]??.5);
    const sy=offset+(ih-sh)*(src==='room-tall'?0.70:0.57);
    const density=preview?1:Math.min(devicePixelRatio||1,Math.max(sw/ww,sh/hh));
    const w=Math.round(ww*density),h=Math.round(hh*density);
    canvas.width=w;canvas.height=h;
    if(scene==='radio'){
      // Anchor the separate steam sprite and interactive area to the desk.
      const [mx,my,rx,ry,rw,rh]=src==='mobile'
        ?[.171,.741,.27,.593,.64,.17]:[.522,.731,.58,.479,.35,.26];
      const style=document.querySelector('#game').style;
      style.setProperty('--mug-x',100*(mx*iw-sx)/sw+'%');
      style.setProperty('--mug-y',100*(my*ih-sy)/sh+'%');
      style.setProperty('--px',Math.max(1.4,Math.max(ww,hh)/540)+'px');
      for(const [name,value] of Object.entries({x:(rx*iw-sx)/sw,y:(ry*ih-sy)/sh,w:rw*iw/sw,h:rh*ih/sh}))
        style.setProperty('--radio-'+name,100*value+'%');
    }
    if(src==='room'){
      for(const [i,x] of [0.785,0.527].entries()){
        document.querySelector('#game').style.setProperty('--pin-'+i,(100*(iw*x-sx)/sw)+'%');
      }
    }
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='high';
    const dy=framed?Math.round(h*({sea:.093,classroom:.105,field:.043,lab:.025}[src]||0)):0;
    if(framed){
      const boundary=dy+Math.ceil(h*visible);
      ctx.save();
      ctx.translate(0,boundary);
      ctx.scale(1,-1);
      ctx.drawImage(image,sx,sy,sw,sh,0,0,w,Math.ceil(h*visible));
      ctx.restore();
      const fade=ctx.createLinearGradient(0,boundary,0,h);
      fade.addColorStop(0,'#26142626');fade.addColorStop(1,'#261426');
      ctx.fillStyle=fade;ctx.fillRect(0,boundary,w,h-boundary);
    }
    const top=dy?Math.round(h*.092):0,full=Math.ceil(h*visible),skyHeight=sh*top/full;
    if(dy)ctx.drawImage(image,sx,sy,sw,skyHeight,0,0,w,dy+top);
    ctx.drawImage(image,sx,sy+skyHeight,sw,sh-skyHeight,0,dy+top,w,full-top);
    canvas.dataset.art=src;
    canvas.dataset.quality=preview?'preview':'full';
    canvas.classList.add('painted');
  }
  render.guide=()=>{
    if(!guide){
      guide=new Image();
      guide.fetchPriority='low';
      guide.onerror=()=>{
        const fallback=new URL('assets/guide.png',document.baseURI);
        document.documentElement.style.setProperty('--guide','url("'+fallback.href+'")');
      };
      guide.src='assets/web/guide.webp';
    }
  };
  render.prepare=name=>{
    if(!name||navigator.connection?.saveData||document.hidden)return;
    prepareStrip();
    photo(variant(name),'low');
    render.guide();
  };
  render.forCard=name=>photo(name).loaded;
  addEventListener('resize',()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>render())});
  return render;
})();
