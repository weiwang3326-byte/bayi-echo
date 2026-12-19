'use strict';
const letter=(()=>{
  let message='',cardUrl='',timer=0,generation=0;
  const art=new Map();
  function clear(){message='';cardUrl='';stop()}
  function stop(){clearInterval(timer);timer=0;generation++}
  function item(i){return i===2?school.objects[state.exhibit][0]:chapters[i].item}
  function montage(){
    paint('finish',`<section class="reel wood">
      <div class="reel-meter">${chapters.slice(0,8).map(()=>'<i></i>').join('')}</div>
      <h2 id="moment"></h2><p id="caption"></p>
      <button class="text-action" data-action="skip">跳过回放，去写信 ${icon('next')}</button>
    </section>`,chapters[0].scene);
    let i=0;
    function frame(){
      if(sheet.open||document.hidden)return;
      if(i===8){write();return}
      const c=chapters[i];
      scenery(c.scene);audio.stop();audio.cue(c.scene);
      $('#moment').textContent=c.year+'年';
      $('#caption').textContent=item(i)+'　'+c.sound;
      $('.reel-meter').children[i].classList.add('on');
      i++;
      scenery.prepare(chapters[i]?.scene);
    }
    frame();timer=setInterval(frame,1850);
  }
  function write(){
    audio.stop();
    paint('finish',`<section class="letter wood">
      <div class="mail-heading">${portrait(5)}<div><small>2027年8月1日</small><h2>写给建军百年的信</h2></div></div>
      <label for="choice">选一件展品印在纪念卡上</label>
      <select id="choice">${chapters.slice(0,8).map((c,i)=>`<option value="${i}" ${i===state.card?'selected':''}>${c.year}年　${item(i)}</option>`).join('')}</select>
      <label id="question" for="message"></label>
      <textarea id="message" rows="3" maxlength="80" placeholder="在这里写下想说的话，也可以留白。" aria-describedby="count"></textarea>
      <span class="word-count" id="count"></span>
      <div class="mail-actions"><button class="text-action" data-action="montage">${icon('sound')} 重听八段</button>${primary('create','生成纪念卡','mail')}</div>
    </section>`,chapters[state.card].scene);
    const area=$('#message'),select=$('#choice');
    area.value=message;
    function count(){
      message=area.value;
      $('#count').textContent=message.length+' / 80';
    }
    function swap(){
      state.card=+select.value;
      $('#question').textContent=chapters[state.card].prompt;
      if(state.card===3)$('#question').innerHTML='<picture><source type="image/avif" srcset="assets/web/levee.avif"><img class="mail-photo" src="assets/web/levee.webp" alt="战士穿着救生衣背沙袋"></picture>'+chapters[3].prompt;
      scenery(chapters[state.card].scene);save();
    }
    area.oninput=count;select.onchange=swap;
    swap();count();
  }
  // Browsers block canvas export for file: images. A local-only copy of the
  // same PNG bytes can be loaded as a data URI, without sending the letter.
  async function loadPicture(name){
    if(location.protocol!=='file:')return scenery.forCard(name);
    if(art.has(name))return art.get(name);
    const image=new Image();
    window.postcardImages??={};
    if(!window.postcardImages[name]){
      await new Promise((resolve,reject)=>{
        const tag=document.createElement('script');
        tag.src='../local-cards/'+name+'.js';
        tag.onload=()=>{tag.remove();resolve()};
        tag.onerror=()=>{tag.remove();reject(new Error('Missing local artwork'))};
        document.head.append(tag);
      });
    }
    image.src=window.postcardImages[name];
    delete window.postcardImages[name];
    await image.decode();
    art.clear();art.set(name,image);return image;
  }
  function writeLines(ctx,text,y){
    const chars=typeof Intl.Segmenter==='function'?
      [...new Intl.Segmenter('zh-CN',{granularity:'grapheme'}).segment(text)].map(s=>s.segment):Array.from(text);
    const rows=[];
    let row='';
    for(const ch of chars){
      if(row&&ctx.measureText(row+ch).width>918){rows.push(row);row=''}
      row+=ch;
    }
    if(row)rows.push(row);
    rows.forEach((r,i)=>ctx.fillText(r,120,y+i*64));
  }
  function draw(pic,i){
    const c=chapters[i],can=document.createElement('canvas');
    can.width=1200;can.height=1600;
    const ctx=can.getContext('2d');
    const cream='#fff2d3',ink='#472124',red='#a32921';
    function line(x,y,x2,y2,color,w=2){
      ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();
      ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
    }
    function text(value,x,y,size,color=ink,bold=500,align='left',font='sans-serif'){
      ctx.fillStyle=color;ctx.font=bold+' '+size+'px '+font;ctx.textAlign=align;ctx.fillText(value,x,y);
    }
    ctx.fillStyle=cream;ctx.fillRect(0,0,1200,1600);
    ctx.strokeStyle=red;ctx.lineWidth=6;ctx.strokeRect(28,28,1144,1544);
    ctx.lineWidth=2;ctx.strokeRect(40,40,1120,1520);
    text('八一回响',78,126,60,red,900);
    text('1927 — 2027',1118,125,52,red,700,'right','Georgia, serif');
    line(76,162,1124,162,red,3);
    const scale=Math.max(1048/pic.naturalWidth,570/pic.naturalHeight);
    const sw=1048/scale,sh=570/scale;
    ctx.drawImage(pic,(pic.naturalWidth-sw)/2,(pic.naturalHeight-sh)/2,sw,sh,76,204,1048,570);
    ctx.fillStyle=red;ctx.fillRect(76,774,1048,96);
    text(c.year+'年',110,836,38,cream,600);
    text(item(i),1088,836,46,cream,700,'right');
    text(c.event,110,952,43,ink,700);
    for(let n=0;n<5;n++)line(112,1073+n*64,1088,1073+n*64,'#d7b08c');
    ctx.font='40px "KaiTi","STKaiti",serif';ctx.textAlign='left';ctx.fillStyle=ink;
    writeLines(ctx,message.trim().replace(/\s+/gu,' '),1056);
    ctx.save();ctx.translate(985,1422);ctx.rotate(-.17);
    [101,91].forEach(r=>{ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.lineWidth=r>95?5:2;ctx.strokeStyle=red;ctx.stroke()});
    text('★',0,-24,51,red,700,'center');
    line(-81,-14,81,-14,red,3);line(-81,34,81,34,red,3);
    text('2027.08.01',0,22,29,red,700,'center','Georgia, serif');
    text('八 一',0,68,26,red,600,'center');
    ctx.restore();
    text('纪念中国人民解放军建军100周年',100,1446,39,red,700);
    const extra=i===2&&state.campusResult?'北理工学生手记　我选的展品是'+item(i):'北理工学生手记';
    text(extra,102,1504,31,'#84503b');
    return can.toDataURL('image/png');
  }
  async function create(){
    const id=++generation,btn=$('[data-action=create]');
    btn.disabled=true;$('#choice').disabled=true;$('#message').readOnly=true;
    try{
      const pic=await loadPicture(chapters[state.card].scene);
      if(id!==generation)return;
      cardUrl=draw(pic,state.card);
      paint('finish',`<section class="result">
        <img id="print" alt="生成的建军百年纪念卡">
        <aside class="wood"><h2>你的纪念卡</h2><p>手机上也可以长按图片保存。</p>
        ${primary('download','保存图片','mail')}
        <button class="text-action" data-action="edit">返回修改</button>
        <button class="text-action" data-action="home">回到首页</button></aside>
      </section>`,chapters[state.card].scene);
      $('#print').src=cardUrl;audio.cue('finish');
    }catch{
      if(id!==generation)return;
      btn.disabled=false;$('#choice').disabled=false;$('#message').readOnly=false;
      notify('配图没有载入，请保留完整目录再重试');
    }
  }
  function download(){
    const a=document.createElement('a');a.href=cardUrl;
    a.download='八一回响-'+chapters[state.card].year+'-'+item(state.card)+'.png';
    document.body.appendChild(a);a.click();a.remove();
  }
  return {write,create,download,montage,stop,clear};
})();
