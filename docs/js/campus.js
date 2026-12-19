'use strict';
// The log is the only source of truth for the six turns and the extra event.
// Replaying it is deterministic and never grants a second reward on refresh.
const school=(()=>{
  const supplies=['粮食','材料','教学','实践'];
  const work=[
    ['窑洞教室','上课',[-1,0,2,0],'学生们把板凳搬到洞口，借着天光读完了今天的讲义。'],
    ['藏书室','编讲义',[0,-2,1,0],'讲义装订好了。以后每次上课多得1点教学。'],
    ['实习工坊','修工具',[-1,1,0,2],'旧工具又能用了，还从边角料里挑出一份能用的材料。'],
    ['农圃','下地劳动',[3,0,0,1],'从田里回来，大伙儿把收成送进了灶房。'],
    ['识字班','帮忙教识字',[0,0,1,0],'村里捎来口信，几位学员已经能在领粮簿上写下自己的名字了。'],
    ['生产队','帮忙修农具',[0,-2,0,2],'生产队托人带话，修好的锄头已经用上了。']
  ];
  const objects=[
    ['考察手记','带着野外的记录，看看后来大学里的实践课。'],
    ['讲义','先翻一翻新专业最初的教材。'],
    ['工具','从一堂驾驶实习课看起。'],
    ['实验笔记','把课堂讲授和实习记录写在同一页。']
  ];
  function choices(s){
    if(s.turn===6)return [];
    return (s.turn===3&&s.help===null?[4,5]:[0,1,2,3]).map(id=>{
      const [site,action,raw]=work[id], effect=raw.slice();
      if(id===0&&s.bound)effect[2]++;
      const missing=effect.findIndex((n,i)=>s.stock[i]+n<0);
      const reason=id===1&&s.bound?'已编好':missing<0?'':supplies[missing]+'不足';
      return {id,site,action,effect,reason};
    });
  }
  function simulate(log){
    const s={turn:0,stock:[4,2,0,0],bound:false,help:null,valid:[],last:null};
    for(const id of log){
      const w=choices(s).find(x=>x.id===id&&!x.reason);
      if(!w)break;
      s.stock=s.stock.map((n,i)=>n+w.effect[i]);
      if(id===1)s.bound=true;
      if(id>3)s.help=id;else s.turn++;
      s.valid.push(id);s.last=id;
    }
    return s;
  }
  function eligible(s){
    const [, ,knowledge,skill]=s.stock;
    return [true,knowledge>=4,skill>=4,knowledge>=4&&skill>=4];
  }
  const notes=[
    ['1941年春','封锁之下，陕甘宁边区的军民缺粮少衣。三五九旅开赴南泥湾，战士们一边担负警卫任务，一边开荒生产。'],
    ['荒地变成田','战士们自己动手修窑洞，开垦荒地。考察团记录下来的那片水草地，渐渐有了成片的庄稼。'],
    ['1944年的收成','到1944年，三五九旅的种植面积已经达到26万多亩。读到这里，我给展板上的考察笔记添了一幅田野图。']
  ];
  function start(){
    state.schoolLog=[];state.note=-1;state.phase='school';save();render();
  }
  function summary(effect){
    return effect.map((n,i)=>n?'<span>'+supplies[i]+(n>0?'+':'')+n+'</span>':'').filter(Boolean).join(' ');
  }
  function render(){
    const s=simulate(state.schoolLog);
    const stat=supplies.map((name,i)=>`<span>${name} <b>${s.stock[i]}</b></span>`).join('');
    const request=s.turn===3&&s.help===null;
    const note=notes[state.note];
    const last=s.last===null?'试着让教学和实践都达到4点。缺粮时可以去农圃。':work[s.last][3];
    let title=request?'村里来了一封信':s.turn===6?'选一件展品带回北京':`第 ${s.turn+1} 回合`;
    let detail=request?'识字班和生产队都缺帮手。选一件事帮忙，不占用办学回合。':last;
    const options=choices(s).map(({id,site,action,effect,reason})=>`
      <button class="job" data-action="work" data-id="${id}" ${reason?'disabled':''}>
       <span>${site}</span><strong>${action}</strong><small>${reason||summary(effect)}</small>
      </button>`).join('');
    const sites=!request&&!note&&s.turn<6?`<div class="camp-sites" aria-label="校园地点">${choices(s).map(({id,site,reason})=>`<button class="site site-${id}" data-action="work" data-id="${id}" ${reason?'disabled':''} tabindex="-1">${site}</button>`).join('')}</div>`:'';
    let controls=`<div class="jobs ${request?'pair':''}">${options}</div>`;
    let face=request?1:s.last===4||s.last===5?2:3;
    if(s.turn===6&&!note){
      detail='这件展品会出现在第五段的展板上。';
      const unlocked=eligible(s);
      controls=`<div class="jobs">${objects.map(([name,hint],i)=>`<button class="job" data-action="collect" data-id="${i}" ${unlocked[i]?'':'disabled'}><strong>${name}</strong><small>${unlocked[i]?hint:['','教学须达4点','实践须达4点','两项均须达4点'][i]}</small></button>`).join('')}</div>`;
      face=0;
    }
    if(note){
      title=note[0];detail=note[1];face=state.note===2?0:3;
      controls=`<div class="history-actions"><button class="text-action" data-action="source" data-id="2">查看史料</button>${primary('nextnote',s.turn===6?'挑选展品':'回到学校','next')}</div>`;
    }
    paint('school',`${sites}<div class="stock">${stat}</div>
      <article class="camp-panel wood">
        <div class="tag">${note?'南泥湾档案':request?'办学模拟来信':'办学模拟　'+s.turn+' / 6'}</div>
        <button class="school-help" data-action="rules">规则</button>
        <div class="camp-info">${portrait(face)}<div><h2>${title}</h2><p aria-live="polite">${detail}</p></div></div>
        ${controls}
      </article>`,'campus');
  }
  function choose(id){
    const s=simulate(state.schoolLog);
    if(state.note!==-1||!choices(s).some(x=>x.id===id&&!x.reason))return;
    state.schoolLog.push(id);
    const after=simulate(state.schoolLog);
    if(id<4&&after.turn%2===0)state.note=after.turn/2-1;
    save();render();audio.cue(['classroom','paper','metal','field','paper','metal'][id]);
    if(state.note>=0)notify(work[id][1]+'完成');
  }
  function next(){state.note=-1;save();render()}
  function collect(id){
    const s=simulate(state.schoolLog);
    if(s.turn!==6||state.note!==-1||!eligible(s)[id])return;
    state.exhibit=id;state.campusResult={stock:s.stock,help:s.help};
    complete();
  }
  function rules(){
    modal('怎样安排六个回合',`<p>每回合选一个地点。按钮下方写着这次行动要花掉和能得到的物资。编一次讲义，以后每次上课就能多得1点教学。</p>
      <p>第三回合结束后，选一次义务帮忙。第六回合后，教学达到4点可选讲义，实践达到4点可选工具，两项都达标可选实验笔记。考察手记始终可选。</p>
      <p class="fine">办学数值与来信是游戏设定。南泥湾档案记录的是考察团和三五九旅的真实经历。</p>`);
  }
  return {simulate,choices,eligible,objects,render,start,choose,collect,next,rules};
})();
