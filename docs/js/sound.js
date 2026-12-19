// Locally synthesized cues. Audio starts on interaction only.
const audio = (() => {
  let ctx, master, active=true, noise;
  const live=new Set();
  function init(){
    if(!active||!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();
      master=ctx.createGain();
      master.gain.value=.42;
      master.connect(ctx.destination);
      noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function stop(){
    for(const node of live){node.stop()}
    live.clear();
  }
  function set(value){active=value;if(!active)stop()}
  function note(f,len=.06,delay=0,amp=.14,type='triangle'){
    if(!ctx||!active)return;
    const t=ctx.currentTime+delay;
    const src=f?ctx.createOscillator():ctx.createBufferSource(), envelope=ctx.createGain();
    if(f){src.frequency.value=f;src.type=type}else src.buffer=noise;
    envelope.gain.setValueAtTime(.0001,t);
    envelope.gain.exponentialRampToValueAtTime(amp,t+.009);
    envelope.gain.exponentialRampToValueAtTime(.0001,t+len);
    src.connect(envelope);envelope.connect(master);
    live.add(src);src.onended=()=>live.delete(src);
    src.start(t);src.stop(t+len+.02);
  }
  function texture(freq,duration,delay,amp,q=1,attack=.015,end=freq){
    const t=ctx.currentTime+delay;
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
    src.buffer=noise;src.loop=true;filter.type='bandpass';filter.Q.value=q;
    filter.frequency.setValueAtTime(freq,t);
    filter.frequency.exponentialRampToValueAtTime(end,t+duration);
    env.gain.setValueAtTime(.0001,t);
    env.gain.linearRampToValueAtTime(amp,t+attack);
    env.gain.exponentialRampToValueAtTime(.0001,t+duration);
    src.connect(filter);filter.connect(env);env.connect(master);
    live.add(src);src.onended=()=>live.delete(src);
    src.start(t,Math.random()*.85);src.stop(t+duration+.02);
  }
  function cue(id){
    if(!ctx||!active)return;
    switch(id){
      case 'dawn':
        [0,.75,1.5].forEach(d=>[294,588,883,1240].forEach((f,i)=>note(f,2.25-i*.31,d,.27/(i+1),'sine')));break;
      case 'room':
        [0,.17,.42,.8,.97,1.28,1.44].forEach((t,i)=>{
          note(680,i===2||i===4?.21:.09,t,.09,'sine');note(0,.05,t,.065)
        });break;
      case 'field':
        [0,.89,1.85].forEach(d=>{
          texture(630,.36,d,.29,.8,.012,180);note(112,.17,d,.21);
          texture(1540,.5,d+.08,.13,.9,.13,480);
        });break;
      case 'metal':
        [0,.31].forEach(d=>[521,870,1379].forEach((f,i)=>note(f,.46,d,.13/(i+1),'sine')));break;
      case 'cart':
        [0,.38,.84,1.22,1.69,2.08].forEach((d,i)=>{
          texture(250,.45,d,.3,.9,.02,460);note(i%2?86:109,.24,d,.15);
          if(i%2===0)texture(540,.56,d+.07,.32,19,.12,810);
        });break;
      case 'classroom':
        [0,.21,.35,.62,.98,1.15,1.59,1.75].forEach((d,i)=>{
          texture(i%2?3300:2350,.23,d,.13,2,.025,1400);
          if(i%3===0)note(531,.06,d,.08,'sine');
        });break;
      case 'levee':
        texture(980,5,0,.13,.65,.9,1540);
        for(let i=0;i<60;i++)texture(1550+Math.random()*2650,.084,.055*i,.04,1);
        break;
      case 'sea':
        texture(650,4,0,.19,.63,.64,300);
        [139,175,278,350].forEach((f,i)=>note(f,2.4,.28,.2/(1+i),'sine'));break;
      case 'parade':
        for(let i=0;i<6;i++){
          const d=i*.49;
          texture(160,.22,d,.52,.84);note(i%2?88:82,.18,d,.24);
          texture(980,.22,d+.04,.12,.9,.024,450);
        }break;
      case 'tune':note(0,.1,0,.043);note(210,.06,0,.07);break;
      case 'lock':note(523,.3);note(784,.4,.09);break;
      case 'finish':[392,523,587,784,1047].forEach((f,i)=>note(f,.55,.12*i,.14));break;
      case 'paper':note(0,.16,0,.07);note(0,.12,.045,.046);break;
      default:note(370,.085);note(520,.065,.034,.09);
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  return {init,set,stop,cue};
})();
