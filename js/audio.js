// 오리지널 Web Audio 합성 음향. 제3자 오디오 파일 또는 라이선스 없음.
// 마법 효과: 비정수 배음의 수정 공명, 낮은 공명, 필터링된 종이 마찰, 짧은 자연스러운 잔향.
export class ArchiveAudio {
 constructor(){
  this.context=null;this.master=null;this.effects=false;this.music=false;this.volume=.35;this.musicVolume=.30;this.musicSource=null;this.musicBuffer=null;this.musicOffset=0;this.musicError=false;
  document.addEventListener("visibilitychange",()=>{if(!this.context)return;if(document.hidden)this.context.suspend().catch(()=>{});else if(this.effects||this.music)this.context.resume().catch(()=>{});});
 }
 async enable({effects=this.effects,music=this.music}={}){
  const version=this.version=(this.version||0)+1;this.effects=effects;this.music=music;
  if(effects||music){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx){this.effects=this.music=false;return false;}
   try{
    if(!this.context){
     const c=this.context=new Ctx();
     this.master=c.createDynamicsCompressor(); this.master.threshold.value=-18;this.master.ratio.value=4;this.master.connect(c.destination);
     this.fx=c.createGain();this.fx.gain.value=this.volume*.8;this.fx.connect(this.master);
     this.bgm=c.createGain();this.bgm.gain.value=this.musicVolume*.48;this.bgm.connect(this.master);
     this.wet=c.createGain();this.wet.gain.value=.23;this.wet.connect(this.fx);
     this.reverb=c.createConvolver();const len=Math.floor(c.sampleRate*1.0),impulse=c.createBuffer(2,len,c.sampleRate);
     for(let ch=0;ch<2;ch++){const d=impulse.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.5)*.5;}
     this.reverb.buffer=impulse;this.reverb.connect(this.wet);
     this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=this.noise.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=.82*v+.18*(Math.random()*2-1);d[i]=v;}
    }
    await this.context.resume();
   }catch{this.effects=this.music=false;return false;}
  }
  if(version!==this.version)return true;
  if(this.music){
    try { await this.startMusic(); } catch { if(version===this.version){this.music=false;this.musicError=true;} }
  } else this.stopMusic();
  if(version!==this.version)return true;
  if(!this.effects&&!this.music&&this.context)await this.context.suspend().catch(()=>{});
  return true;
 }
 setVolume(value){this.volume=value;if(this.fx)this.fx.gain.setTargetAtTime(value*.8,this.context.currentTime,.08);}
 setMusicVolume(value){this.musicVolume=value;if(this.bgm)this.bgm.gain.setTargetAtTime(value*.48,this.context.currentTime,.12);}
 route(node,wet=.1){const c=this.context;node.connect(this.fx);if(wet){const send=c.createGain();send.gain.value=wet;node.connect(send);send.connect(this.reverb);return send;}}
 partial(f,t,dur,gain,attack=.015,end=f,wet=.25){
  const c=this.context,osc=c.createOscillator(),env=c.createGain();osc.type="sine";osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(Math.max(25,end),t+dur);
  env.gain.setValueAtTime(.00001,t);env.gain.exponentialRampToValueAtTime(Math.max(.0001,gain),t+Math.min(attack,dur*.3));env.gain.exponentialRampToValueAtTime(.00001,t+dur);
  osc.connect(env);const send=this.route(env,wet);osc.start(t);osc.stop(t+dur+.015);osc.onended=()=>{osc.disconnect();env.disconnect();send?.disconnect();};
 }
 crystal(f,t,vol=.12,decay=.7){
  [[1,1,1],[2.01,.27,.8],[2.75,.10,.45],[4.12,.025,.25]].forEach(([r,a,d])=>this.partial(f*r,t,decay*d,vol*a,.012,f*r,.34));
 }
 paper(t,dur=.32,vol=.35,f=1100){
  const c=this.context,src=c.createBufferSource(),filter=c.createBiquadFilter(),low=c.createBiquadFilter(),env=c.createGain();src.buffer=this.noise;
  filter.type="bandpass";filter.Q.value=.65;filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(f*.52,t+dur);
  low.type="lowpass";low.frequency.value=3400;
  env.gain.setValueAtTime(.00001,t);env.gain.linearRampToValueAtTime(vol,t+dur*.18);env.gain.exponentialRampToValueAtTime(.00001,t+dur);
  src.connect(filter);filter.connect(low);low.connect(env);const send=this.route(env,.08);src.start(t,Math.random()*.35);src.stop(t+dur+.01);src.onended=()=>{src.disconnect();filter.disconnect();low.disconnect();env.disconnect();send?.disconnect();};
 }
 resonance(t,f=117,vol=.1,d=.8){this.partial(f,t,d,vol,.085,f*.90,.27);this.partial(f*1.501,t+.015,d*.8,vol*.28,.12,f*1.49,.24);}
 play(kind="select"){
  if(!this.effects||!this.context||this.context.state!=="running")return;
  const t=this.context.currentTime+.015;
  if(kind==="page"){this.paper(t,.34,.38,1600);this.crystal(466.2,t+.08,.045,.40);}
  else if(kind==="open"){this.paper(t,.55,.46,730);this.paper(t+.19,.42,.21,1550);this.resonance(t,130.8,.12,.8);this.crystal(392,t+.23,.09,.8);this.crystal(587.3,t+.32,.055,.9);}
  else if(kind==="seal"){this.resonance(t,98,.14,.75);this.paper(t+.10,.19,.23,750);this.crystal(349.2,t+.16,.12,.9);this.crystal(523.25,t+.29,.085,.9);this.crystal(698.5,t+.40,.037,.74);}
  else if(kind==="close"){this.paper(t,.33,.32,780);this.resonance(t,130.8,.063,.34);}
  else if(kind==="cast"){this.resonance(t,146.8,.075,.5);this.crystal(440,t+.10,.075,.62);this.crystal(659.3,t+.19,.035,.60);}
  else if(kind==="discover"){this.crystal(392,t,.09,.85);this.crystal(587.3,t+.13,.07,.9);this.crystal(784,t+.28,.055,.95);}
  else if(kind==="denied"){this.resonance(t,110,.095,.6);this.partial(196,t+.10,.4,.05,.08,180,.2);}
  else {this.crystal(523.25,t,.075,.58);this.crystal(784,t+.07,.028,.6);}
 }
 // The locally bundled original composition is decoded once and looped without
 // restarting when a record changes or the independent effects switch changes.
 async startMusic(){
  if(this.musicSource||!this.music)return;
  this.musicError=false;
  const c=this.context;
  this.musicLoad??=fetch(new URL("../assets/audio/bgm/astral-library.mp3",import.meta.url))
   .then(r=>{if(!r.ok)throw Error("BGM load");return r.arrayBuffer();})
   .then(b=>c.decodeAudioData(b)).catch(err=>{this.musicLoad=null;throw err;});
  const buffer=await this.musicLoad;
  this.musicBuffer=buffer;
  if(!this.music||this.musicSource)return;
  const source=c.createBufferSource(),fade=c.createGain();
  source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=buffer.duration;
  fade.gain.setValueAtTime(0,c.currentTime);
  fade.gain.linearRampToValueAtTime(1,c.currentTime+1.25);
  source.connect(fade);fade.connect(this.bgm);
  this.musicOffset%=buffer.duration;this.musicStartedAt=c.currentTime;
  source.start(c.currentTime,this.musicOffset);
  this.musicSource=source;this.musicFade=fade;
 }
 stopMusic(){
  const source=this.musicSource,fade=this.musicFade;if(!source)return;
  const c=this.context,t=c.currentTime;
  this.musicOffset=(this.musicOffset+Math.max(0,t-this.musicStartedAt))%source.buffer.duration;
  this.musicSource=null;this.musicFade=null;
  fade.gain.cancelScheduledValues(t);fade.gain.setValueAtTime(0,t);
  try{source.stop(t+.025)}catch{}
  source.onended=()=>{source.disconnect();fade.disconnect();};
 }
}
