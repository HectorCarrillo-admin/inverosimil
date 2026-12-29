import {S,voz} from './store.js';
const espera=ms=>new Promise(r=>setTimeout(r,ms));
const sesionAudio=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch{}};

/* Voz nativa (síntesis del teléfono) */
const syn=window.speechSynthesis;
export const voces=()=>(syn?.getVoices()||[]).filter(v=>/^en[-_](US|GB|AU|CA|IE)/i.test(v.lang));
const PREF=['Ava','Samantha','Allison','Evan','Google US English','Aria','Jenny','Zira'];
const elegida=()=>{const v=voces();return v.find(x=>x.voiceURI===S.aj.voz)||PREF.map(p=>v.find(x=>x.name.includes(p)&&/US/i.test(x.lang))).find(Boolean)||v.find(x=>/US/i.test(x.lang))||v[0]};
export function decir(t,vel=S.aj.vel){
  if(!syn)return Promise.resolve(false);
  A.pause();syn.cancel();sesionAudio('playback');
  return new Promise(ok=>{
    const u=new SpeechSynthesisUtterance(t.replace(/…/g,' '));u.lang='en-US';u.rate=vel;const v=elegida();if(v){u.voice=v;u.lang=v.lang}
    const fin=()=>{clearTimeout(tm);ok(true)},tm=setTimeout(fin,2500+t.length*130);
    u.onend=u.onerror=fin;decir._u=u;syn.speak(u);
  });
}

/* Tu voz */
const A=new Audio();A.preload='auto';
const MUDO='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
export const desbloquear=()=>{A.src=MUDO;A.play().catch(()=>{});if(syn&&!syn.speaking)syn.resume?.()};
export async function tuVoz(id){
  const g=await voz.lee(id);if(!g)return null;
  syn?.cancel();sesionAudio('playback');
  const u=URL.createObjectURL(new Blob([g.b],{type:g.t}));
  return new Promise(ok=>{
    const fin=r=>{clearTimeout(tm);A.onended=A.onerror=null;URL.revokeObjectURL(u);ok(r)},tm=setTimeout(()=>fin(true),30000);
    A.onended=()=>fin(true);A.onerror=()=>fin(null);A.src=u;A.play().catch(()=>fin(null));
    tuVoz._corta=()=>fin(false);
  });
}
export const callar=()=>{syn?.cancel();A.pause();tuVoz._corta?.();tuVoz._corta=null};

/* Grabadora */
export class Grabadora{
  async abrir(){
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('no-soporta');
    sesionAudio('play-and-record');
    this.st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    this.tipo=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'';
    try{const C=window.AudioContext||window.webkitAudioContext;this.cx=new C();await this.cx.resume();this.an=this.cx.createAnalyser();this.an.fftSize=512;this.cx.createMediaStreamSource(this.st).connect(this.an);this.dat=new Uint8Array(512)}catch{this.an=null}
  }
  nivel(){if(!this.an||this.cx.state!=='running')return null;this.an.getByteTimeDomainData(this.dat);let m=0;for(const x of this.dat)m=Math.max(m,Math.abs(x-128));return m/128}
  empezar(){const p=[];this.mr=new MediaRecorder(this.st,this.tipo?{mimeType:this.tipo,audioBitsPerSecond:48000}:{});this.mr.ondataavailable=e=>e.data.size&&p.push(e.data);this.listo=new Promise(ok=>this.mr.onstop=()=>ok(new Blob(p,{type:this.mr.mimeType||this.tipo})));this.mr.start()}
  async parar(){if(this.mr?.state==='recording')this.mr.stop();return this.listo}
  cerrar(){try{if(this.mr?.state==='recording')this.mr.stop()}catch{}this.st?.getTracks().forEach(t=>t.stop());this.cx?.close().catch(()=>{});sesionAudio('playback')}
}
export {espera};
