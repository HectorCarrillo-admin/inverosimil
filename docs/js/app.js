import {TABLAS} from '../data/vocab.js';
import {FRASES,RETOS} from '../data/frases.js';
import {LECCIONES} from '../data/metodo.js';
import {S,guardar,importar,borrarTodo,diaNum,hoy,cumplio,racha,calificar,voz} from './store.js';
import {decir,tuVoz,callar,desbloquear,Grabadora,voces,espera} from './audio.js';

/* ───────── Datos ───────── */
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const vacio=()=>Object.create(null); // sin propiedades heredadas: las claves pueden venir de la URL
const P=vacio();const T=vacio();
for(const t of TABLAS){T[t.id]=t;t.w=t.w.map(([k,en,pr,es,a],i)=>P[k]={k,en,pr,es,a,t:t.id,cab:i==0})}
const TODAS=Object.values(P);
const SEC=[['verbos','Verbos'],['sustantivos','Sustantivos'],['adjetivos','Adjetivos'],['adverbios','Adverbios'],['saludos','Saludos y cortesía'],['preguntas','Preguntas'],['pronombres','Pronombres y artículos'],['enlaces','Preposiciones'],['numeros','Números']];
const porEn=vacio();for(const w of TODAS){const k=w.en.toLowerCase().replace(/\?$/,'');(porEn[k]??=[]).push(w)}
const IRR={is:'be',am:'be',are:'be',was:'be',were:'be',been:'be',"i'm":'be',"you're":'be',"i'll":'I',has:'have',had:'have',does:'do',did:'do',"don't":'do',"doesn't":'do',"didn't":'do',"can't":'can',cannot:'can',could:'can',"couldn't":'can',"isn't":'be',an:'a',went:'go',saw:'see',seen:'see',knew:'know',thought:'think',ate:'eat',children:'child',shoes:'shoes',him:'he',her:'her',me:'I',born:'be born',tired:'tired'};
function busca(x){
  let w=x.toLowerCase().replace(/[^a-z']/g,'');const q=k=>porEn[k]?.[0];
  if(!w)return null;
  return q(w)||(IRR[w]&&q(IRR[w].toLowerCase()))||q(w.replace(/'s$/,''))||q(w.replace(/s$/,''))||q(w.replace(/ies$/,'y'))||q(w.replace(/es$/,''))||q(w.replace(/ing$/,''))||q(w.replace(/ing$/,'e'))||q(w.replace(/(.)\1ing$/,'$1'))||q(w.replace(/ed$/,''))||q(w.replace(/d$/,''))||null;
}
const F=vacio();for(const d in FRASES)FRASES[d]=FRASES[d].map(([es,en,n,tz],i)=>F[`f${d}-${i+1}`]={k:`f${d}-${i+1}`,es,en,n,tz,d:+d,i:i+1,frase:true});
const enFrases=new Set(Object.values(F).flatMap(f=>f.en.split(/\s+/).map(busca).filter(Boolean).map(w=>w.k)));
const ESEN=TODAS.filter(w=>T[w.t].s!='sustantivos'||w.cab||enFrases.has(w.k));
const ruta=()=>S.aj.ruta=='completa'?TODAS:ESEN;
const item=k=>P[k]||F[k];

/* ───────── Pintar textos ───────── */
const AC={a:'á',e:'é',i:'í',o:'ó',u:'ú'};
export function pr(s){
  return s.split(' ').map(p=>{
    if(!/[áéíóú]/.test(p)&&/\(/.test(p)&&(p.replace(/\(..\)/g,'0').match(/0|[aeiou]+/g)||[]).length>1)p=p.replace(/\((.)/,(m,v)=>'('+AC[v]);
    return p.replace(/\((..)\)(:?)|_(.)|([aeiouáéíóú])(:)|([áéíóú])|[^]/g,(m,un,l,br,la,_,to)=>{
      if(un){const f=/[áéíóú]/.test(un);return `<span class="un${l?' la':''}${f?' to':''}">${un}${l}</span>`}
      if(br)return `<u class="br">${esc(br)}</u>`;
      if(la)return `<span class="la${/[áéíóú]/.test(la)?' to':''}">${la}:</span>`;
      if(to)return `<span class="to">${to}</span>`;return esc(m)});
  }).join(' ');
}
const marca=t=>esc(t).replace(/\*([^*]+)\*/g,'<b class="e">$1</b>').replace(/_([^_]+)_/g,'<i class="s">$1</i>');
const nota=t=>esc(t).replace(/\*([^*]+)\*/g,'<b>$1</b>');
const escena=w=>S.mis[w.k]?`<span class="mia">${esc(S.mis[w.k])}</span>`:w.a?marca(w.a):'<span class="igual">Se parecen mucho: no hace falta asociar.</span>';
const fraseTocable=en=>en.split(' ').map(x=>{const w=busca(x);return w?`<button class="tw" data-act="ver" data-k="${w.k}">${esc(x)}</button>`:esc(x)}).join(' ');
const I=(d,s=24)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO={ruta:I('<path d="M8 21 10 3M16 21 14 3M12 5v2M12 11v2M12 17v2"/>'),tab:I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 4v16"/>'),rep:I('<path d="M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7"/>'),met:I('<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>'),pro:I('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'),oir:I('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>'),x:I('<path d="M6 6l12 12M18 6 6 18"/>'),ok:I('<path d="M5 13l4 4L19 7"/>'),mic:I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),atras:I('<path d="M15 5l-7 7 7 7"/>'),pausa:I('<path d="M8 5v14M16 5v14"/>'),sigue:I('<path d="M7 5l12 7-12 7z"/>')};
const barra=(n,m,et='')=>`<span class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="${m}" aria-valuenow="${n}" ${et?`aria-label="${esc(et)}"`:''}><i style="width:${m?Math.min(100,n/m*100):0}%"></i></span>`;
const plural=(n,a,b)=>`${n.toLocaleString('es-CO')} ${n==1?a:b}`;
const aviso=(t,cls='')=>{const e=document.createElement('div');e.className='aviso '+cls;e.textContent=t;$('#avisos').append(e);setTimeout(()=>e.remove(),4200)};

/* ───────── Gamificación ───────── */
const MARCHAS=[[0,'Motor encendido'],[100,'Primera'],[350,'Segunda'],[800,'Tercera'],[1600,'Cuarta'],[2800,'Quinta'],[4500,'Sexta'],[7000,'Velocidad de crucero']];
const marcha=(k=S.km)=>{let i=0;while(MARCHAS[i+1]&&k>=MARCHAS[i+1][0])i++;return{i,t:MARCHAS[i][1],a:MARCHAS[i][0],b:MARCHAS[i+1]?.[0]}};
const km=n=>{const a=marcha().i;S.km+=n;hoy().km+=n;const m=marcha();if(m.i>a)aviso(`Subiste de marcha: ${m.t}`,'fiesta')};
const fijas=()=>Object.keys(S.w).filter(k=>P[k]&&S.w[k].l>=4).length;
const con=c=>Object.values(S.w).filter(w=>w[c]).length;
const conF=(d,c)=>FRASES[d].filter(f=>S.f[f.k]?.[c]).length;
const MED=[
['primera','Primera escena','Asocia tu primera palabra',()=>con('l')>0],
['tabla','Mesa servida','Completa una tabla',()=>TABLAS.some(t=>t.w.every(w=>S.w[w.k]?.l))],
['cien','Cien absurdos','Asocia 100 palabras',()=>con('l')>=100],
['verbos','Medio idioma','Asocia todos los verbos',()=>TABLAS.filter(t=>t.s=='verbos').every(t=>t.w.every(w=>S.w[w.k]?.l))],
['carton','Buen pulso','Pasa la plantilla por 50 palabras',()=>con('p')>=50],
['voz','Estrella de estudio','Graba 50 palabras con tu voz',()=>con('g')>=50],
['oido','Oído fino','Traduce de oído 50 palabras',()=>con('o')>=50],
['tarzan','Adiós, Tarzán','Termina el día 4',()=>etapa('d4').listo()],
['turista','Me sé perder','Termina el día 6',()=>etapa('d6').listo()],
['siete','Siete de siete','Termina los 7 días de práctica',()=>['d1','d2','d3','d4','d5','d6','d7'].every(d=>etapa(d).listo())],
['r3','Tres seguidos','Cumple tu meta 3 días seguidos',()=>racha().max>=3],
['r7','Semana redonda','Cumple tu meta 7 días seguidos',()=>racha().max>=7],
['r30','Mes sin frenar','Cumple tu meta 30 días seguidos',()=>racha().max>=30],
['fijas','Memoria larga','Fija 100 palabras con repasos',()=>fijas()>=100],
['rapido','Pie al fondo','Haz 20 aciertos en la contrarreloj',()=>S.rec>=20],
['todas','Diccionario andante',`Asocia las ${TODAS.length} palabras`,()=>TODAS.every(w=>S.w[w.k]?.l)]];
function medallas(){for(const m of MED)if(!S.med[m[0]]&&m[3]()){S.med[m[0]]=diaNum();aviso(`Medalla: ${m[1]}`,'fiesta')}}

/* ───────── Etapas del método ───────── */
const cuenta=(l,f)=>l.reduce((a,x)=>a+(f(x)?1:0),0);
const tLec=id=>({t:LECCIONES[id].t,d:`Lectura de ${LECCIONES[id].min} minutos`,n:()=>S.lec[id]?1:0,m:()=>1,ir:()=>location.hash='#/leccion/'+id});
const tVoc=(t,d,c,f)=>({t,d,n:()=>cuenta(ruta(),w=>S.w[w.k]?.[c]||(c=='g'&&S.sinMic)),m:()=>ruta().length,ir:()=>f(siguientes(c)),un:'palabras',c});
const tFra=(t,d,dia,c,f)=>({t,d,n:()=>c=='g'&&S.sinMic?FRASES[dia].length:conF(dia,c),m:()=>FRASES[dia].length,ir:()=>f(FRASES[dia].filter(x=>!S.f[x.k]?.[c]).concat(FRASES[dia]).slice(0,Math.max(1,Math.min(12,cuenta(FRASES[dia],x=>!S.f[x.k]?.[c])||FRASES[dia].length)))),un:'frases',c});
const siguientes=(c,n=15)=>{const r=ruta(),q=r.filter(w=>!S.w[w.k]?.[c]);return(q.length?q:[...r].sort((a,b)=>(S.w[a.k]?.d||0)-(S.w[b.k]?.d||0))).slice(0,n)};
const dia=(d,sub,dict)=>({id:'d'+d,t:'Día '+d,sub,ta:[
  tFra('Traducir en voz alta','Lees en español, lo dices en inglés y bajas la plantilla.',d,'t',sesTraducir),
  tFra('Grabar las frases','Con unos segundos de silencio entre una y otra.',d,'g',l=>sesGrabar(l,'frases')),
  tFra('Escuchar y traducir','Oyes tu voz y dices la frase en español.',d,'o',l=>sesEscuchar(l)),
  ...(dict?[tFra(`Dictado del día ${dict}`,'Escuchas las frases de ayer y las escribes como te suenen.',dict,'k',sesDictado)]:[])]});
const ETAPAS=[
{id:'prep',t:'Preparación',sub:'Las tablas y sus escenas',ta:[tLec('fundamento'),tLec('pronunciacion'),tLec('tablas'),tVoc('Asociar el vocabulario','Mira cada escena 4 o 5 segundos. Entre tablas aparecen retos sorpresa.','l',l=>sesAsociar(l)),tLec('conjugar')]},
{id:'d1',t:'Día 1',sub:'Repaso con la plantilla',ta:[tVoc('Pasar la plantilla','Cuatro pasos por palabra: dila, compruébala, tradúcela y revive la escena.','p',l=>sesPlantilla(l,'p'))]},
{id:'d2',t:'Día 2',sub:'Grabas tu voz',ta:[tVoc('Grabar las palabras','Una palabra, cinco segundos de silencio, la siguiente.','g',l=>sesGrabar(l,'palabras'))]},
{id:'d3',t:'Día 3',sub:'Te escuchas y traduces',ta:[tVoc('Repetir y traducir de oído','Escuchas, repites y dices el significado antes de que baje la plantilla.','o',l=>sesEscuchar(l))]},
dia(4,'Primeras frases, como Tarzán'),dia(5,'Pasado, futuro y preguntas'),dia(6,'De viaje, y primer dictado',5),dia(7,'La vida diaria, y otro dictado',6),
{id:'fin',t:'Llegada',sub:'Gramática y cómo seguir',ta:[tLec('gramatica'),tLec('continuar')]}];
for(const e of ETAPAS){e.pct=()=>e.ta.reduce((a,t)=>a+Math.min(1,t.n()/t.m()),0)/e.ta.length;e.listo=()=>e.ta.every(t=>t.n()>=t.m())}
const etapa=id=>ETAPAS.find(e=>e.id==id);
const actual=()=>ETAPAS.find(e=>!e.listo())||null;
const vencidas=()=>Object.keys(S.w).filter(k=>P[k]&&S.w[k].l>=1&&S.w[k].d<=diaNum()).sort((a,b)=>S.w[a].d-S.w[b].d||S.w[a].l-S.w[b].l).map(k=>P[k]);
const pendientes=()=>Object.keys(S.pend).map(item).filter(Boolean);

/* ───────── Vistas ───────── */
const V=vacio();
const cab=(t,sub='',atras='')=>`<header class="cab">${atras?`<a class="volver" href="${atras}">${ICO.atras}<span>Volver</span></a>`:''}<h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</header>`;
const minHoy=()=>Math.floor((S.dias[diaNum()]?.s||0)/60);

V['']=()=>{
  const e=actual(),r=racha(),v=vencidas().length,ta=e?.ta.find(t=>t.n()<t.m()),m=minHoy(),h=S.dias[diaNum()]||{km:0,n:0,r:0},ma=marcha();
  const mis=[[`Practicar ${S.aj.meta} minutos`,Math.min(m,S.aj.meta),S.aj.meta],['Repasar lo de hoy',v?Math.min(h.r||0,(h.r||0)+v):1,v?(h.r||0)+v:1],['Avanzar 15 pasos en la ruta',Math.min(15,h.n||0),15]];
  const paso=(x,i)=>{const p=x.pct(),li=x.listo(),ac=x===e;return `<li class="paro ${li?'listo':ac?'ahora':''} ${i%2?'der':''}"><a href="#/etapa/${x.id}"><span class="hito">${li?ICO.ok:x.id=='prep'?'P':x.id=='fin'?ICO.met:x.t.slice(4)}</span><span class="pt"><b>${x.t}</b><small>${x.sub}</small>${p>0&&!li?barra(p*100,100,x.t):''}</span></a></li>`};
  return `<header class="cab inicio"><div class="marca"><h1>Inverosímil</h1><a href="#/progreso" class="chip" aria-label="Racha: ${plural(r.n,'día','días')}">${plural(r.n,'día seguido','días seguidos')}</a></div>
  ${e?`<div class="sigue"><p>${e.t}: ${e.sub.toLowerCase()}</p><h2>${ta.t}</h2>${ta.m()>1?`<p class="tenue">${ta.n()} de ${ta.m()} ${ta.un}</p>`:`<p class="tenue">${ta.d}</p>`}<button class="btn carton" data-act="tarea" data-e="${e.id}" data-i="${e.ta.indexOf(ta)}">${ta.n()||S.km?'Continuar':'Empezar el viaje'}</button></div>`:
  `<div class="sigue"><h2>Terminaste los 7 días</h2><p>Ahora el viaje sigue con el repaso diario.</p><a class="btn carton" href="#/repaso">Ir al repaso</a></div>`}</header>
  <section class="hoja hoy"><h2>Hoy</h2><ul class="misiones">${mis.map(([t,n,mm])=>`<li class="${n>=mm?'ok':''}"><span class="caja">${n>=mm?ICO.ok:''}</span><span>${t}</span><em>${mm==1?(n?'al día':''):`${n} / ${mm}`}</em></li>`).join('')}</ul>
  ${v?`<button class="btn sec" data-act="repasar">Repasar ${plural(Math.min(v,25),'palabra','palabras')}</button>`:''}</section>
  <section class="viaje"><div class="tit"><h2>Tu ruta</h2><p>${S.km.toLocaleString('es-CO')} km, ${ma.t.toLowerCase()}</p></div><ol class="camino">${via(ETAPAS.indexOf(e??ETAPAS.at(-1)),!e)}${ETAPAS.map(paso).join('')}</ol></section>`;
};
function via(ix,fin){ // carretera: una curva por parada
  const H=112,n=ETAPAS.length,x=i=>i%2?76:24,y=i=>H*i+H/2;let d=`M${x(0)} ${y(0)}`;const tr=[d];
  for(let i=1;i<n;i++){const c=`C${x(i-1)} ${y(i-1)+H*.55} ${x(i)} ${y(i)-H*.55} ${x(i)} ${y(i)}`;d+=c;if(i<=(fin?n:ix))tr.push(c)}
  return `<li class="via" aria-hidden="true"><svg viewBox="0 0 100 ${H*n}" preserveAspectRatio="none"><path class="asf" d="${d}"/><path class="hecho" d="${tr.join('')}"/><path class="raya" d="${d}"/></svg></li>`;
}
V.etapa=id=>{const e=etapa(id);if(!e)return V['']();const i=ETAPAS.indexOf(e),prev=ETAPAS.slice(0,i).filter(x=>!x.listo());
  return cab(e.t,e.sub,'#/')+`<div class="cuerpo">${prev.length?`<p class="nota">El método funciona en orden. Antes de este paso te falta: ${prev.map(x=>`<a href="#/etapa/${x.id}">${x.t}</a>`).join(', ')}. Puedes mirar o practicar igual.</p>`:''}
  <ol class="tareas">${e.ta.map((t,j)=>{const n=t.n(),m=t.m(),li=n>=m;return `<li class="hoja ${li?'ok':''}"><div><h2>${t.t}</h2><p>${t.d}</p>${m>1?`<p class="tenue">${n} de ${m} ${t.un}</p>${barra(n,m,t.t)}`:''}</div><button class="btn ${li?'sec':''}" data-act="tarea" data-e="${id}" data-i="${j}">${li?'Repetir':n?'Continuar':'Empezar'}</button></li>`}).join('')}</ol>
  ${id=='d2'?`<p class="nota">${S.sinMic?'Estás usando la voz nativa en lugar de la tuya. <button class="lnk" data-act="sinmic">Prefiero grabarme</button>':'Grabarte es fundamental: es el puente para entender a un nativo. Si hoy no puedes, repasa otra vez el día 1 y graba mañana. <button class="lnk" data-act="sinmic">No tengo micrófono, usar voz nativa</button>'}</p>`:''}</div>`};

let filtro='verbos',buscaTxt='';
V.tablas=()=>cab('Tablas',`${con('l')} de ${TODAS.length} palabras asociadas`)+`<div class="cuerpo"><label class="busca"><span class="vh">Buscar palabra</span><input id="q" type="search" placeholder="Buscar en inglés o español" value="${esc(buscaTxt)}" autocomplete="off" autocapitalize="off"></label><div id="res">${listaTablas()}</div></div>`;
function listaTablas(){
  if(buscaTxt.trim().length>1){const q=norm(buscaTxt.trim()),r=TODAS.filter(w=>norm(w.en).includes(q)||norm(w.es).includes(q)).sort((a,b)=>(norm(b.en)==q||norm(b.es)==q)-(norm(a.en)==q||norm(a.es)==q)).slice(0,40);return r.length?`<ul class="filas">${r.map(fila).join('')}</ul>`:`<p class="nota">No está en las tablas. Prueba con otra forma, como el verbo sin conjugar.</p>`}
  return `<div class="filtros" role="group" aria-label="Tipo de palabra">${SEC.map(([s,t])=>`<button aria-pressed="${s==filtro}" data-act="filtro" data-s="${s}">${t}</button>`).join('')}</div><ul class="mesas">${TABLAS.filter(t=>t.s==filtro).map(t=>{const n=cuenta(t.w,w=>S.w[w.k]?.l);return `<li><a class="hoja" href="#/tabla/${t.id}"><b>${t.t}</b><small>${t.w.slice(0,4).map(w=>esc(w.en)).join(', ')}…</small><span class="lin">${barra(n,t.w.length,t.t)}<em>${n}/${t.w.length}</em></span></a></li>`}).join('')}</ul>`;
}
const fila=w=>`<li class="${w.cab?'cabeza':''}"><button class="fi" data-act="ver" data-k="${w.k}"><b>${esc(w.en)}</b><span class="pr">${pr(w.pr)}</span><span class="es">${esc(w.es)}</span><span class="as">${escena(w)}</span></button><button class="ico" data-act="decir" data-t="${esc(w.en)}" aria-label="Oír ${esc(w.en)}">${ICO.oir}</button></li>`;
V.tabla=id=>{const t=T[id];if(!t)return V.tablas();const n=cuenta(t.w,w=>S.w[w.k]?.l);return cab(t.t,`${n} de ${t.w.length} asociadas`,'#/tablas')+`<div class="cuerpo"><div class="acc"><button class="btn" data-act="mesa" data-m="asociar" data-t="${id}">Asociar</button><button class="btn sec" data-act="mesa" data-m="plantilla" data-t="${id}">Plantilla</button><button class="btn sec" data-act="mesa" data-m="grabar" data-t="${id}">Grabar</button><button class="btn sec" data-act="mesa" data-m="escuchar" data-t="${id}">Escuchar</button>${RETOS[id]?`<button class="btn sec" data-act="mesa" data-m="reto" data-t="${id}">Reto</button>`:''}</div><ul class="filas">${t.w.map(fila).join('')}</ul></div>`};

V.repaso=()=>{const v=vencidas(),p=pendientes(),n=con('l');return cab('Repaso','Diez o quince minutos al día. Es lo que más pesa en todo el método.')+`<div class="cuerpo">
  <section class="hoja"><h2>${v.length?`${plural(v.length,'palabra espera','palabras esperan')} hoy`:n?'Estás al día':'Todavía no hay nada que repasar'}</h2><p>${v.length?'Con la plantilla. Las que ya dominas te las pregunto al revés, del español al inglés.':n?'Mañana vuelven las que toquen. Puedes seguir con la ruta.':'Asocia tus primeras palabras y mañana aparecerán aquí.'}</p>${v.length?`<button class="btn" data-act="repasar">Repasar ${Math.min(25,v.length)}</button>`:`<a class="btn sec" href="#/">Ir a la ruta</a>`}</section>
  <section class="hoja"><h2>Hoja de pendientes</h2><p>${p.length?`Lo que anotaste porque te costó: ${plural(p.length,'cosa','cosas')}.`:'Aquí se anota lo que te cueste, como en el papel que recomienda el método.'}</p>${p.length?`<ul class="pend">${p.slice(0,8).map(x=>`<li><b>${esc(x.en)}</b> ${esc(x.es)}</li>`).join('')}</ul><button class="btn sec" data-act="pend">Reforzar pendientes</button>`:''}</section>
  <section class="hoja"><h2>Contrarreloj</h2><p>Un minuto para ganar velocidad con las palabras que ya asociaste. ${S.rec?`Tu récord: ${S.rec}.`:''}</p>${n>=8?`<button class="btn sec" data-act="contra">Correr un minuto</button>`:`<p class="tenue">Se abre con 8 palabras asociadas. Llevas ${n}.</p>`}</section></div>`};

V.metodo=()=>cab('Método','Lecturas cortas. Vuelve cuando quieras.')+`<div class="cuerpo"><ul class="lecs">${Object.entries(LECCIONES).map(([k,l])=>`<li><a class="hoja" href="#/leccion/${k}"><b>${l.t}</b><small>${S.lec[k]?'Leída':`${l.min} min`}</small></a></li>`).join('')}</ul></div>`;
V.leccion=id=>{const l=Object.hasOwn(LECCIONES,id)&&LECCIONES[id];if(!l)return V.metodo();return cab(l.t,'','#/metodo')+`<article class="cuerpo lec">${l.h}<button class="btn" data-act="leida" data-k="${id}">${S.lec[id]?'Volver a la ruta':'Listo, la leí'}</button></article>`};

V.progreso=()=>{const r=racha(),m=marcha(),h=diaNum(),dow=(new Date().getDay()+6)%7,ini=h-dow-28;const cel=[...Array(35)].map((_,i)=>{const d=ini+i,x=S.dias[d],mi=Math.round((x?.s||0)/60),f=new Date(d*864e5);return `<i class="${d>h?'fut':cumplio(d)?'si':mi?'algo':''} ${d==h?'es':''}" title="${f.toLocaleDateString('es-CO',{day:'numeric',month:'long',timeZone:'UTC'})}: ${mi} min"></i>`}).join('');
  const tot=Object.values(S.dias).reduce((a,x)=>a+(x.s||0),0),vs=voces();
  return cab('Progreso',`${S.km.toLocaleString('es-CO')} km recorridos`)+`<div class="cuerpo dos">
  <section class="hoja"><h2>${m.t}</h2><p>${m.b?`Faltan ${(m.b-S.km).toLocaleString('es-CO')} km para ${MARCHAS[m.i+1][1].toLowerCase()}.`:'Llegaste a la marcha más alta.'}</p>${barra(S.km-m.a,(m.b||S.km+1)-m.a,'Avance de marcha')}</section>
  <section class="hoja"><h2>${plural(r.n,'día seguido','días seguidos')}</h2><p>${r.rep?`Tienes ${plural(r.rep,'llanta de repuesto','llantas de repuesto')}: cubre un día perdido.`:'Cada 7 días seguidos ganas una llanta de repuesto, que cubre un día perdido.'}</p><div class="cal" role="img" aria-label="Últimas cinco semanas: ${Object.keys(S.dias).filter(d=>d>=ini&&cumplio(d)).length} días con la meta cumplida"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span>${cel}</div><p class="tenue">${plural(Math.round(tot/60),'minuto','minutos')} de práctica en total. Mejor racha: ${plural(r.max,'día','días')}.</p></section>
  <section class="hoja"><h2>Vocabulario</h2><p>${plural(fijas(),'palabra fija','palabras fijas')} en la memoria larga.</p><ul class="cat">${SEC.map(([s,t])=>{const w=TABLAS.filter(x=>x.s==s).flatMap(x=>x.w),n=cuenta(w,x=>S.w[x.k]?.l),f=cuenta(w,x=>S.w[x.k]?.l>=4);return `<li><span>${t}</span><em>${n}/${w.length}</em><span class="barra dob"><i style="width:${n/w.length*100}%"></i><i class="f" style="width:${f/w.length*100}%"></i></span></li>`}).join('')}</ul><p class="ley"><i></i>asociadas <i class="f"></i>fijas</p></section>
  <section class="hoja"><h2>Medallas</h2><ul class="meds">${MED.map(x=>`<li class="${S.med[x[0]]?'si':''}"><span class="med">${S.med[x[0]]?ICO.ok:''}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></li>`).join('')}</ul></section>
  <section class="hoja aj"><h2>Ajustes</h2>
  <label>Meta diaria<select data-aj="meta">${[10,15,20,30].map(x=>`<option value="${x}" ${S.aj.meta==x?'selected':''}>${x} minutos</option>`).join('')}</select></label>
  <label>Ruta<select data-aj="ruta"><option value="esencial" ${S.aj.ruta=='esencial'?'selected':''}>Esencial, ${ESEN.length} palabras</option><option value="completa" ${S.aj.ruta=='completa'?'selected':''}>Completa, ${TODAS.length} palabras</option></select></label>
  <label>Voz nativa<select data-aj="voz"><option value="">Automática</option>${vs.map(v=>`<option value="${esc(v.voiceURI)}" ${S.aj.voz==v.voiceURI?'selected':''}>${esc(v.name)}</option>`).join('')}</select></label>
  <label>Velocidad de la voz<select data-aj="vel">${[[.65,'Lenta'],[.85,'Tranquila'],[1,'Normal']].map(([x,t])=>`<option value="${x}" ${S.aj.vel==x?'selected':''}>${t}</option>`).join('')}</select></label>
  <p class="tenue">Tu progreso vive solo en este dispositivo. Guarda una copia de vez en cuando. Las grabaciones no van en la copia.</p>
  <div class="acc"><button class="btn sec" data-act="exportar">Guardar copia</button><button class="btn sec" data-act="importar">Cargar copia</button><button class="btn pel" data-act="borrar">Borrar todo</button></div><input type="file" id="arch" accept="application/json,.json" hidden></section></div>`};

const TABS=[['','Ruta','ruta'],['tablas','Tablas','tab'],['repaso','Repaso','rep'],['metodo','Método','met'],['progreso','Progreso','pro']];
function pintar(subir=true){
  const[,r='',id]=location.hash.replace(/^#/,'').split('/');const f=V[r]||V[''];
  $('#vista').innerHTML=f(/^[\w-]*$/.test(id||'')?id||'':'');
  const sec=r=='tabla'?'tablas':r=='leccion'?'metodo':r=='etapa'?'':r,v=vencidas().length;
  $('#nav').innerHTML=TABS.map(([h,t,i])=>`<a href="#/${h}" ${h==sec?'aria-current="page"':''}>${ICO[i]}<span>${t}</span>${h=='repaso'&&v?`<i class="pto" aria-label="${v} por repasar">${v>99?'99+':v}</i>`:''}</a>`).join('');
  $$('.pr[data-p]').forEach(e=>e.innerHTML=pr(e.dataset.p));
  if(subir)scrollTo(0,0);
}

/* ───────── Sesiones ───────── */
const D=$('#ses');let ses=null,foco=null;
function abrir(titulo){
  cerrar(true);desbloquear();foco=document.activeElement;
  ses={vivo:true,km0:S.km,ok:0,mal:[],alCerrar:[]};
  D.hidden=false;document.body.classList.add('en-ses');D.setAttribute('aria-label',titulo);
  D.innerHTML=`<div class="s-cab"><button class="ico" data-act="cerrar" aria-label="Salir">${ICO.x}</button><span class="barra"><i></i></span><span class="cta"></span></div><div class="s-cu" tabindex="-1"></div><div class="s-pie"></div>`;
  $('#vista').inert=$('#nav').inert=true;
  navigator.wakeLock?.request('screen').then(l=>ses?ses.alCerrar.push(()=>l.release()):l.release()).catch(()=>{});
  return ses;
}
function cerrar(mudo){
  if(!ses)return;const s=ses;s.vivo=false;ses=null;callar();s.alCerrar.forEach(f=>{try{f()}catch{}});
  D.hidden=true;D.innerHTML='';document.body.classList.remove('en-ses');$('#vista').inert=$('#nav').inert=false;
  medallas();guardar();if(!mudo){pintar(false);foco?.isConnected&&foco.focus?.()}
}
const cu=h=>{$('.s-cu',D).innerHTML=h;$('.s-cu',D).scrollTop=0},pie=h=>$('.s-pie',D).innerHTML=h;
const avance=(i,n)=>{$('.s-cab .barra i',D).style.width=i/n*100+'%';$('.cta',D).textContent=`${Math.min(i+1,n)}/${n}`};
const paso=()=>{hoy().n=(hoy().n||0)+1};
function final(titulo,txt,otra){
  if(!ses)return;const s=ses,g=S.km-s.km0;$('.s-cab .barra i',D).style.width='100%';$('.cta',D).textContent='';medallas();guardar();
  const mal=[...new Set(s.mal)];
  cu(`<div class="fin"><p class="kms">+${g} km</p><h2>${titulo}</h2><p>${txt}</p>${mal.length?`<div class="hoja"><h3>Tu hoja de pendientes</h3><ul class="pend">${mal.map(x=>`<li><b>${esc(x.en)}</b> ${esc(x.es)}</li>`).join('')}</ul></div>`:''}</div>`);
  pie(`${otra?'<button class="btn" data-x="otra">Seguir</button>':''}<button class="btn ${otra?'sec':''}" data-act="cerrar">Volver</button>`);
  $('[data-x=otra]',D)?.addEventListener('click',otra);$('.s-cu',D).focus();
}
const anota=(x,ok)=>{if(ok){ses.ok++;if(x.frase)delete S.pend[x.k]}else{ses.mal.push(x);S.pend[x.k]=1}};

/* La plantilla de cartón: tapa todo menos la primera casilla y se desliza paso a paso */
function plantilla(caja,filas,guias,alPaso){
  caja.innerHTML=`<div class="pl">${filas.map((f,i)=>`<div class="pl-f ${f.c}" ${i?'aria-hidden="true"':''}>${f.h}</div>`).join('')}<div class="pl-c" role="button" tabindex="0"><span class="pl-g" aria-live="polite"></span><span class="pl-b" aria-hidden="true"></span></div></div>`;
  const pl=$('.pl',caja),c=$('.pl-c',caja),fs=$$('.pl-f',caja);let n=0,y0=0,dy=0,arr=false;
  const top=i=>i+1<fs.length?fs[i+1].offsetTop:pl.clientHeight+12;
  const pon=(anim=true)=>{c.style.transition=anim?'':'none';c.style.transform=`translateY(${top(n)}px)`;const l=n>=fs.length-1;c.classList.toggle('fuera',l);c.tabIndex=l?-1:0;if(l)c.setAttribute('aria-hidden','true');$('.pl-g',c).textContent=guias[n]||''};
  const sig=()=>{if(n>=fs.length-1)return;n++;fs[n].removeAttribute('aria-hidden');pon();navigator.userActivation?.hasBeenActive&&navigator.vibrate?.(8);alPaso?.(n,n==fs.length-1)};
  c.onpointerdown=e=>{arr=true;y0=e.clientY;dy=0;c.setPointerCapture(e.pointerId);c.style.transition='none'};
  c.onpointermove=e=>{if(!arr)return;dy=Math.max(-6,e.clientY-y0);c.style.transform=`translateY(${top(n)+dy}px)`};
  c.onpointerup=()=>{if(!arr)return;arr=false;if(Math.abs(dy)<7||dy>26)sig();else pon()};
  c.onpointercancel=()=>{arr=false;pon()};
  c.onkeydown=e=>{if(['Enter',' ','ArrowDown'].includes(e.key)){e.preventDefault();sig()}};
  const ro=new ResizeObserver(()=>pon(false));ro.observe(pl);ses?.alCerrar.push(()=>ro.disconnect());
  pon(false);c.focus({preventScroll:true});
  return{sig,todo(){while(n<fs.length-1){n++;fs[n].removeAttribute('aria-hidden')}pon()}};
}
const bOir=(t,g='')=>`<button class="ico" data-act="decir" data-t="${esc(t)}" aria-label="Oír en inglés">${ICO.oir}</button>${g}`;
const filasPal=(w,rev)=>rev?[{c:'es',h:`<span>${esc(w.es)}</span>`},{c:'en',h:`<span>${esc(w.en)}</span>${bOir(w.en)}`},{c:'pr',h:`<span>${pr(w.pr)}</span>`},{c:'as',h:`<p>${escena(w)}</p>`}]
  :[{c:'en',h:`<span>${esc(w.en)}</span>`},{c:'pr',h:`<span>${pr(w.pr)}</span>${bOir(w.en)}`},{c:'es',h:`<span>${esc(w.es)}</span>`},{c:'as',h:`<p>${escena(w)}</p>`}];
const GP=['Dila en voz alta. Desliza el cartón para comprobar cómo suena.','Repítela leyendo la pronunciación. ¿Qué significa?','¿Acertaste? Desliza y revive la escena.'];
const GR=['Dilo en inglés, en voz alta. Luego desliza.','¿Lo pronunciaste así? Desliza para verlo.','Desliza y revive la escena.'];
const filasFra=f=>[{c:'es fr',h:`<span>${esc(f.es)}</span>`},...(f.tz?[{c:'tz',h:`<small>Como Tarzán</small><span>${esc(f.tz)}</span>`}]:[]),{c:'en fr',h:`<span>${fraseTocable(f.en)}</span>${bOir(f.en)}`},...(f.n?[{c:'as',h:`<p>${nota(f.n)}</p>`}]:[])];
const GF=f=>['Dilo en inglés, en voz alta, aunque no salga perfecto.',...(f.tz?['Ya te entienden. ¿Y la forma correcta?']:[]),...(f.n?['Compara. Hay una nota debajo.']:[])];
const juicio=(si,no)=>`<button class="btn sec" data-x="no">${no}</button><button class="btn" data-x="si">${si}</button>`;
const elige=()=>{const s=ses;return new Promise(ok=>{$$('[data-x]',D).forEach(b=>b.onclick=()=>s===ses&&ok(b.dataset.x))})};
const gira=(seg,t)=>`<div class="reloj" style="--s:${seg}s"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="16" pathLength="100"/></svg><span>${t}</span></div>`;

async function sesAsociar(l){
  const s=abrir('Asociar vocabulario');let ant=null;
  for(let i=0;i<l.length;i++){
    const w=l[i];if(ant&&w.t!=ant&&RETOS[ant]&&!S.reto[ant]){await reto(ant);if(!s.vivo)return}
    ant=w.t;avance(i,l.length);
    cu(`<div class="aso"><p class="tenue">${T[w.t].t}</p><p class="en">${esc(w.en)}</p><p class="prn"><span class="pr">${pr(w.pr)}</span>${bOir(w.en)}</p><p class="es">${esc(w.es)}</p><div class="hoja esc"><p>${escena(w)}</p></div>${gira(5,w.a||S.mis[w.k]?'Dila en voz alta y mira la escena como si estuviera pasando.':'Dila en voz alta. Fíjate en el parecido.')}<button class="lnk" data-act="mia" data-k="${w.k}">${S.mis[w.k]?'Cambiar mi escena':'Escribir la mía'}</button></div>`);
    decir(w.en);
    pie(`<button class="btn" data-x="si" disabled>La estoy viendo</button>`);
    const b=$('[data-x=si]',D);setTimeout(()=>b.disabled=false,w.a||S.mis[w.k]?3500:1200);
    await elige();if(!s.vivo)return;
    if(!S.w[w.k]?.l){S.w[w.k]={...S.w[w.k],l:1,d:diaNum()+1};km(1);paso()}guardar();
  }
  if(RETOS[ant]&&!S.reto[ant]&&T[ant].w.every(w=>S.w[w.k]?.l)){await reto(ant);if(!s.vivo)return}
  const q=ruta().filter(w=>!S.w[w.k]?.l).length;
  final('Escenas guardadas',q?`Quedan ${plural(q,'palabra','palabras')} en tu ruta. Mañana repasas estas.`:'Terminaste el vocabulario de tu ruta. Ya puedes empezar el día 1.',q?()=>sesAsociar(siguientes('l')):null);
}
async function reto(id,solo){
  const s=solo?abrir('Reto sorpresa'):ses;const r=RETOS[id];
  for(let i=0;i<r.length;i++){
    if(solo)avance(i,r.length);const[a,b,n]=r[i];
    cu(`<div class="rt"><h2>Reto sorpresa</h2><p>Sin mirar las tablas, tradúcelo en voz alta.</p><div class="ca"></div></div>`);pie('');
    await new Promise(ok=>plantilla($('.ca',D),[{c:'es fr',h:`<span>${esc(a)}</span>`},{c:'en fr',h:`<span>${esc(b)}</span>`},...(n?[{c:'as',h:`<p>${nota(n)}</p>`}]:[])],['Dilo en voz alta y desliza.','Hay una nota debajo.'],(k,f)=>{if(k==1)decir(/^(They|You|I|She) /.test(a)?a:b);if(f)ok()}));
    if(!s.vivo)return;pie(juicio('Me salió','Me faltó'));const x=await elige();if(!s.vivo)return;if(x=='si')s.ok++;
  }
  if(!S.reto[id]){S.reto[id]=1;km(5)}guardar();
  if(solo)final('Reto superado','Ya formas frases con lo que llevas.');
}
async function sesPlantilla(l,modo){
  const s=abrir(modo=='p'?'Día 1: plantilla':'Repaso');
  for(let i=0;i<l.length;i++){
    const w=l[i];avance(i,l.length);
    if(w.frase){if(await unaFrase(w,s)===null)return;continue}
    const rev=modo=='r'&&(S.w[w.k]?.l||0)>=3;
    cu('<div class="ca"></div>');pie('');
    await new Promise(ok=>plantilla($('.ca',D),filasPal(w,rev),rev?GR:GP,(k,f)=>{if(k==1)decir(w.en);if(f)ok()}));if(!s.vivo)return;
    pie(juicio('La supe','Me costó'));const x=await elige();if(!s.vivo)return;const ok=x=='si';
    const pri=modo=='p'&&!S.w[w.k]?.p;const deb=(S.w[w.k]?.d??0)<=diaNum();
    calificar(w.k,ok,pri);if(!ok)s.mal.push(w);else s.ok++;
    if(modo=='p'){if(pri){S.w[w.k].p=1;km(1);paso()}}else if(deb){km(ok?2:1);if(ok)hoy().r=(hoy().r||0)+1}
    guardar();
  }
  const q=modo=='p'?ruta().filter(w=>!S.w[w.k]?.p).length:modo=='r'?vencidas().length:0;
  final(modo=='p'?'Tanda terminada':'Repaso hecho',`Supiste ${s.ok} de ${l.length}. ${s.mal.length?'Las que costaron vuelven hoy mismo.':'Todas a la primera.'}`,q?()=>modo=='p'?sesPlantilla(siguientes('p'),'p'):repasar():null);
}
const repasar=()=>sesPlantilla(vencidas().slice(0,25),'r');
async function unaFrase(f,s){
  cu(`<div class="ca"></div>`);pie('');
  await new Promise(ok=>{const pl=plantilla($('.ca',D),filasFra(f),GF(f),(k,u)=>{if(k==(f.tz?2:1))decir(f.en);if(u)ok()})});if(!s.vivo)return null;
  pie(juicio('Me salió','Me costó'));const x=await elige();if(!s.vivo)return null;anota(f,x=='si');guardar();return x=='si';
}
async function sesTraducir(l){
  const s=abrir('Traducir en voz alta'),d=l[0].d;
  for(let i=0;i<l.length;i++){avance(i,l.length);const r=await unaFrase(l[i],s);if(r===null)return;const o=S.f[l[i].k]??={};if(!o.t){o.t=1;km(3);paso()}guardar()}
  const q=FRASES[d].filter(f=>!S.f[f.k]?.t);
  final('Frases dichas',`Te salieron ${s.ok} de ${l.length}. Basta con que se parezcan a la solución.`,q.length?()=>sesTraducir(q.slice(0,12)):null);
}

/* Grabar: palabra + silencio, igual que con una grabadora */
const marcaVoz=(x,c)=>{const o=x.frase?S.f[x.k]??={}:S.w[x.k]??={l:0,d:0};if(o[c])return false;o[c]=1;return true};
async function sesGrabar(l,que){
  const s=abrir('Grabar tu voz');avance(0,l.length);
  cu(`<div class="intro"><h2>Graba ${plural(l.length,que=='frases'?'frase':'palabra',que)}</h2><p>Cuando aparezca, léela en voz alta y clara. Después quedan unos segundos de silencio: úsalos para repasar la fila completa.</p><p>Ese silencio también se graba. Mañana será tu tiempo para repetir y traducir.</p><p class="tenue">Tus grabaciones se quedan en este dispositivo.</p></div>`);
  pie(`<button class="btn" data-x="si">${ICO.mic} Empezar a grabar</button>`);await elige();if(!s.vivo)return;
  const g=new Grabadora();s.alCerrar.push(()=>g.cerrar());
  try{await g.abrir()}catch(e){if(!s.vivo)return;
    cu(`<div class="intro"><h2>No puedo usar el micrófono</h2><p>${e.message=='no-soporta'?'Este navegador no permite grabar. En el iPhone, abre la página con Safari.':'Permite el micrófono para esta página. En el iPhone: Ajustes, Apps, Safari, Micrófono. Luego vuelve a intentarlo.'}</p></div>`);pie(`<button class="btn sec" data-act="cerrar">Volver</button>`);return}
  if(!s.vivo){g.cerrar();return}
  let hechas=0;
  for(let i=0;i<l.length;i++){
    const x=l[i],seg=x.frase?4.5+x.en.split(' ').length*.45:5.5;let rep=0,quiere;
    do{
      quiere='';avance(i,l.length);
      cu(`<div class="gra"><p class="rec"><i></i>Grabando</p><p class="en ${x.frase?'fr':''}">${x.frase?fraseTocable(x.en):esc(x.en)}</p>${x.frase?'':`<p class="prn"><span class="pr">${pr(x.pr)}</span></p>`}<div class="niv" aria-hidden="true"><i></i></div>${gira(seg,'Léela ya. Luego repasa la fila en silencio.')}<div class="hoja esc"><p class="es">${esc(x.es)}</p>${x.frase?'':`<p>${escena(x)}</p>`}</div></div>`);
      pie(`<button class="btn sec" data-p="pausa">${ICO.pausa} Pausa</button><button class="btn sec" data-p="otra">Repetir</button>`);
      $$('[data-p]',D).forEach(b=>b.onclick=()=>quiere=b.dataset.p);
      g.empezar();const t0=performance.now();let max=0,mide=false;const nv=$('.niv i',D);
      while(s.vivo&&!quiere&&performance.now()-t0<seg*1000){const v=g.nivel();if(v!==null){mide=true;max=Math.max(max,v);nv.style.transform=`scaleX(${Math.min(1,v*2.5)})`}await espera(60)}
      const b=await g.parar();if(!s.vivo)return;
      if(quiere=='pausa'){cu(`<div class="intro"><h2>En pausa</h2><p>Sigues en «${esc(x.en)}».</p></div>`);pie(`<button class="btn" data-x="si">${ICO.sigue} Seguir</button>`);await elige();if(!s.vivo)return;continue}
      if(quiere=='otra')continue;
      if(mide&&max<.03&&rep<2){rep++;quiere='x';aviso('No te oí. Otra vez, un poco más fuerte.');continue}
      try{await voz.guarda(x.k,b)}catch{aviso('No pude guardar la grabación. Revisa el espacio del teléfono.');cerrar();return}
      hechas++;if(marcaVoz(x,'g')){km(x.frase?2:1);paso()}guardar();
    }while(quiere);
  }
  g.cerrar();
  const q=l[0].frase?FRASES[l[0].d].filter(f=>!S.f[f.k]?.g).slice(0,12):ruta().filter(w=>!S.w[w.k]?.g).slice(0,15);
  final('Grabación guardada',`${plural(hechas,'pista','pistas')} con tu voz.`,q.length?()=>sesGrabar(q,que):null);
}

let fuente='mia';
async function sonar(x,s){ // devuelve true si sonó tu voz (que ya trae el silencio)
  if(fuente=='mia'){const r=await tuVoz(x.k);if(!s.vivo)return;if(r)return true;if(r===false)return true}
  await decir(x.en);return false;
}
async function sesEscuchar(l){
  const s=abrir('Escuchar y traducir');avance(0,l.length);if(S.sinMic)fuente='nativa';
  const fr=l[0].frase,sin=(await Promise.all(l.map(x=>voz.lee(x.k)))).filter(x=>!x).length;if(!s.vivo)return;
  cu(`<div class="intro"><h2>Escucha, ${fr?'':'repite y '}traduce</h2><p>${fr?'Oyes la frase en inglés y la dices en español.':'Oyes la palabra, la repites en voz alta y dices qué significa.'} Tienes unos segundos antes de que baje la plantilla.</p>
  <fieldset class="opc"><legend>¿Qué voz?</legend><label><input type="radio" name="vz" value="mia" ${fuente=='mia'?'checked':''}> Mi voz${sin?` <small>(${sin==l.length?'aún sin grabar: sonará la nativa':`${sin} sin grabar`})</small>`:''}</label><label><input type="radio" name="vz" value="nativa" ${fuente!='mia'?'checked':''}> Voz nativa</label></fieldset>
  <label class="chk"><input type="checkbox" id="man" ${S.aj.manos?'checked':''}> Manos libres: avanza solo</label></div>`);
  pie(`<button class="btn" data-x="si">${ICO.sigue} Empezar</button>`);await elige();if(!s.vivo)return;
  fuente=$('[name=vz]:checked',D).value;S.aj.manos=$('#man',D).checked;desbloquear();
  for(let i=0;i<l.length;i++){
    const x=l[i];avance(i,l.length);
    cu(`<div class="ca"></div>`);pie(`<button class="btn sec" data-x="ver">Descubrir ya</button>`);
    let pl;const abre=new Promise(ok=>{pl=plantilla($('.ca',D),[{c:'oye',h:`${ICO.oir}<span>${fr?'¿Qué dice?':'Repite y traduce'}</span>`},...(fr?filasFra({...x,tz:''}).slice(0,3):filasPal(x))],[fr?'Dilo en español antes de que baje la plantilla.':'Repítela y di qué significa.'],()=>ok())});
    const seg=fr?3+x.es.split(' ').length*.35:5;
    const solo=(async()=>{const t0=performance.now(),mia=await sonar(x,s);if(!s.vivo)return;const falta=mia?(fr?1.5:0):seg;const g=$('.pl-g',D);if(g&&falta)g.insertAdjacentHTML('afterend',`<span class="hilo" style="--s:${falta}s"></span>`);await espera(falta*1000)})();
    await Promise.race([solo,abre,elige()]);if(!s.vivo)return;callar();pl.todo();
    pie(juicio(fr?'La entendí':'La supe','Anotar'));
    const r=await Promise.race([elige(),...(S.aj.manos?[espera(fr?6000:4500).then(()=>'auto')]:[])]);if(!s.vivo)return;
    if(r=='no'){if(!fr)calificar(x.k,false);anota(x,false)}else s.ok++;
    if(marcaVoz(x,'o')){km(fr?3:2);paso()}guardar();
  }
  const q=fr?FRASES[l[0].d].filter(f=>!S.f[f.k]?.o).slice(0,12):ruta().filter(w=>!S.w[w.k]?.o).slice(0,15);
  final('Buen oído',`Escuchaste ${plural(l.length,fr?'frase':'palabra',fr?'frases':'palabras')}.`,q.length?()=>sesEscuchar(q):null);
}

/* Dictado: vale una aproximación */
const lev=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]!=b[j-1]));p=t}}return d[b.length]};
const limpia=t=>norm(t).replace(/[’`]/g,"'").replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(Boolean);
export function comparar(real,esc_){
  const pal=real.split(/\s+/).filter(p=>limpia(p).length),a=pal.map(p=>limpia(p).join('')),b=limpia(esc_),sim=(x,y)=>1-lev(x,y)/Math.max(x.length,y.length);
  const n=a.length,m=b.length,M=[...Array(n+1)].map(()=>Array(m+1).fill(0));
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){const q=sim(a[i-1],b[j-1]);M[i][j]=Math.max(M[i-1][j],M[i][j-1],M[i-1][j-1]+(q>=.5?q:0))}
  const r=Array(n).fill(0);let i=n,j=m;while(i&&j){const q=sim(a[i-1],b[j-1]),v=q>=.5?q:0;if(v&&Math.abs(M[i][j]-M[i-1][j-1]-v)<1e-9){r[i-1]=q;i--;j--}else if(M[i][j]==M[i-1][j])i--;else j--}
  return{pal,r,nota:n?r.reduce((x,y)=>x+y,0)/Math.max(n,m):0};
}
async function sesDictado(l){
  const s=abrir('Dictado');if(S.sinMic)fuente='nativa';let suma=0;
  for(let i=0;i<l.length;i++){
    const f=l[i];avance(i,l.length);
    cu(`<div class="dic"><h2>Escribe lo que oigas</h2><p>Vale una aproximación. No te detengas en la ortografía.</p><button class="btn sec" data-p="oir">${ICO.oir} Oír otra vez</button><label><span class="vh">Tu dictado</span><textarea rows="3" lang="en" autocapitalize="sentences" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Escribe en inglés"></textarea></label><div class="cor" aria-live="polite"></div></div>`);
    $('[data-p=oir]',D).onclick=()=>{callar();sonar(f,s)};sonar(f,s);
    pie(`<button class="btn" data-x="si">Comprobar</button>`);$('textarea',D).focus({preventScroll:true});await elige();if(!s.vivo)return;callar();
    const c=comparar(f.en,$('textarea',D).value),p=Math.round(c.nota*100);suma+=p;$('textarea',D).readOnly=true;$('textarea',D).blur();
    $('.cor',D).innerHTML=`<p class="hoja cmp">${c.pal.map((w,k)=>`<span class="${c.r[k]>=.99?'bien':c.r[k]>0?'casi':'falta'}">${esc(w)}</span>`).join(' ')}</p><p><b>${p} % de parecido.</b> ${esc(f.es)}</p><p class="ley2"><span class="bien">bien</span><span class="casi">casi</span><span class="falta">te faltó</span></p>`;
    $('.cor',D).scrollIntoView({block:'nearest'});
    anota(f,p>=60);const o=S.f[f.k]??={};if(!o.k){o.k=1;km(4);paso()}guardar();
    pie(`<button class="btn" data-x="si">Siguiente</button>`);await elige();if(!s.vivo)return;
  }
  const q=FRASES[l[0].d].filter(f=>!S.f[f.k]?.k).slice(0,12);
  final('Dictado terminado',`Parecido promedio: ${Math.round(suma/l.length)} %. Con 60 % ya vas bien.`,q.length?()=>sesDictado(q):null);
}
const mezclar=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
async function sesContra(){
  const s=abrir('Contrarreloj'),pool=TODAS.filter(w=>S.w[w.k]?.l),t0=performance.now();let n=0,cola=[];
  const tic=setInterval(()=>{const q=60-(performance.now()-t0)/1000;if(!s.vivo)return clearInterval(tic);$('.s-cab .barra i',D).style.width=Math.max(0,q/60*100)+'%';$('.cta',D).textContent=Math.max(0,Math.ceil(q))+' s'},200);s.alCerrar.push(()=>clearInterval(tic));
  const finT=espera(60000).then(()=>'fin');
  while(s.vivo){
    if(!cola.length)cola=mezclar(pool);const w=cola.pop(),es1=w.es,op=[w];
    for(const x of mezclar(TODAS.filter(x=>T[x.t].s==T[w.t].s&&x.es!=es1&&x.en!=w.en)))if(op.length<4&&!op.some(o=>o.es==x.es))op.push(x);
    cu(`<div class="con"><p class="en">${esc(w.en)}</p><div class="ops">${mezclar(op).map(o=>`<button class="btn sec" data-x="${o.k}">${esc(o.es)}</button>`).join('')}</div><p class="tenue">${plural(n,'acierto','aciertos')}</p></div>`);pie('');
    const r=await Promise.race([elige(),finT]);if(!s.vivo)return;if(r=='fin')break;
    if(r==w.k)n++;else{s.mal.push(w);S.pend[w.k]=1}
    const b=$(`[data-x="${r}"]`,D),c=$(`[data-x="${w.k}"]`,D);c.classList.add('bien');if(r!=w.k)b.classList.add('mal');await espera(r==w.k?180:900);if(!s.vivo)return;
    if(performance.now()-t0>6e4)break;
  }
  clearInterval(tic);const rec=n>S.rec;if(rec)S.rec=n;km(Math.min(20,n));
  final(plural(n,'acierto','aciertos'),rec?'Es tu nuevo récord.':`Tu récord sigue en ${S.rec}.`,sesContra);
}

/* ───────── Ventanas pequeñas ───────── */
function ventana(h,alListo){
  const d=document.createElement('dialog');d.className='ven';d.innerHTML=h;document.body.append(d);d.onclose=()=>d.remove();d.onclick=e=>{if(e.target===d)d.close()};
  d.showModal();$$('[data-v]',d).forEach(b=>b.onclick=()=>{const v=b.dataset.v;if(v!='no')alListo?.(d);d.close()});return d;
}
const ver=k=>{const w=P[k];ventana(`<p class="en">${esc(w.en)}</p><p class="prn"><span class="pr">${pr(w.pr)}</span>${bOir(w.en)}</p><p class="es">${esc(w.es)}</p><p class="ecs">${escena(w)}</p><div class="acc"><button class="btn sec" data-act="mia" data-k="${k}">${S.mis[k]?'Cambiar mi escena':'Escribir la mía'}</button><button class="btn" data-v="no">Cerrar</button></div>`)};
const mia=k=>{const w=P[k];ventana(`<h2>Tu escena para «${esc(w.en)}»</h2><p>Une <b class="e">${esc(w.es)}</b> con algo que suene como <span class="pr">${pr(w.pr)}</span>. Cuanto más absurda, mejor.</p><textarea rows="4" aria-label="Tu escena">${esc(S.mis[k]||'')}</textarea><div class="acc"><button class="btn sec" data-v="no">Cancelar</button><button class="btn" data-v="si">Guardar mi escena</button></div>`,d=>{const t=$('textarea',d).value.trim();if(t)S.mis[k]=t.slice(0,400);else delete S.mis[k];guardar();
  $$('dialog.ven').forEach(x=>x!==d&&x.close());const e=ses&&$('.aso .esc p',D);if(e)e.innerHTML=escena(w);if(!ses)pintar(false);aviso(t?'Escena guardada':'Vuelve la escena original')})};

/* ───────── Acciones ───────── */
const ACT={
  decir:d=>decir(d.t),ver:d=>ver(d.k),mia:d=>mia(d.k),cerrar:()=>cerrar(),
  tarea:d=>etapa(d.e).ta[d.i].ir(),repasar,pend:()=>sesPlantilla(pendientes().slice(0,25),'x'),contra:sesContra,
  filtro:d=>{filtro=d.s;$('#res').innerHTML=listaTablas();$('[aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'})},
  mesa:d=>{const w=T[d.t].w;({asociar:()=>sesAsociar(w),plantilla:()=>sesPlantilla(w,'p'),grabar:()=>sesGrabar(w,'palabras'),escuchar:()=>sesEscuchar(w),reto:()=>reto(d.t,true)})[d.m]()},
  leida:d=>{if(!S.lec[d.k]){S.lec[d.k]=1;km(5);paso();medallas();guardar()}location.hash='#/'},
  voltear:(d,b)=>{b.classList.add('vuelta');b.innerHTML=`${esc(d.b)}`},
  sinmic:()=>{S.sinMic=!S.sinMic;guardar();pintar(false)},
  async exportar(){const n=`inverosimil-${new Date().toISOString().slice(0,10)}.json`,f=new File([JSON.stringify(S)],n,{type:'application/json'});
    if(navigator.canShare?.({files:[f]})&&/iPhone|iPad|Android/.test(navigator.userAgent)){try{await navigator.share({files:[f]});return}catch(e){if(e.name=='AbortError')return}}
    const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},
  importar:()=>$('#arch').click(),
  borrar:()=>ventana(`<h2>¿Borrar todo?</h2><p>Se pierden tu progreso, tus escenas y tus grabaciones en este dispositivo. No se puede deshacer.</p><div class="acc"><button class="btn sec" data-v="no">Conservar</button><button class="btn pel" data-v="si">Borrar todo</button></div>`,()=>{borrarTodo();voz.borra().catch(()=>{});pintar();aviso('Todo borrado')})
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)ACT[b.dataset.act]?.(b.dataset,b)});
document.addEventListener('input',e=>{if(e.target.id=='q'){buscaTxt=e.target.value;$('#res').innerHTML=listaTablas()}});
document.addEventListener('change',async e=>{
  const k=e.target.dataset?.aj;if(k){S.aj[k]=k=='meta'||k=='vel'?+e.target.value:e.target.value;guardar();if(k=='voz'||k=='vel')decir('Hello, nice to meet you.');else pintar(false)}
  if(e.target.id=='arch'&&e.target.files[0]){const t=await e.target.files[0].text();ventana('<h2>¿Cargar esta copia?</h2><p>Reemplaza el progreso que hay en este dispositivo.</p><div class="acc"><button class="btn sec" data-v="no">Cancelar</button><button class="btn" data-v="si">Cargar copia</button></div>',()=>{try{importar(t);pintar();aviso('Copia cargada')}catch{aviso('Ese archivo no es una copia de Inverosímil')}});e.target.value=''}
});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&ses&&!$('dialog[open]'))cerrar()});
addEventListener('hashchange',()=>{cerrar(true);pintar()});
addEventListener('sin-espacio',()=>aviso('El teléfono no deja guardar el progreso. Libera espacio o sal del modo privado.'));

/* Tiempo de práctica: solo cuenta en sesión o lectura, con la app visible */
let toque=Date.now();for(const ev of['pointerdown','keydown','scroll'])addEventListener(ev,()=>toque=Date.now(),{passive:true,capture:true});
setInterval(()=>{const lee=location.hash.startsWith('#/leccion');if(document.hidden||!(ses||lee))return;if(Date.now()-toque>(ses?180:90)*1000)return;
  const h=hoy();h.s+=5;if(!h.ok&&h.s>=S.aj.meta*60){h.ok=1;km(20);aviso('Cumpliste tu meta de hoy: +20 km','fiesta');medallas()}guardar()},5000);

window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{if(location.hash=='#/progreso'&&!document.activeElement?.dataset?.aj)pintar(false)});
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&!/^(localhost|127\.)/.test(location.hostname))navigator.serviceWorker.register('./sw.js');
pintar();
