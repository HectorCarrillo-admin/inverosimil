// Progreso: se guarda en el teléfono (localStorage). Las grabaciones van en IndexedDB.
const K='inverosimil-v1';
const base=()=>({v:1,km:0,w:{},f:{},lec:{},reto:{},pend:{},mis:{},dias:{},med:{},rec:0,sinMic:false,aj:{meta:15,voz:'',vel:.85,ruta:'esencial',manos:false}});
export let S=base();
const mezcla=o=>{const b=base();return {...b,...o,aj:{...b.aj,...(o.aj||{})}}};
try{const t=localStorage.getItem(K);if(t)S=mezcla(JSON.parse(t))}catch(e){console.warn('No se pudo leer el progreso',e)}
let falla=false;
export const guardar=()=>{try{localStorage.setItem(K,JSON.stringify(S));falla=false}catch(e){if(!falla){falla=true;dispatchEvent(new CustomEvent('sin-espacio'))}}};
export const importar=t=>{const o=JSON.parse(t);if(o.v!==1||typeof o.w!=='object'||typeof o.km!=='number')throw Error('formato');S=mezcla(o);guardar()};
export const borrarTodo=()=>{S=base();guardar()};

export const diaNum=(d=new Date())=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
export const hoy=()=>S.dias[diaNum()]??={s:0,km:0,n:0,r:0};
export const cumplio=n=>!!S.dias[n]?.ok;

// Racha: un día cuenta si llegaste a tu meta. Cada 7 días seguidos ganas una llanta de repuesto (máximo 2) que cubre un día perdido.
export function racha(){
  const ds=Object.keys(S.dias).map(Number).filter(cumplio);
  if(!ds.length)return{n:0,rep:0,max:0};
  let n=0,rep=0,max=0;const h=diaNum();
  for(let d=Math.min(...ds);d<=h;d++){
    if(cumplio(d)){n++;if(n%7==0)rep=Math.min(2,rep+1);max=Math.max(max,n)}
    else if(d<h){if(rep&&n)rep--;else{n=0;rep=0}}
  }
  return{n,rep,max};
}
// Repaso espaciado: días hasta el próximo repaso según el nivel
const ESPERA=[0,1,1,3,7,21,45];
export function calificar(id,ok,forzar){
  const w=S.w[id]??={l:0,d:0},h=diaNum();
  if(ok){if(w.d<=h||forzar||!w.l){w.l=Math.min(6,(w.l||0)+1);w.d=h+ESPERA[w.l]}delete S.pend[id]}
  else{w.l=1;w.d=h;w.e=(w.e||0)+1;S.pend[id]=1}
}

let db;
const abrir=()=>db??=new Promise((ok,no)=>{const r=indexedDB.open('inverosimil-voz',1);r.onupgradeneeded=()=>r.result.createObjectStore('voz');r.onsuccess=()=>ok(r.result);r.onerror=()=>{db=null;no(r.error)}});
const op=async(modo,f)=>{const d=await abrir();return new Promise((ok,no)=>{const t=d.transaction('voz',modo),r=f(t.objectStore('voz'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
export const voz={
  guarda:async(id,blob)=>{const b=await blob.arrayBuffer();return op('readwrite',s=>s.put({b,t:blob.type},id))},
  lee:id=>op('readonly',s=>s.get(id)).catch(()=>null),
  borra:()=>op('readwrite',s=>s.clear())
};
