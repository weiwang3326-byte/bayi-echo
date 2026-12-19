'use strict';
const $=selector=>document.querySelector(selector);
const icon=pixels.icon;
const game=$('#game'),stage=$('#stage'),sheet=$('#sheet');
const originalKey='bayi-echo:v1';
const key=location.protocol==='file:'?'bayi-echo:local:v2':originalKey;
const query=new URLSearchParams(location.search);
const preview=query.get('preview');
const review=location.protocol==='file:'&&preview!==null&&/^[0-9]$/.test(preview);
const playable=chapters.length-1;
const chapterState=()=>({page:0,parts:[],current:-1,phase:'new',freq:1936,schoolLog:[],note:-1});
const blank=()=>({...chapterState(),done:[],paused:{},exhibit:0,campusResult:null,card:0});
let state={...blank(),sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches};
let noticeTimer,view,returnFocus,noSave=false;
function rangeStart(i){return i<2?1920:Math.floor((chapters[i].year-8)/5)*5}
function validChapter(v){
  if(!v||!Number.isInteger(v.page)||v.page<0||v.page>=playable)return false;
  const list=chapters[v.page].pieces;
  return ['new','tune','story','school','recap','finish'].includes(v.phase)&&
    Array.isArray(v.parts)&&new Set(v.parts).size===v.parts.length&&
    v.parts.every(n=>Number.isInteger(n)&&list[n])&&
    (v.current===-1||v.parts.includes(v.current))&&Number.isInteger(v.freq)&&
    v.freq>=rangeStart(v.page)&&v.freq<=rangeStart(v.page)+20&&
    (v.phase!=='school'||(v.page===2&&Array.isArray(v.schoolLog)&&v.schoolLog.length<=7&&Number.isInteger(v.note)&&v.note>=-1&&v.note<=2&&school.simulate(v.schoolLog).valid.length===v.schoolLog.length));
}
function loadGame(){
  if(review)return;
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    // Start a fresh local playthrough while keeping preferences from the trial.
    if(!saved&&key!==originalKey){
      const trial=JSON.parse(localStorage.getItem(originalKey));
      for(const option of ['sound','motion']){
        if(typeof trial?.[option]==='boolean')state[option]=trial[option];
      }
      return;
    }
    if(!validChapter(saved)||!Array.isArray(saved.done)||!saved.done.every((n,i)=>n===i&&i<playable))return;
    if(saved.page>saved.done.length||saved.phase==='recap'&&!saved.done.includes(saved.page))return;
    for(const k of Object.keys(state)){
      if(Object.hasOwn(saved,k))state[k]=saved[k];
    }
    if(!Number.isInteger(state.exhibit)||!school.objects[state.exhibit])state.exhibit=0;
    if(!Number.isInteger(state.card)||!records[state.card])state.card=0;
    if(!state.paused||typeof state.paused!=='object')state.paused={};
    if(!Array.isArray(state.campusResult?.stock)||state.campusResult.stock.length!==4||
      !state.campusResult.stock.every(n=>Number.isSafeInteger(n)&&n>=0))state.campusResult=null;
    // A save from the old two-chapter build resumes before the field survey.
    if(state.phase==='finish'&&state.done.length<playable)state.phase='recap';
  }catch{noSave=true}
}
loadGame();
function remember(){
  if(!['tune','story','school','recap'].includes(state.phase))return;
  const progress={};
  for(const k of Object.keys(chapterState()))progress[k]=state[k];
  state.paused[state.page]=progress;
}
function portrait(n){
  scenery.guide();
  const moods=['微笑着抱紧笔记本','托着下巴思考','有了新发现','低头记笔记','垂眼沉思','捧着信微笑'];
  return `<div class="portrait" role="img" aria-label="手记作者${moods[n]}" style="--face-x:${(n%3)*50}%;--face-y:${n>2?100:0}%"></div>`;
}
function notify(message){
  $('#notice').textContent=message;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>$('#notice').textContent='',2500);
}
function save(){
  if(review)return;
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{if(!noSave)notify('浏览器无法保存进度，关闭页面后会丢失');noSave=true}
}
function preferences(){
  game.classList.toggle('still',!state.motion);
  audio.set(state.sound);
  $('#sound').innerHTML=icon(state.sound?'sound':'mute');
  $('#sound').setAttribute('aria-label',state.sound?'关闭声音':'开启声音');
}
function tool(action,label,glyph=action){
  return '<button class="tool" data-action="'+action+'" aria-label="'+label+'">'+icon(glyph)+'</button>';
}
function paint(scene,html,bg='radio'){
  letter.stop();
  view=scene;
  game.dataset.scene=scene;
  scenery(bg);
  $('#brand').innerHTML=scene==='home'?pixels.radio()+'<span>北理工学生手记</span>':
    tool('home','返回首页','back')+'<span>'+ (scene==='finish'?'百年纪念册':chapters[state.page].name)+'</span>';
  stage.innerHTML=html;
  stage.focus({preventScroll:true});
}
function primary(action,word,sign='play'){
  return `<button class="primary" data-action="${action}"><span>${icon(sign)}${word}</span></button>`;
}
function home(){
  audio.stop();
  const next=state.phase==='new'?'打开电台':state.phase==='finish'?'查看百年回信':'继续收听';
  const line=chapters.map((c,i)=>{
    const focus=i===state.page&&state.phase!=='finish';
    return `<button class="year ${focus?'chosen':''} ${state.done.includes(i)?'heard':''}" data-action="year" data-id="${i}" aria-label="${c.year} ${c.name}">
        <span class="mark">${i===8?icon('mail'):focus?'<img src="assets/star.svg" alt="">':'<i></i>'}</span>
        <span>${c.year}</span><b>${c.name}</b></button>`;
  }).join('');
  paint('home',`
    <button class="radio-hit" data-action="start" tabindex="-1" aria-label="打开桌上的电台"></button>
    <div class="steam" aria-hidden="true"><i></i><i></i></div>
    <div class="hero">
      <div class="crest" aria-label="1927 至 2027">${pixels.crest()}</div>
      <h1 aria-label="八一回响">${pixels.title()}</h1>
      <div class="ribbon"><div>纪念中国人民解放军建军100周年</div></div>
      ${primary('start',next)}
    </div>
    <nav class="timeline" aria-label="百年军史时间轴">${line}</nav>`);
}
function begin(i,resumePaused=false){
  if(i>state.done.length)return;
  audio.stop();
  if(i===8)return finish(true);
  remember();
  const p=state.paused[i];
  if(resumePaused&&validChapter(p)&&p.page===i&&['story','school','tune'].includes(p.phase)){
    for(const k of Object.keys(chapterState()))state[k]=p[k];
    save();return resume();
  }
  const start=rangeStart(i);
  const freq=i===0?1936:i===1?1927:start+2;
  Object.assign(state,chapterState(),{page:i,phase:'tune',freq});
  save();tune();
}
function resume(){
  if(state.phase==='new')return begin(0);
  if(state.phase==='tune')return tune();
  if(state.phase==='finish')return finish();
  if(state.phase==='school')return school.render();
  story();
}
function tune(){
  const c=chapters[state.page], start=rangeStart(state.page);
  paint('tune',`
    <article class="tuner wood">
      <div class="station"><span>${icon('signal')} ${c.place}</span><small>第${'一二三四五六七八'[state.page]}段</small></div>
      <h2>调到 <em>${c.year}</em> 年</h2>
      <div class="dial">
        <div class="ticks">${Array.from({length:21},(_,n)=>'<i class="'+(n+start===c.year?'target':'')+'">'+(n%5?'':'<b>'+(start+n)+'</b>')+'</i>').join('')}</div>
        <i class="needle"></i>
        <input type="range" min="${start}" max="${start+20}" step="1" value="${state.freq}" aria-label="调整年份" id="band">
      </div>
      <div class="knobs">
        <button class="step" data-action="minus" aria-label="向前一年">−</button>
        <div class="knob" role="presentation"><i></i></div>
        <button class="step" data-action="plus" aria-label="向后一年">+</button>
        <div class="reading"><strong></strong><span id="signal"></span></div>
      </div>
      <p class="prompt"></p>
      <div class="tune-action">${primary('align','自动调准','signal')}${primary('receive','开始收听')}</div>
    </article>`);
  const band=$('#band'), knob=$('.knob');
  band.oninput=()=>setFreq(+band.value);
  knob.onpointerdown=event=>{
    event.preventDefault();
    knob.setPointerCapture(event.pointerId);
    const init=state.freq,x=event.clientX,y=event.clientY;
    knob.onpointermove=e=>setFreq(init+Math.round((e.clientX-x+y-e.clientY)/9));
    knob.onlostpointercapture=()=>knob.onpointermove=null;
  };
  setFreq(state.freq,false);
  scenery.prepare(c.scene);
}
function setFreq(freq,play=true){
  const year=chapters[state.page].year,start=rangeStart(state.page);
  freq=Math.max(start,Math.min(start+20,freq));
  const gap=year-freq;
  const change=state.freq!==freq;
  state.freq=freq;
  $('#band').value=freq;
  $('#band').setAttribute('aria-valuetext',freq+' 年');
  $('.tuner').style.setProperty('--pointer',(freq-start)*5+'%');
  $('.knob i').style.transform='rotate('+((freq-start-10)*14)+'deg)';
  $('.reading strong').textContent=freq;
  $('#signal').textContent=gap?(gap>0?'往右调 →':'← 往左调'):'已调准';
  $('.prompt').textContent=gap?'拖动指针或转动旋钮':'准备收听《'+chapters[state.page].name+'》';
  $('.tuner').classList.toggle('locked',!gap);
  $('[data-action=minus]').disabled=freq===start;
  $('[data-action=plus]').disabled=freq===start+20;
  if(play&&change){audio.cue(gap?'tune':'lock');save()}
}
function chapterStart(){
  if(state.freq!==chapters[state.page].year)return;
  state.phase='story';save();story();audio.cue(chapters[state.page].scene);
}
function objects(c,recap){
  if(recap)return '';
  const type=c.scene;
  if(type==='levee')return '';
  const list=c.pieces.map((p,i)=>{
    const visited=state.parts.includes(i);
    const cls=(visited?' visited':'')+(state.current===i?' active':'');
    const attrs=`data-action="piece" data-id="${i}" aria-pressed="${state.current===i}"`;
    if(type==='dawn')return `<button class="calendar${cls}" ${attrs} aria-label="翻开 ${p.year} 年日历">
      <span class="binding">${p.year} 年</span><strong>${p.month} 月 ${p.day} 日</strong>
      <span class="turn">${visited?p.label:'翻开日历 '+icon('next')}</span></button>`;
    const isPin=type==='room'||type==='cart';
    const mark=visited?icon('check'):isPin?'<i>+</i>':'';
    return `<button class="${isPin?'pin pin-'+i:'tab'}${cls}" ${attrs}>${mark}${p.label}</button>`;
  }).join('');
  if(['room','dawn','cart'].includes(type))return `<div class="artifacts ${type}">${list}</div>`;
  if(type==='field')return `<div class="locator survey" aria-label="考察图">
    <svg viewBox="0 0 300 70" aria-hidden="true">
      <path d="M2 22 Q50 -8 112 22 T231 21 T321 19 M-1 29 Q48 -2 110 28 T230 27 T321 24 M3 32 Q49 4 109 34 T233 34 T320 30" stroke="#b28849" stroke-width="1" fill="none"/>
      <path d="M0 65 Q54 37 64 48 T125 46 T192 50 T295 40" fill="none" stroke="#619698" stroke-width="7"/>
      <path d="M48 43 Q87 -12 150 30 T252 26" stroke="#953623" stroke-width="2" fill="none" stroke-dasharray="4,4"/>
    </svg><div>${list}</div></div>`;
  if(type==='sea')return `<div class="locator route">
    <div class="wake" style="--dist:${Math.max(0,state.current)*50}%"><i></i>
      <svg viewBox="0 0 60 35" aria-hidden="true"><path fill="#ffe6a8" d="M2 19h52l-9 11H12z M14 10h26v7H14z M24 5h10v4H24z M27 0h3v5h-3z"/></svg>
    </div><div>${list}</div></div>`;
  return `<div class="locator tabs">${list}</div>`;
}
function orderForChapter(){
  if(state.page===4&&state.exhibit===2)return [1,0];
  return chapters[state.page].pieces.map((p,i)=>i);
}
function unread(){return orderForChapter().find(i=>!state.parts.includes(i))}
function nextCaption(c,recap){
  const i=unread();
  if(recap)return state.page===playable-1?'写一封回信':'收听下一段';
  if(i===undefined)return state.page===2?'回学校办学':'放入纪念册';
  const label=c.pieces[i].label;
  switch(state.page){
    case 0:return state.current<0?'翻开第一张':'翻开另一张';
    case 1:return '检查'+label;
    case 2:return '记录'+label;
    case 3:return '看看'+label;
    case 6:return ['从三亚启航','驶入印度洋','到达亚丁湾'][i];
    case 7:return ['看阅兵现场','去实验室'][i];
    default:return label;
  }
}
function story(){
  const c=chapters[state.page],recap=state.phase==='recap',piece=c.pieces[state.current];
  const face=recap?c.faces[c.faces.length-1]:c.faces[state.current+1];
  let heading=recap?c.name:piece?piece.title:c.question;
  let text=recap?c.conclusion:piece?piece.text:c.intro;
  if(state.page===4&&!piece&&!recap){
    heading='展板上的'+school.objects[state.exhibit][0];
    text=['我把延安的考察手记放到一张实习照旁边。','从延安的讲义往后翻，是北京工业学院老师们编写的新教材。','延安工坊的工具旁，我放了一张驾驶实习的老照片。','我把实验笔记摊开，左页贴讲义，右页贴实习照。'][state.exhibit]+'1952年，北京工业学院开设了坦克制造和坦克发动机两个专业。';
  }
  if(state.page===2&&recap)heading='我选了'+school.objects[state.exhibit][0];
  paint('story',`
    ${objects(c,recap)}
    ${state.page===2&&recap?'<div class="comparison"><div><b>1940年</b>自然科学院考察</div><div><b>1941年起</b>三五九旅开荒</div></div>':''}
    <article class="narration wood">
      ${portrait(face)}
      <div class="tag">${recap?icon('check'):pixels.radio()}${recap?'已放入纪念册':'筹展手记'}</div>
      <div class="narrative" aria-live="polite"><h2>${heading}</h2><p>${text}</p></div>
      <div class="story-foot">
        <button class="text-action" data-action="replay">${icon('sound')} 重听${c.sound}</button>
        <button class="text-action" data-action="source" data-id="${state.page}">${icon('archive')} 史料</button>
        ${primary('advance',nextCaption(c,recap),'next')}
      </div>
    </article>`,recap&&state.page===2?'campus':piece?.scene||c.scene);
  if(recap)scenery.prepare(chapters[state.page+1]?.scene);
  else if(state.page===2)scenery.prepare('campus');
  else if(state.page===7)scenery.prepare('lab');
  if(state.page===5&&recap){audio.stop();audio.cue('cart')}
}
function inspect(i){
  if(state.phase!=='story'||!chapters[state.page].pieces[i])return;
  state.current=i;
  if(!state.parts.includes(i))state.parts.push(i);
  save();story();
  audio.cue(state.page===1?(i?'tune':'room'):state.page===3?'cart':state.page===6?'sea':'paper');
}
function complete(){
  state.phase='recap';
  if(!state.done.includes(state.page))state.done.push(state.page);
  save();story();
  if(state.page!==5)audio.cue('finish');
}
function advance(){
  if(state.phase==='recap'){
    if(state.page+1<playable)begin(state.page+1,true);
    else finish(true);
    return;
  }
  const i=unread();
  if(i!==undefined)return inspect(i);
  if(state.page===2)return school.start();
  complete();
}
function finish(replay=false){
  remember();state.phase='finish';save();
  if(replay)letter.montage();else letter.write();
}
function modal(title,content,back=false){
  const wasOpen=sheet.open;
  if(!wasOpen)returnFocus=document.activeElement;
  sheet.innerHTML=`<div class="sheet-title">${back?tool('archive','返回纪念册','back'):pixels.radio()}<h2 id="sheet-title">${title}</h2>${tool('close','关闭','close')}</div><div class="sheet-body">${content}</div>`;
  if(!wasOpen)sheet.showModal();
  else sheet.querySelector('button').focus();
}
function archive(){
  const item=state.done.includes(2)?school.objects[state.exhibit][0]:'';
  modal('百年纪念册',`<p class="lead">已收录 ${state.done.length} / 8</p>
    <div class="collection">${chapters.map((c,i)=>{
      const playing=i===state.page&&state.phase!=='new'&&state.phase!=='finish';
      const status=state.done.includes(i)?'已收录':i>state.done.length?'待解锁':i===8?'可回信':playing?'收听中':'可收听';
      return `<button data-action="year" data-id="${i}"><strong>${c.year}</strong><span>${c.name}</span><small>${status}</small>${icon(i===8?'mail':'next')}</button>`;
    }).join('')}</div>
    ${item?`<p class="fine">你为第五段选了${item}。${state.campusResult?'办学记录中，教学'+state.campusResult.stock[2]+'点，实践'+state.campusResult.stock[3]+'点。':''}</p>`:''}
    <button class="clear" data-action="map">校史附页《从延安到北京》</button>`);
}
function schoolMap(){
  modal('从延安到北京',`<p>中关村校区有块纪念石，背面刻着学校的迁址路线。我照着它，在展览手记上标出几个地方。</p>
    <div class="itinerary"><b>1940年　延安</b><p>自然科学院在这里办学。</p>
    <b>1945年以后　张家口、平山、井陉</b><p>离开延安后，师生辗转华北，在迁移中继续办学。</p>
    <b>1949年　北京</b><p>华北大学工学院迁入北京。1952年，学校更名为北京工业学院。1988年，学校定名为北京理工大学。</p></div>
    <div class="sources"><a href="https://www.bit.edu.cn/xww/xwtt/a48617.htm" target="_blank" rel="noopener noreferrer">北京理工大学迁址路线图石刻 ↗</a>
    <a href="https://www.bit.edu.cn/gbxxgk/xxzc_sjb/a139418.htm" target="_blank" rel="noopener noreferrer">北京理工大学章程序言 ↗</a>
    <a href="https://www.bit.edu.cn/xww/zhxw/dxwh/a186257.htm" target="_blank" rel="noopener noreferrer">校友赵晓晨的回忆 ↗</a></div>`,true);
}
function year(i){
  const c=chapters[i], unlocked=i<=state.done.length;
  const playing=(i===state.page&&['story','tune','school'].includes(state.phase))||
    (i!==state.page&&['story','tune','school'].includes(state.paused[i]?.phase));
  const link=src=>`<a href="${src[1]}" target="_blank" rel="noopener noreferrer">${src[0]} ↗</a>`;
  const title=i===8?'打开回信':playing?'继续收听':state.done.includes(i)?'重新收听':'开始收听';
  modal(c.name,`<p class="lead">${c.year}年</p><p>${c.summary}</p>
    ${c.source?'<div class="sources">史料出处'+[c.source,c.extra,c.more].filter(Boolean).map(link).join('')+'</div>':''}
    ${unlocked?`<button data-action="listen" data-id="${i}" class="primary"><span>${icon(i===8?'mail':'play')}${title}</span></button>`:
    `<p class="fine">先听完《${chapters[state.done.length].name}》，再来翻这一页。</p>`}`,true);
}
function settings(){
  modal('电台设置',`
    <div class="choice"><label>声音效果<input type="checkbox" data-opt="sound" ${state.sound?'checked':''}></label>
      <label>界面动效<input type="checkbox" data-opt="motion" ${state.motion?'checked':''}></label></div>
    <h3>怎么听？</h3>
    <p>拖动指针、转动旋钮，或按左右方向键调到指定年份。也可以点“自动调准”。点“开始收听”后，翻开日历或点选物件。完成八段后可以写信、保存纪念卡。声音包括各段的环境音，手记以文字呈现。</p>
    <p class="fine">${review?'分段审核期间不读取或写入存档。':noSave?'浏览器无法保存进度，关闭页面后要从头开始。':'进度会自动保存在这个浏览器里。'}筹展故事为虚构，画面和音效为场景重现。军史资料见纪念册。</p>
    <button class="clear" data-action="reset">清除进度</button>`);
}
function closeModal(){
  if(sheet.open){sheet.close();returnFocus?.focus?.()}
}
function act(action,id){
  switch(action){
    case 'home':home();break;
    case 'start':resume();break;
    case 'listen':{
      closeModal();
      if(id===state.page&&['story','tune','school'].includes(state.phase))resume();else begin(id,true);
      break;
    }
    case 'align':setFreq(chapters[state.page].year);$('[data-action=receive]').focus({preventScroll:true});break;
    case 'plus':setFreq(state.freq+1);break;
    case 'minus':setFreq(state.freq-1);break;
    case 'receive':chapterStart();break;
    case 'piece':inspect(id);break;
    case 'advance':advance();break;
    case 'replay':if(!state.sound)notify('声音已关闭，可在右上角开启');else{audio.stop();audio.cue(chapters[state.page].scene)} break;
    case 'sound':state.sound=!state.sound;preferences();save();audio.init();audio.cue('click');notify(state.sound?'声音已开启':'声音已关闭');break;
    case 'archive':archive();break;
    case 'map':schoolMap();break;
    case 'work':school.choose(id);break;
    case 'rules':school.rules();break;
    case 'nextnote':school.next();break;
    case 'collect':school.collect(id);break;
    case 'skip':letter.write();break;
    case 'montage':letter.montage();break;
    case 'create':letter.create();break;
    case 'download':letter.download();break;
    case 'edit':letter.write();break;
    case 'year':case 'source':year(id);break;
    case 'settings':settings();break;
    case 'close':closeModal();break;
    case 'reset':modal('清除进度？',`<p>收听进度和纪念册记录都会清空，声音和动效设置会保留。</p><div class="reset-actions"><button class="clear" data-action="settings">取消</button><button class="clear" data-action="clear">确认清除</button></div>`);break;
    case 'clear':closeModal();letter.clear();Object.assign(state,blank());save();home();notify('收听进度已重置');break;
  }
}
document.addEventListener('pointerdown',audio.init);
document.addEventListener('keydown',e=>{
  audio.init();
  if(sheet.open)return;
  if(e.key==='Escape'&&view!=='home'&&!e.target.matches('select,textarea'))home();
  if(view==='tune'&&e.target.id!=='band'&&['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();setFreq(state.freq+(e.key==='ArrowRight'?1:-1));
  }
});
document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-action]');
  if(!btn)return;
  const {action,id}=btn.dataset;
  if(action!=='sound')audio.cue('click');
  act(action,Number(id));
});
sheet.addEventListener('click',e=>{
  const r=sheet.getBoundingClientRect();
  if(e.target===sheet&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeModal();
});
sheet.addEventListener('change',e=>{
  if(!e.target.dataset.opt)return;
  state[e.target.dataset.opt]=e.target.checked;preferences();save();audio.init();audio.cue('click');
});
for(const btn of document.querySelectorAll('header nav button'))btn.innerHTML=icon(btn.dataset.action);
preferences();
if(review&&preview!=='0'){
  const idx=Number(preview)-1;
  state.done=Array.from({length:idx},(_,i)=>i);
  if(idx===8)finish();
  else{
    begin(idx);
    if(query.has('read')){
      setFreq(chapters[idx].year,false);chapterStart();
      if(idx===2&&query.has('school')){
        state.parts=[0,1,2];state.current=2;school.start();
      }
    }
  }
}else home();
if(noSave)notify('当前无法使用本地存档');
