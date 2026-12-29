/* Rescate Paraguay — servidor en Firebase (Auth + Firestore) por REST, sin SDK:
   pesa unos KB en vez de ~180 KB, importante con 2G. Reglas en firebase/firestore.rules.
   API.call(fn,args) mantiene la misma forma que usa app.js. */
(function(){
'use strict';
const C=self.CONFIG||{}, F=C.firebase||{};
const PID=F.projectId, KEY=F.apiKey;
const ROOT=`projects/${PID}/databases/(default)/documents`;
const BASE=`https://firestore.googleapis.com/v1/${ROOT}`;
/* El panel usa otra sesión, para no pisar la de la app, y la pierde al cerrar la pestaña: da acceso a todos los datos. */
const PANEL=document.documentElement.dataset.sesion, LS=PANEL||'sospy.fb', CAJA=PANEL?sessionStorage:localStorage;
if(PANEL) try{ localStorage.removeItem(PANEL); }catch(_){}
const now=()=>new Date().toISOString();
/* con el emulador (sólo en pruebas) cambian las direcciones; en producción C.emulador no existe */
const IDT='https://identitytoolkit.googleapis.com/v1/accounts';

/* ---------- utilidades ---------- */
async function sha(s){ const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''); }
const normName=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-zñ ]+/g,' ').replace(/\s+/g,' ').trim();
function enc(v){
  if(v===null||v===undefined) return {nullValue:null};
  if(typeof v==='boolean') return {booleanValue:v};
  if(typeof v==='number') return Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v};
  if(typeof v==='string') return {stringValue:v};
  if(v instanceof Date) return {timestampValue:v.toISOString()};
  if(Array.isArray(v)) return {arrayValue:{values:v.map(enc)}};
  return {mapValue:{fields:fields(v)}};
}
function fields(o){ const f={}; for(const k in o) if(o[k]!==undefined) f[k]=enc(o[k]); return f; }
function dec(v){
  if(!v) return null;
  if('nullValue' in v) return null;
  if('booleanValue' in v) return v.booleanValue;
  if('integerValue' in v) return +v.integerValue;
  if('doubleValue' in v) return v.doubleValue;
  if('stringValue' in v) return v.stringValue;
  if('timestampValue' in v) return v.timestampValue;
  if('arrayValue' in v) return (v.arrayValue.values||[]).map(dec);
  if('mapValue' in v) return obj(v.mapValue.fields);
  return null;
}
function obj(f){ const o={}; for(const k in (f||{})) o[k]=dec(f[k]); return o; }
/* Lo que escribió otra persona puede venir roto a propósito: las listas son listas de textos y los números, números. */
const LISTAS=['sits','sitLabels','needs','vuln','sectores','recursos'], NUMS=['ppl','prio'];
function sano(o){
  for(const k of LISTAS) if(k in o) o[k]=Array.isArray(o[k])?o[k].filter(x=>typeof x==='string').slice(0,30):[];
  for(const k of NUMS) if(k in o) o[k]=Number.isFinite(o[k])?o[k]:1;
  return o;
}
const eq=(field,value)=>({fieldFilter:{field:{fieldPath:field},op:'EQUAL',value:enc(value)}});

/* ---------- sesión (anónima por defecto; Google si la persona entra) ---------- */
const S={
  get(){ try{ return JSON.parse(CAJA.getItem(LS)||'null'); }catch(_){ return null; } },
  set(a){ try{ a?CAJA.setItem(LS,JSON.stringify(a)):CAJA.removeItem(LS); }catch(_){} }
};
async function post(url,body,form){
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));
  if(!r.ok){ const e=new Error((j.error&&j.error.message)||('HTTP '+r.status)); e.status=r.status; e.code=j.error&&j.error.message; throw e; }
  return j;
}
function keep(j,extra){
  const a=Object.assign(S.get()||{},{
    uid:j.localId||j.user_id, idToken:j.idToken||j.id_token, refreshToken:j.refreshToken||j.refresh_token,
    exp:Date.now()+((+(j.expiresIn||j.expires_in)||3600)-120)*1000 },extra||{});
  S.set(a); return a;
}
let pending=null, otra=null;
/* Quien pidió ayuda sin Google y después entró con una cuenta que ya existía cambia de uid:
   se guarda la sesión anterior sólo para poder cerrar ese pedido. */
async function comoAntes(fn){
  const a=S.get(); if(!a||!a.antes) return null;
  const j=await post(`https://securetoken.googleapis.com/v1/token?key=${KEY}`,'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.antes),true);
  otra={uid:j.user_id,idToken:j.id_token};
  try{ return await fn(); }finally{ otra=null; }
}
async function token(){
  if(otra) return otra;
  const a=S.get();
  if(a&&a.idToken&&a.exp>Date.now()) return a;
  if(pending) return pending;
  pending=(async()=>{
    if(a&&a.refreshToken){
      try{ return keep(await post(`https://securetoken.googleapis.com/v1/token?key=${KEY}`,
        'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.refreshToken),true)); }
      catch(e){ if(e.status!==400) throw e; S.set(null);
        // la cuenta de Google ya no existe o se cerró: no se sigue como anónimo sin avisar
        if(a.anon===false){ self.dispatchEvent(new Event('sesion-perdida')); throw new Error('SESION_PERDIDA'); } }
    }
    return keep(await post(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${KEY}`,{returnSecureToken:true}),{anon:true});
  })().finally(()=>{ pending=null; });
  return pending;
}
async function req(method,url,body){
  const a=await token();
  const r=await fetch(url,{method,cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.idToken},body:body?JSON.stringify(body):undefined});
  if(r.status===404&&method==='GET') return null;
  const j=await r.json().catch(()=>({}));
  if(!r.ok){ const e=new Error((j.error&&j.error.message)||('HTTP '+r.status)); e.status=r.status; throw e; }
  return j;
}
const getDoc=async p=>{ const d=await req('GET',`${BASE}/${p}`); return d?obj(d.fields):null; };
/* un voluntario no puede volver a poner "recibido" (lo impiden las reglas): cuando avisa que no puede ir
   queda por:'libre', que se lee como un pedido sin nadie a cargo */
const libre=d=>d&&d.estado==='en_atencion'&&d.por==='libre'?Object.assign({},d,{estado:'recibido'}):d;
const VOY_MS=2*3600e3;   // pasado ese tiempo sin novedades, otro voluntario puede tomarlo
const commit=writes=>req('POST',`${BASE}:commit`,{writes});
const W={
  create:(p,data)=>({update:{name:`${ROOT}/${p}`,fields:fields(data)},currentDocument:{exists:false}}),
  set:(p,data)=>({update:{name:`${ROOT}/${p}`,fields:fields(data)}}),
  del:p=>({delete:`${ROOT}/${p}`}),
  patch:(p,data)=>({update:{name:`${ROOT}/${p}`,fields:fields(data)},updateMask:{fieldPaths:Object.keys(data)},currentDocument:{exists:true}})
};
/* saca un campo del documento al guardarlo */
const quitar=(w,campo)=>{ w.updateMask.fieldPaths.push(campo); return w; };
async function run(parent,collection,filters,lim){
  const where=filters.length===1?filters[0]:{compositeFilter:{op:'AND',filters}};
  const out=await req('POST',`${BASE}${parent?'/'+parent:''}:runQuery`,
    {structuredQuery:{from:[{collectionId:collection}],where:filters.length?where:undefined,limit:lim||50}});
  return (out||[]).filter(x=>x.document).map(x=>sano(Object.assign(obj(x.document.fields),{_id:x.document.name.split('/').pop()})));
}
const stateKey=(id,tel)=>sha(`${id}:${tel}`);
/* IP y zona aproximada de quien envía. Una página estática no conoce su propia IP:
   se consulta a GeoJS (sólo ve la IP). Mejor esfuerzo: nunca frena ni impide un pedido. */
let _red=null;
function red(){
  if(!_red) _red=(async()=>{
    const c=new AbortController(), to=setTimeout(()=>c.abort(),8000);
    try{
      const r=await fetch('https://get.geojs.io/v1/ip/geo.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal});
      if(!r.ok) throw new Error('HTTP '+r.status);
      const j=await r.json(), s=(v,n)=>v&&!/^(unknown|nil)$/i.test(v)?String(v).slice(0,n||80):null, num=v=>v!=null&&v!==''&&isFinite(v)?+v:null;
      if(!s(j.ip)) throw new Error('sin ip');
      let pais=s(j.country); try{ pais=new Intl.DisplayNames(['es'],{type:'region'}).of(j.country_code)||pais; }catch(_){}
      return {ip:s(j.ip,45),pais,paisCod:s(j.country_code,2),region:s(j.region),ciudad:s(j.city),
        lat:num(j.latitude),lon:num(j.longitude),radioKm:num(j.accuracy),proveedor:s(j.organization_name),ts:now()};
    }catch(_){ _red=null; return null; }
    finally{ clearTimeout(to); }
  })();
  return _red;
}
/* sólo si aceptó los términos que lo explican (p.terminos); espera 1,5 s como mucho */
const redDe=p=>p.terminos?Promise.race([red(),new Promise(r=>setTimeout(()=>r(null),1500))]):Promise.resolve(null);
const conFicha=(p,tipo)=>self.FICHA?Object.assign(p,{_ficha:FICHA.guardar(FICHA[tipo](p))}):p;
const firstName=n=>String(n||'').trim().split(/\s+/)[0]||'';

/* ---------- un pedido abierto por cuenta ----------
   activos/{uid} es la traba: se crea junto con el pedido y las reglas sólo dejan borrarla
   cuando ese pedido figura como ayudado. */
async function abierto(){
  const a=await token(), l=await getDoc(`activos/${a.uid}`); if(!l) return null;
  const ped=await getDoc(`pedidos/${l.id}`);
  if(ped&&ped.estado==='ayudado'){ await commit([W.del(`activos/${a.uid}`)]); return null; }   // lo cerró el equipo
  return ped;
}
async function enviarPedido(p,w){
  try{ await commit(w); return; }
  catch(e){
    if(![400,403,409].includes(e.status)) throw e;
    const ab=await abierto();
    if(ab&&ab.id===p.id) return;                                   // ya estaba enviado
    if(ab) throw Object.assign(new Error('ya hay un pedido abierto'),{status:409,activo:ab.id});
    if(await getDoc(`pedidos/${p.id}`).catch(()=>null)) return;    // enviado y ya cerrado
    await commit(w);
  }
}
/* ---------- pedidos nuevos (desde la fase 1) ----------
   users/{uid} · help_requests/{rid} + private/contact · status_by_code/{hash}
   El código no se guarda en ningún lado del servidor: sólo sha256(WhatsApp:código). */
const HORA={setToServerValue:'REQUEST_TIME'};
/* escritura con la hora del servidor en esos campos: el reloj del teléfono puede estar mal */
const conHora=(w,...campos)=>{ w.updateTransforms=campos.map(fieldPath=>Object.assign({fieldPath},HORA)); return w; };
/* mismo código escrito con espacios, en minúsculas o sin guiones */
function normCodigo(c){
  let x=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,''); if(x.length===15&&x.startsWith('PY')) x=x.slice(2);
  return /^[A-HJKMNP-Z2-9]{13}$/.test(x)?`PY-${x.slice(0,5)}-${x.slice(5,9)}-${x.slice(9)}`:null;
}
const hashEstado=(tel,codigo)=>sha(`${String(tel).replace(/\D/g,'')}:${normCodigo(codigo)}`);
/* consulta sin cuenta: no crea ninguna sesión */
async function leerPublico(p){
  const r=await fetch(`${BASE}/${p}?key=${KEY}`,{cache:'no-store'}); if(r.status===404) return null;
  if(!r.ok) throw Object.assign(new Error('HTTP '+r.status),{status:r.status});
  return obj((await r.json()).fields);
}
const estadoNuevo=d=>d&&{estado:d.status,actualizado:d.updatedAt,protocolo:d.protocol,nota:d.publicNote||''};
const perfilNuevo=(p,extra)=>Object.assign({name:p.nombre||null,phone:p.tel||null,whatsapp:p.tel||null,address:p.dir||null,city:p.ciu||null,department:p.depNombre||p.dep||null,
  reference:p.ref||null,nationality:p.nacionalidad||null,country:p.pais||null,docType:p.docTipo||null,docNumber:p.doc||null,consent:p.terminos||null},extra||{});
/* crea o corrige el perfil; createdAt se escribe una sola vez */
async function perfilW(uid,datos){
  const hay=await getDoc(`users/${uid}`), d=Object.fromEntries(Object.entries(datos).filter(([,v])=>v!=null&&v!==''));
  return hay?conHora(W.patch(`users/${uid}`,d),'updatedAt'):conHora(W.create(`users/${uid}`,d),'createdAt','updatedAt');
}
/* un documento y la hora del servidor: el reloj del teléfono puede estar mal */
async function ahora(p){ const r=(await req('POST',`${BASE}:batchGet`,{documents:[`${ROOT}/${p}`]}))[0]; return {doc:r.found?obj(r.found.fields):null,hora:Date.parse(r.readTime)}; }
const huella=tel=>sha('w:'+String(tel).replace(/\D/g,'')), huellaDoc=(tipo,n)=>sha(`i:${tipo}:${n}`);
/* mismo lugar: cuadrícula de unos 100 m con GPS, o la dirección escrita sin mayúsculas ni signos */
const huellaLugar=p=>sha(p.fuente==='gps'?`g:${p.coords.lat.toFixed(3)}:${p.coords.lon.toFixed(3)}`:'d:'+[p.dep,p.ciu,p.dir].join('|').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9|]+/g,' ').trim());
/* el contacto se abre sólo después de dejar anotado quién lo pide. Las reglas no lo entregan sin eso. */
async function anotarAcceso(rid,papel){
  const a=await token(), h=Math.floor((await ahora(`request_limits/${a.uid}`)).hora/3600e3);
  try{ await commit([conHora(W.create(`contact_access_logs/${a.uid}_${rid}_${h}`,{requestId:rid,viewerUid:a.uid,viewerRole:papel}),'viewedAt')]); }
  catch(e){ if(e.status!==409) throw e; }                         // 409: ya quedó registrado en esta hora
}
async function pedidoNuevo(p){
  const a=await token(), uid=a.uid, h=await hashEstado(p.tel,p.codigo), r=`help_requests/${p.rid}`, falta=p.desaparecido;
  /* cupo de la cuenta: 6 pedidos en 24 horas (lo hacen cumplir las reglas) */
  const doc=String(p.doc).replace(/[^0-9a-z]/gi,'').toUpperCase(), hw=await huella(p.tel), hd=await huellaDoc(p.docTipo,doc);
  const l=await ahora(`request_limits/${uid}`), c=l.doc, dia=Math.floor(l.hora/864e5), dentro=c&&Date.parse(c.windowStart)>l.hora-864e5;
  if(dentro&&c.count>=6&&c.lastRequest!==p.rid) throw Object.assign(new Error('cupo'),{status:429,motivo:'cupo'});
  const cupo=dentro?W.patch(`request_limits/${uid}`,{count:c.count+1,lastRequest:p.rid}):conHora(W.set(`request_limits/${uid}`,{count:1,lastRequest:p.rid}),'windowStart');
  /* y 10 por día con el mismo WhatsApp o documento: se suma a ciegas, nadie puede leer esos contadores */
  const suma=h=>{ const x=W.set(`request_limits/${h}_${dia}`,{lastRequest:p.rid}); x.updateMask={fieldPaths:['lastRequest']}; x.updateTransforms=[{fieldPath:'count',increment:{integerValue:'1'}}]; return x; };
  const manual=p.fuente!=='gps', at=x=>new Date(x||p.ts);
  const w=[cupo,suma(hw),suma(hd),conHora(W.create(`request_checks/${p.rid}`,{userId:uid,whatsappHash:hw,documentHash:hd,locationHash:await huellaLugar(p)}),'createdAt'),await perfilW(uid,perfilNuevo(p)),
    conHora(W.create(r,{userId:uid,protocol:p.id,type:p.sit,description:p.detalle,status:'recibido',verificationStatus:'pending',verifiedBy:null,verifiedAt:null,locationSource:p.fuente,city:p.ciu||'',department:p.dep||'',priority:p.prio,urgency:{1:'critica',2:'alta'}[p.prio]||'media',assignedTo:null,
      statusAccessHash:h,closedAt:null,situations:p.sits,needs:p.needs,waterLevel:p.agua,since:p.desde,where:p.donde,people:p.ppl,vulnerable:p.vuln,vulnerableCount:p.nvuln,
      sector:p.sector,sectors:p.sectores,volunteersOk:!!p.visibleVoluntarios,reportedAt:p.ts}),'createdAt','updatedAt'),
    conHora(W.create(r+'/private/contact',{ownerId:uid,name:p.nombre,phone:p.tel,whatsapp:p.tel,department:p.dep,city:p.ciu,address:p.dir,reference:p.ref,locationSource:p.fuente,locationVerified:false,
      location:p.coords?{lat:p.coords.lat,lon:p.coords.lon,acc:p.coords.acc,adjusted:!!p.coords.ajustada,outside:!!p.coords.fuera,at:at(p.coords.at)}:null,
      consent:p.terminos,acceptedAt:at(p.aceptos.verdad),contactConsentAt:at(p.aceptos.contacto),shareConsentAt:at(p.aceptos.compartir)}),'createdAt'),
    W.create(r+'/private/identity',{ownerId:uid,nationality:p.nacionalidad,country:p.pais,docType:p.docTipo,docNumber:doc,
      missing:falta?{name:falta.nombre,age:falta.edad,seen:falta.visto}:'no_aplica',network:await redDe(p)}),   // aparte: quien ayuda nunca lo ve
    conHora(W.create(`status_by_code/${h}`,{protocol:p.id,status:'recibido',publicNote:''}),'updatedAt')];
  try{ await commit(w); }
  catch(e){ // si la respuesta anterior se perdió, el pedido ya está y no se duplica
    if(![400,403,409].includes(e.status)) throw e;
    const d=await getDoc(r).catch(()=>null); if(!d||d.userId!==uid) throw e.status===403?Object.assign(e,{motivo:'rechazado'}):e; }
  return {hash:h};
}
async function estadoAliado(id,estado,motivo){
  const a=await token(), p=await getDoc(`public_allies/${id}`), c=`ally_agreements/${p.agreementId}`, k=await getDoc(c);
  return [W.patch(c,{log:(k.log||[]).concat({status:estado,reason:motivo,by:a.uid,at:now()})}),conHora(W.patch(`public_allies/${id}`,{status:estado}),'updatedAt')];
}
/* consulta ordenada: hace falta el índice de firebase/firestore.indexes.json */
async function consulta(padre,col,donde,orden,lim){
  const q={from:[{collectionId:col}],orderBy:[{field:{fieldPath:orden},direction:'DESCENDING'}],limit:lim}; if(donde) q.where=donde;
  const out=await req('POST',`${BASE}${padre?'/'+padre:''}:runQuery`,{structuredQuery:q});
  return (out||[]).filter(x=>x.document).map(x=>Object.assign(obj(x.document.fields),{_id:x.document.name.split('/').pop()}));
}
/* con la forma que ya usan la app y el panel */
const comoPedido=d=>sano({_id:d._id,rid:d._id,nuevo:true,id:d.protocol,uid:d.userId,estado:d.status,ts:d.createdAt,actualizado:d.updatedAt,hash:d.statusAccessHash,ciu:d.city,dep:d.department,
  prio:d.priority,sits:d.situations,sitLabels:(d.situations||[]).map(k=>((self.SOS.SITS.find(x=>x.k===k)||{}).t)).filter(Boolean),detalle:d.description,verif:d.verificationStatus||'pending',verifPor:d.verifiedBy,verifEl:d.verifiedAt,fuente:d.locationSource,nvuln:d.vulnerableCount,needs:d.needs,agua:d.waterLevel,desde:d.since,donde:d.where,ppl:d.people,vuln:(d.vulnerable||[]).filter(x=>x!=='no_aplica'),
  sector:d.sector,sectores:d.sectors,visibleVoluntarios:d.volunteersOk,asignado:d.assignedTo,asignadoNombre:d.assignedName,urgencia:d.urgency||{1:'critica',2:'alta'}[d.priority]||'media',revisado:d.firstReviewedAt,motivo:d.closeReason});
const CERRADOS=['resuelto','cerrado'];
/* si cambia algo de esto, el registro de quien ayuda vuelve a revisión (igual que en las reglas) */
const SENSIBLE=['personType','hasRuc','ruc','displayName','tradeName','orgType','activity','willDonateMoney','donation'];
const orden=x=>x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x).sort().map(k=>[k,orden(x[k])]):x===undefined?null:x;

async function clavesBusqueda(ped){ return [await sha('n:'+normName(ped.nombre)),await sha('t:'+ped.tel)]; }
/* cierra el pedido: todo o nada. Desaparece para los voluntarios y se borra el teléfono compartido. */
async function cerrar(ped,uid,key){
  const id=ped.id, t=now(), l=await getDoc(`activos/${uid}`), w=[];
  if(ped.estado!=='ayudado'){
    w.push(W.patch(`pedidos/${id}`,{estado:'ayudado',actualizado:t}),W.patch(`estados/${key}`,{estado:'ayudado',actualizado:t,por:'persona'}));
    for(const k of await clavesBusqueda(ped)) w.push(W.patch(`busqueda/${k}/casos/${id}`,{estado:'ayudado',actualizado:t}));
    if(ped.visibleVoluntarios) w.push(W.del(`publico/${id}`),W.del(`contacto/${id}`));
  }
  if(l&&l.id===id) w.push(W.del(`activos/${uid}`));
  if(w.length) await commit(w);
}

/* ---------- opro.database: una ficha corta por persona ----------
   Mejor esfuerzo: nunca frena un pedido. Sólo de quien aceptó los términos. */
async function anotar(d){
  try{
    const a=await token(), p=`opro.database/${a.uid}`, o={uid:a.uid,actualizado:now()};
    for(const k in d) if(d[k]!=null&&d[k]!=='') o[k]=typeof d[k]==='string'?d[k].slice(0,300):d[k];
    if(!await getDoc(p)) o.primeraVez=o.actualizado;
    await commit([{update:{name:`${ROOT}/${p}`,fields:fields(o)},updateMask:{fieldPaths:Object.keys(o)}}]);
  }catch(_){}
}

/* ---------- eliminar la cuenta ---------- */
const QUEDA=['id','type','ts','dep','prio','sits','sitLabel','sitLabels','needs','ppl','sector','sectorNombre','sectores'];
async function misPedidos(){ const a=await token(); return run('','pedidos',[eq('uid',a.uid)],100); }
async function borrarDatos(){
  const a=await token();
  for(const p of await misPedidos()){
    const key=await stateKey(p.id,p.tel);
    if(p.estado!=='ayudado') await cerrar(p,a.uid,key);              // sale de las listas y se borra el teléfono compartido
  }
  if(await getDoc(`activos/${a.uid}`)) await commit([W.del(`activos/${a.uid}`)]);
  for(const p of await misPedidos()){
    const w=[W.set(`pedidos/${p.id}`,Object.assign(Object.fromEntries(QUEDA.filter(k=>p[k]!==undefined).map(k=>[k,p[k]])),{estado:'ayudado',cuentaEliminada:true,actualizado:now()}))];
    for(const d of [`estados/${await stateKey(p.id,p.tel)}`,...(await clavesBusqueda(p)).map(k=>`busqueda/${k}/casos/${p.id}`)])
      if(await getDoc(d)) w.push(W.del(d));
    await commit(w);
  }
  for(const s of await run('','seguridad',[eq('uid',a.uid)],100)) await commit([W.del(`seguridad/${s._id}`)]);
  await commit(['opro.database','voluntarios','perfiles'].map(c=>W.del(`${c}/${a.uid}`)));
  return a;
}
const borrarUsuario=idToken=>post(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${KEY}`,{idToken});

/* lo que dice la sesión; sólo para la pantalla, las reglas lo verifican de verdad */
function claims(a){ try{ return JSON.parse(atob(a.idToken.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))||{}; }catch(_){ return {}; } }
/* ---------- funciones ---------- */
const FN={
  async submit_record({p}){
    if(p.type==='pedido'&&p.rid) return pedidoNuevo(p);
    const a=await token(), uid=a.uid, ts=p.ts||now();
    if(p.type==='pedido'){
      const key=await stateKey(p.id,p.tel);
      const kn=await sha('n:'+normName(p.nombre)), kt=await sha('t:'+p.tel);
      const est={uid,estado:'recibido',actualizado:ts,sector:p.sector,situacion:p.sitLabel,ts};
      const busc={uid,nombre:p.nombre,estado:'recibido',ts,dep:p.dep,organismo:p.sectorNombre,situacion:p.sitLabel,actualizado:ts};
      const lleg=now();   // el panel pide lo nuevo por "actualizado": un pedido de la fila puede llegar horas después de ts
      const w=[W.create(`pedidos/${p.id}`,conFicha(Object.assign({},p,{uid,estado:'recibido',actualizado:lleg,sent:true,red:await redDe(p)}),'pedido')),
        W.create(`estados/${key}`,est),
        W.set(`busqueda/${kn}/casos/${p.id}`,busc), W.set(`busqueda/${kt}/casos/${p.id}`,busc)];
      if(p.visibleVoluntarios){
        w.push(W.create(`publico/${p.id}`,{uid,id:p.id,nombre:firstName(p.nombre),ciu:p.ciu||'',dep:p.dep,ppl:p.ppl,needs:p.needs,sits:p.sits,vuln:p.vuln,
          ts,estado:'recibido',actualizado:lleg}));
        w.push(W.create(`contacto/${p.id}`,{uid,tel:p.tel}));
      }
      w.push(W.create(`activos/${uid}`,{uid,id:p.id,ts:lleg}));
      await enviarPedido(p,w);
      if(p.terminos) await anotar({nombre:p.nombre,numero:p.tel,direccion:p.ref,ciudad:p.ciu,departamento:p.dep,pidioAyuda:true,terminos:p.terminos});
      return {token:key};
    }
    if(p.type==='seguridad'){
      try{ await commit([W.create(`seguridad/${p.id}`,Object.assign({},p,{uid,aprobado:false,sent:true,reporta:undefined}))]); }catch(e){ if(e.status!==409) throw e; }
      return {ok:true};
    }
    throw Object.assign(new Error('tipo desconocido'),{status:400});
  },
  /* cuenta anónima: un uid real, sin formulario */
  async entrar_anonimo(){ const a=await token(); return {uid:a.uid}; },
  async estado_por_codigo({tel,codigo,hash}){
    const h=hash||await hashEstado(tel,codigo), d=estadoNuevo(await leerPublico(`status_by_code/${h}`));
    if(!d) throw Object.assign(new Error('no encontrado'),{status:404});
    return Object.assign({hash:h},d);
  },
  async mis_solicitudes(){
    const a=await token(); return (await consulta('','help_requests',eq('userId',a.uid),'createdAt',20)).map(comoPedido);
  },
  async linea_de_tiempo({rid}){
    return (await consulta(`help_requests/${rid}`,'status_history',null,'createdAt',30)).map(x=>({estado:x.status,nota:x.publicNote||'',ts:x.createdAt}));
  },
  /* guarda la cuenta con correo y contraseña: el uid no cambia y los pedidos siguen. No se manda ningún correo. */
  async cuenta_correo({correo,clave,tel}){
    const a=await token(), j=await post(`${IDT}:signUp?key=${KEY}`,{idToken:a.idToken,email:correo,password:clave,returnSecureToken:true});
    keep(j.idToken?j:Object.assign({},a,{localId:a.uid,idToken:a.idToken,refreshToken:a.refreshToken}),{anon:false,email:correo});
    const w=await perfilW(a.uid,{email:correo,whatsapp:tel,whatsappNormalized:tel,emailVerified:false,phoneVerified:false}); w.updateTransforms.push(Object.assign({fieldPath:'accountSavedAt'},HORA));
    await commit([w]).catch(()=>{}); return {uid:a.uid};          // la cuenta ya existe: estos datos no la frenan
  },
  async entrar_correo({correo,clave}){
    const j=await post(`${IDT}:signInWithPassword?key=${KEY}`,{email:correo,password:clave,returnSecureToken:true}), a=S.get();
    keep(j,{anon:false,email:correo,name:'',photo:'',antes:a&&a.anon&&a.uid!==j.localId?a.refreshToken:undefined}); return {uid:j.localId};
  },
  /* nunca dice si el correo existe */
  async olvide_clave({correo,volver}){ await post(`${IDT}:sendOobCode?key=${KEY}`,{requestType:'PASSWORD_RESET',email:correo,continueUrl:volver}).catch(e=>{ if(e.code!=='EMAIL_NOT_FOUND') throw e; }); return {ok:true}; },
  async clave_nueva({oobCode,clave}){ const j=await post(`${IDT}:resetPassword?key=${KEY}`,{oobCode,newPassword:clave}); return {email:j.email||''}; },
  async pedir_eliminacion(){
    const a=await token(); if(await getDoc(`deletion_requests/${a.uid}`)) return {ok:true};
    await commit([conHora(W.create(`deletion_requests/${a.uid}`,{uid:a.uid,status:'pending'}),'createdAt')]); return {ok:true};
  },
  async case_login({id,tel}){
    const key=await stateKey(id,tel), d=await getDoc(`estados/${key}`);
    if(!d) throw Object.assign(new Error('no encontrado'),{status:404});
    return Object.assign({token:key},d);
  },
  async case_status({id,tel,token:key}){
    return libre(await getDoc(`estados/${key||await stateKey(id,tel)}`));
  },
  /* La persona cierra su pedido. El aviso de un voluntario sólo lo saca de la lista:
     falta que la persona lo confirme. */
  async mark_helped({id,tel,token:key,por}){
    const a=await token(), t=now();
    key=key||await stateKey(id,tel);
    if(por==='voluntario'){
      await commit([W.patch(`publico/${id}`,{estado:'ayudado',actualizado:t,por}),W.patch(`estados/${key}`,{estado:'ayudado',actualizado:t,por})]);
      return {ok:true};
    }
    const ped=await getDoc(`pedidos/${id}`).catch(e=>{ if(e.status===403) return null; throw e; });
    if(ped&&ped.uid===a.uid){ await cerrar(ped,a.uid,key); return {ok:true}; }
    if(!otra&&(S.get()||{}).antes){ const r=await comoAntes(()=>FN.mark_helped({id,tel,token:key,por})); if(r) return r; }
    if(!otra) await commit([W.patch(`estados/${key}`,{estado:'ayudado',actualizado:t,por})]);   // entró con el código desde otro teléfono
    return otra?null:{ok:true};
  },
  async region_cases({dep}){
    const list=await run('','publico',[eq('dep',dep)],80);
    return list.map(libre).filter(x=>x.estado!=='ayudado').sort((x,y)=>String(y.ts).localeCompare(String(x.ts))).slice(0,40);
  },
  /* "Yo voy": el primero que lo toma se lo queda. publico/ y estados/ cambian juntos y sólo si nadie
     tocó el pedido desde que se leyó (updateTime); el teléfono no se pide si ya lo tomó otro. */
  async take_case({id}){
    const a=await token(), t=now(), lleno=()=>Object.assign(new Error('tomado'),{status:409});
    const d=await req('GET',`${BASE}/publico/${id}`); if(!d) throw Object.assign(new Error("no está"),{status:404});
    const pub=obj(d.fields);
    if(pub.estado==='ayudado'||(pub.estado==='en_atencion'&&(pub.por==='organismo'||(pub.por==='voy'&&Date.now()-Date.parse(pub.actualizado)<VOY_MS)))) throw lleno();
    try{ await commit([W.create(`accesos/${a.uid}_${id}`,{uid:a.uid,caso:id,ts:t})]); }catch(e){ if(![403,409].includes(e.status)) throw e; }
    const c=await getDoc(`contacto/${id}`);
    if(!c||!c.tel) throw Object.assign(new Error('sin contacto'),{status:404});
    const e={estado:'en_atencion',actualizado:t,por:'voy'}, w=W.patch(`publico/${id}`,e); w.currentDocument={updateTime:d.updateTime};
    try{ await commit([w,W.patch(`estados/${await stateKey(id,c.tel)}`,e)]); }
    catch(x){ if([400,409].includes(x.status)) throw lleno(); throw x; }
    return {tel:c.tel};
  },
  async release_case({id,tel}){
    const pub=await getDoc(`publico/${id}`); if(!pub||pub.estado!=='en_atencion'||pub.por!=='voy') return {ok:true};
    const e={estado:'en_atencion',actualizado:now(),por:'libre'};
    await commit([W.patch(`publico/${id}`,e),W.patch(`estados/${await stateKey(id,tel)}`,e)]);
    return {ok:true};
  },
  async volunteer_contact({id}){
    /* primero queda registrado quién pide el teléfono; sin ese registro las reglas no lo entregan */
    const a=await token(), t=now();
    try{ await commit([W.create(`accesos/${a.uid}_${id}`,{uid:a.uid,caso:id,ts:t})]); }catch(e){ if(![403,409].includes(e.status)) throw e; }
    const d=await getDoc(`contacto/${id}`);
    if(!d||!d.tel) throw Object.assign(new Error('sin contacto'),{status:404});
    const key=await stateKey(id,d.tel), pub=await getDoc(`publico/${id}`).catch(()=>null);
    const w=[];
    if(pub&&libre(pub).estado==='recibido'){
      w.push(W.patch(`publico/${id}`,{estado:'en_atencion',actualizado:t,por:'voluntario'}));
      w.push(W.patch(`estados/${key}`,{estado:'en_atencion',actualizado:t,por:'voluntario'}));
    }
    for(const x of w){ try{ await commit([x]); }catch(_){} }
    return {tel:d.tel};
  },
  /* registro anterior a la fase 1: sólo el equipo */
  async search_people({q}){
    const isTel=/^\d{8,}$/.test(q), k=await sha(isTel?'t:'+q:'n:'+normName(q));
    const list=await run(`busqueda/${k}`,'casos',[],20);
    return list.sort((x,y)=>String(y.ts).localeCompare(String(x.ts)));
  },
  async save_profile({p}){
    const a=await token();   // la foto queda sólo en el teléfono
    await commit([await perfilW(a.uid,perfilNuevo(p,{docType:p.doctipo||null,docNumber:p.ci||null,nationality:p.nac==='EX'?'extranjera':p.nac?'paraguaya':null}))]);
    return {ok:true};
  },
  /* Con Google, Firebase pide haber entrado hace poco: "credential" es una confirmación recién hecha.
     Primero se borran los datos y al final la cuenta; si algo falla se puede repetir. */
  async delete_account({credential}){
    let a=S.get();
    if(credential){
      const j=await post(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${KEY}`,
        {postBody:`id_token=${credential}&providerId=google.com`,requestUri:location.origin,returnSecureToken:true});
      if(a&&!a.anon&&a.uid!==j.localId){
        if(j.isNewUser) await borrarUsuario(j.idToken).catch(()=>{});
        throw Object.assign(new Error('otra cuenta'),{code:'OTRA_CUENTA'});
      }
      a=keep(j,{anon:false,antes:a&&(a.anon?a.refreshToken:a.antes)||undefined});
    }
    if((S.get()||{}).antes) await comoAntes(async()=>{ await borrarDatos(); await borrarUsuario(otra.idToken).catch(()=>{}); })
      .catch(e=>{ if(e.status!==400) throw e; });                   // esa sesión vieja ya no existe
    if(a){
      const u=await borrarDatos();
      await borrarUsuario(u.idToken).catch(e=>{ if(!u.anon) throw e; });
    }
    S.set(null); return {ok:true};
  },
  async load_profile(){ const a=await token(), u=await getDoc(`users/${a.uid}`);
    if(!u) return getDoc(`perfiles/${a.uid}`);                  // guardado antes de la fase 1
    const m=self.SOS.COUNTRIES.filter(c=>c.cc&&String(u.phone||'').startsWith(c.cc)).sort((x,y)=>y.cc.length-x.cc.length)[0], cc=m?m.cc:'';
    const o={nombre:u.name,telIn:u.phone?(cc==='595'?'0':'')+u.phone.slice(cc.length):null,cc,nac:u.nationality?(u.nationality==='extranjera'?'EX':'PY'):null,pais:u.country,doctipo:u.docType,ci:u.docNumber,
      dir:u.address,ciu:u.city,dep:u.department?self.SOS.slug(u.department):null,terminos:u.consent};
    return Object.fromEntries(Object.entries(o).filter(([,v])=>v!=null)); },
  /* ---------- quien quiere ayudar (fase 2) ----------
     helpers/{uid} + private/identity. Nace en revisión; sólo el administrador lo aprueba y las reglas lo hacen cumplir. */
  async ayudante(){ const a=await token(); return getDoc(`helpers/${a.uid}`); },
  async ayudante_datos(){ const a=await token(), [h,i]=await Promise.all([getDoc(`helpers/${a.uid}`),getDoc(`helpers/${a.uid}/private/identity`)]); return {h,i}; },
  async ayudante_enviar({h,i}){
    const a=await token(), p=`helpers/${a.uid}`, ya=await getDoc(p), d=Object.assign({uid:a.uid,googleEmail:a.email||'',googleName:a.name||''},h);
    const id=ya&&await getDoc(p+'/private/identity'), igual=(x,y)=>JSON.stringify(orden(x))===JSON.stringify(orden(y));
    const deId=Object.assign({ownerId:a.uid},i), mismo=ya&&id&&ya.status==='approved'&&SENSIBLE.every(k=>igual(ya[k],d[k]))&&Object.keys(deId).every(k=>igual(id[k],deId[k]));
    if(mismo){ const c=Object.fromEntries(Object.entries(d).filter(([k])=>k!=='uid'&&!SENSIBLE.includes(k))); await commit([conHora(W.patch(p,c),'updatedAt')]); return getDoc(p); }   // sólo cambió disponibilidad, zona o contacto
    Object.assign(d,{status:'pending_review',moneyApprovalStatus:d.willDonateMoney?'pending':'not_applicable'});
    await commit([ya?conHora(W.patch(p,d),'updatedAt','submittedAt'):conHora(W.create(p,d),'createdAt','updatedAt','submittedAt'),
      conHora(W.set(p+'/private/identity',deId),'updatedAt')]);
    return getDoc(p);
  },
  /* lo que puede ver cualquiera: sin nombre, teléfono, dirección ni ubicación */
  async pedidos_publicos({dep}){ return (await consulta('','public_requests',eq('department',dep),'createdAt',40)).filter(x=>!CERRADOS.includes(x.status))
    .map(x=>({id:x._id,publico:true,sits:[x.type],estado:x.status,ciu:x.city,dep:x.department,ts:x.createdAt})); },
  /* ya aprobado: pedidos de quienes aceptaron que los contacten. El contacto no viene acá. */
  async pedidos_ayudante({dep}){
    const ab=['recibido','en_revision','equipo_asignado','en_camino'];
    const [n,v]=await Promise.all([consulta('','help_requests',{compositeFilter:{op:'AND',filters:[eq('department',dep),eq('volunteersOk',true),
      {fieldFilter:{field:{fieldPath:'status'},op:'IN',value:enc(ab)}}]}},'createdAt',40),FN.region_cases({dep}).catch(()=>[])]);   // v: pedidos anteriores a la fase 1
    const yo=(S.get()||{}).uid;
    return n.map(comoPedido).map(({hash,uid,asignado,asignadoNombre,motivo,verifPor,...x})=>Object.assign(x,{mio:asignado===yo})).concat(v);
  },
  /* sólo la persona asignada por el equipo. Primero queda el registro; las reglas no entregan el contacto sin él. La hora sale del servidor: el reloj del teléfono puede estar mal. */
  async ver_contacto({rid}){
    await anotarAcceso(rid,'helper');
    const c=await getDoc(`help_requests/${rid}/private/contact`); if(!c||!c.phone) throw Object.assign(new Error('sin contacto'),{status:404});
    return {nombre:c.name,tel:c.phone,ref:[c.address,c.reference].filter(Boolean).join('. '),coords:c.location&&!c.location.outside?{lat:c.location.lat,lon:c.location.lon}:null};
  },
  async security_alerts({dep}){
    const f=[eq('aprobado',true)]; if(dep) f.push(eq('dep',dep));
    const list=await run('','seguridad',f,40);
    return list.sort((x,y)=>String(y.ts).localeCompare(String(x.ts)));
  },
  async push_subscribe({sub,tema,dep,hash,discreto}){
    const a=await token(), id=await sha(sub.endpoint+'|'+(tema||'clima'));
    await commit([W.set(`push/${id}`,{uid:a.uid,sub,tema:tema||'clima',dep:dep||null,ts:now(),hash,discreto:discreto||undefined})]);
    return {ok:true};
  },
  async push_unsubscribe({endpoint,temas}){
    if(!S.get()) return {ok:true};
    for(const tema of temas) await commit([W.del(`push/${await sha(endpoint+'|'+tema)}`)]).catch(()=>{});   // si no existe, la regla lo rechaza
    return {ok:true};
  },
  /* Google: la credencial de Google Identity Services se cambia por una sesión de Firebase.
     Si había sesión anónima, se vincula para no perder lo ya enviado. */
  async google_login({credential}){
    const a=S.get(), antes=a&&(a.anon?a.refreshToken:a.antes), previo=a&&a.uid, body={postBody:`id_token=${credential}&providerId=google.com`,requestUri:location.origin,returnSecureToken:true};
    const url=`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${KEY}`;
    /* vincular es un extra: si no se puede (la cuenta ya existía, la sesión anónima venció o se borró)
       se entra igual. Firebase a veces avisa el conflicto con un 200 sin idToken. */
    let j=null;
    if(a&&a.anon&&a.idToken&&a.exp>Date.now()) j=await post(url,Object.assign({idToken:a.idToken},body)).catch(e=>{ if(!e.code) throw e; return null; });
    if(!j||!j.idToken) j=await post(url,body);
    if(!j.idToken) throw Object.assign(new Error('sin sesión'),{code:j.errorMessage||'SIN_SESION'});
    const s=keep(j,{anon:false,email:j.email||'',name:j.displayName||j.fullName||'',photo:j.photoUrl||'',antes:a&&a.anon&&previo===j.localId?undefined:antes||undefined});
    return {token:s.uid,uid:s.uid,email:s.email,name:s.name,photo:s.photo};
  },
  /* panel del equipo: usuario y contraseña (Firebase Auth) */
  async staff_login({usuario,clave}){
    const email=String(usuario||'').includes('@')?usuario:`${String(usuario||'').trim().toLowerCase()}@rescate.py`;
    const j=await post(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${KEY}`,
      {email,password:clave,returnSecureToken:true});
    const a=keep(j,{anon:false,email:j.email||email,name:j.displayName||'',photo:''});
    return {uid:a.uid,email:a.email};
  },
  async sign_out(){ S.set(null); return {ok:true}; },
  /* moderación: sólo para quien figure en staff/{uid} (se agrega a mano en la consola) */
  async is_staff(){ const a=await token(); if(claims(a).role) return !!FN.rol(a); const d=a.anon?null:await getDoc(`staff/${a.uid}`); S.set(Object.assign(S.get()||{},{papel:(d||{}).role||''})); return !!d; },
  /* admin u operator: lo pone el script de scripts/equipo/ en la cuenta (las reglas lo vuelven a mirar) */
  rol(a){ a=a||S.get()||{}; const r=claims(a).role||a.papel; return ['admin','operator','auditor'].includes(r)?r:''; },
  async admin_solicitudes({desde}){
    return (await consulta('','help_requests',desde?{fieldFilter:{field:{fieldPath:'updatedAt'},op:'GREATER_THAN',value:enc(new Date(desde))}}:null,'updatedAt',200)).map(comoPedido);
  },
  async admin_contacto({rid}){ await anotarAcceso(rid,FN.rol()); const [k,i]=await Promise.all(['contact','identity'].map(x=>getDoc(`help_requests/${rid}/private/${x}`))), c=k&&Object.assign({},i,k); if(!c) throw Object.assign(new Error('sin contacto'),{status:404});
    return {nombre:c.name,tel:c.phone,dir:c.address,ref:c.reference,fuente:c.locationSource,ubicada:c.locationVerified,nacionalidad:c.nationality,pais:c.country,docTipo:c.docType,doc:c.docNumber,red:c.network,
      coords:c.location&&{lat:c.location.lat,lon:c.location.lon,acc:c.location.acc,ajustada:c.location.adjusted,fuera:c.location.outside,at:c.location.at},
      desaparecido:c.missing&&c.missing.name&&{nombre:c.missing.name,edad:c.missing.age,visto:c.missing.seen}}; },
  async admin_historial({rid}){
    const [h,n]=await Promise.all([consulta(`help_requests/${rid}`,'status_history',null,'createdAt',30),consulta(`help_requests/${rid}`,'internal_notes',null,'createdAt',30)]);
    const m=Object.fromEntries(n.map(x=>[x._id,x.note])); return h.map(x=>({estado:x.status,nota:x.publicNote||'',interna:m[x._id]||'',ts:x.createdAt}));
  },
  /* pedido, historial, consulta por código y vista pública cambian juntos o no cambia nada.
     La nota interna va aparte porque el dueño del pedido puede leer el historial. */
  async admin_estado({rid,estado,nota,interna,urgencia,asignado,asignadoNombre,motivo}){
    const a=await token(), d=await getDoc(`help_requests/${rid}`); if(!d) throw Object.assign(new Error('no existe'),{status:404});
    const ev=[...crypto.getRandomValues(new Uint8Array(10))].map(x=>x.toString(16).padStart(2,'0')).join(''), cierra=CERRADOS.includes(estado), r=`help_requests/${rid}`;
    const w=[conHora(W.patch(r,Object.assign({status:estado},urgencia?{urgency:urgencia}:{},asignado!==undefined?{assignedTo:asignado||null,assignedName:asignadoNombre||null}:{},cierra?{closeReason:motivo}:{closedAt:null,closeReason:null})),'updatedAt',...(cierra?['closedAt']:[]),...(d.firstReviewedAt?[]:['firstReviewedAt'])),
      conHora(W.create(`${r}/status_history/${ev}`,{status:estado,publicNote:nota||'',createdBy:a.uid}),'createdAt'),
      conHora(W.patch(`status_by_code/${d.statusAccessHash}`,{status:estado,publicNote:nota||''}),'updatedAt')];
    if(interna) w.push(conHora(W.create(`${r}/internal_notes/${ev}`,{note:interna,createdBy:a.uid}),'createdAt'));
    if(d.volunteersOk) w.push(conHora(W.set(`public_requests/${rid}`,{type:d.type,status:estado,city:d.city,department:d.department,createdAt:new Date(d.createdAt)}),'updatedAt'));
    await commit(w); return {ok:true};
  },
  /* urgencia y responsable, sin cambiar el estado: no aparece como novedad en el pedido de la persona */
  async admin_triaje({rid,urgencia,asignado,asignadoNombre}){
    const d=await getDoc(`help_requests/${rid}`); if(!d) throw Object.assign(new Error('no existe'),{status:404});
    await commit([conHora(W.patch(`help_requests/${rid}`,{urgency:urgencia,assignedTo:asignado||null,assignedName:asignadoNombre||null}),'updatedAt',...(d.firstReviewedAt?[]:['firstReviewedAt']))]); return {ok:true};
  },
  /* resultado de la llamada o el WhatsApp. Queda quién lo hizo y a qué hora. */
  async admin_verificar({rid,estado,interna}){
    const a=await token(), r=`help_requests/${rid}`, d=await getDoc(r); if(!d) throw Object.assign(new Error('no existe'),{status:404});
    const w=[conHora(W.patch(r,{verificationStatus:estado,verifiedBy:a.uid}),'verifiedAt','updatedAt',...(d.firstReviewedAt?[]:['firstReviewedAt'])),W.patch(r+'/private/contact',{locationVerified:estado==='verified'})];
    if(interna) w.push(conHora(W.create(`${r}/internal_notes/${[...crypto.getRandomValues(new Uint8Array(10))].map(x=>x.toString(16).padStart(2,'0')).join('')}`,{note:interna,createdBy:a.uid}),'createdAt'));
    await commit(w); return {ok:true,por:a.uid};
  },
  async huella({tel}){ return huella(tel); },
  /* registros de quienes quieren ayudar: sólo el administrador */
  async admin_ayudantes({desde,estado}){
    const f=estado?eq('status',estado):desde?{fieldFilter:{field:{fieldPath:'updatedAt'},op:'GREATER_THAN',value:enc(new Date(desde))}}:null;
    return consulta('','helpers',f,'updatedAt',200);
  },
  async admin_ayudante({uid}){
    const p=`helpers/${uid}`, [d,i,h,n]=await Promise.all([req('GET',`${BASE}/${p}`),getDoc(p+'/private/identity'),consulta(p,'review_history',null,'createdAt',30),consulta(p,'internal_notes',null,'createdAt',30)]);
    const m=Object.fromEntries(n.map(x=>[x._id,x.note]));
    return {h:Object.assign(obj(d.fields),{_id:uid}),v:d.updateTime,i:i||{},hist:h.map(x=>Object.assign(x,{interna:m[x._id]||''}))};
  },
  /* v: versión que miró el administrador. Si la persona cambió algo después, no se aprueba a ciegas. */
  async admin_revisar({uid,v,antes,estado,dinero,nota,interna}){
    const a=await token(), p=`helpers/${uid}`, ev=[...crypto.getRandomValues(new Uint8Array(10))].map(x=>x.toString(16).padStart(2,'0')).join('');
    const c=conHora(W.patch(p,{status:estado,moneyApprovalStatus:dinero,publicNote:nota||'',reviewedBy:a.uid}),'reviewedAt','updatedAt'); c.currentDocument={updateTime:v};
    const w=[c,conHora(W.create(`${p}/review_history/${ev}`,{fromStatus:antes,status:estado,moneyApprovalStatus:dinero,publicNote:nota||'',reviewedBy:a.uid}),'createdAt')];
    if(interna) w.push(conHora(W.create(`${p}/internal_notes/${ev}`,{note:interna,createdBy:a.uid}),'createdAt'));
    if(estado!=='approved'){                                       // si deja de estar aprobado, su nombre sale de la página Aliados en el mismo momento
      const ids=[...new Set((await run('','ally_agreements',[eq('helperUid',uid)],50)).map(x=>x.allyId))];
      for(const id of ids){ const x=await getDoc(`public_allies/${id}`); if(x&&x.status==='active') w.push(...await estadoAliado(id,'paused','El registro dejó de estar aprobado')); }
    }
    await commit(w); return {ok:true};
  },
  /* listas del equipo por fecha del servidor; con "desde" trae sólo lo nuevo */
  async admin_cola({col,campo,desde,lim}){
    return consulta('',col,desde?{fieldFilter:{field:{fieldPath:campo},op:'GREATER_THAN',value:enc(new Date(desde))}}:null,campo,lim||200);
  },
  async admin_denuncia({id,estado,nota}){ const a=await token(); await commit([conHora(W.patch(`reports/${id}`,{status:estado,resolution:nota||'',reviewedBy:a.uid}),'updatedAt')]); return {ok:true}; },
  async admin_busqueda({id,estado,nota}){ const a=await token(); await commit([conHora(W.patch(`locate_requests/${id}`,{status:estado,publicNote:nota||'',handledBy:a.uid}),'updatedAt')]); return {ok:true}; },
  async admin_exclusion({id,estado}){ const a=await token(); await commit([conHora(W.patch(`deletion_requests/${id}`,{status:estado,reviewedBy:a.uid}),'updatedAt')]); return {ok:true}; },
  async admin_bloquear({clave,tipo,motivo}){ const a=await token(); await commit([conHora(W.create(`blocklist/${clave}`,{kind:tipo,reason:motivo,createdBy:a.uid}),'createdAt')]); return {ok:true}; },
  async admin_desbloquear({clave}){ await commit([W.del(`blocklist/${clave}`)]); return {ok:true}; },
  async admin_asiento({d}){ const a=await token(), id=[...crypto.getRandomValues(new Uint8Array(10))].map(x=>x.toString(16).padStart(2,'0')).join('');
    await commit([conHora(W.create(`donation_ledger/${id}`,Object.assign({},d,{state:'prometido',createdBy:a.uid,updatedBy:a.uid,secondBy:null,secondAt:null})),'createdAt','updatedAt')]); return {id}; },
  async admin_asiento_mover({id,estado,nota}){ const a=await token(); await commit([conHora(W.patch(`donation_ledger/${id}`,Object.assign({state:estado,updatedBy:a.uid},nota!=null?{note:nota}:{})),'updatedAt')]); return {ok:true}; },
  async admin_asiento_firmar({id}){ const a=await token(); await commit([conHora(W.patch(`donation_ledger/${id}`,{secondBy:a.uid,updatedBy:a.uid}),'secondAt','updatedAt')]); return {ok:true}; },
  async admin_publicar_resumen({rows}){ await commit([conHora(W.set('public_reports/dinero',{rows}),'publishedAt')]); return {ok:true}; },
  /* página Aliados: sin sesión, sólo lo vigente. Diez minutos de margen por si el reloj del teléfono atrasa. */
  async aliados(){
    const f=[eq('status','active'),{fieldFilter:{field:{fieldPath:'publishedUntil'},op:'GREATER_THAN',value:enc(new Date(Date.now()+6e5))}}];
    const l=await post(`${BASE}:runQuery?key=${KEY}`,{structuredQuery:{from:[{collectionId:'public_allies'}],where:{compositeFilter:{op:'AND',filters:f}},orderBy:[{field:{fieldPath:'publishedUntil'},direction:'ASCENDING'}],limit:100}});
    return (l||[]).filter(x=>x.document).map(x=>obj(x.document.fields)).map(x=>({nombre:x.displayName,cat:x.category,ciu:x.city,dep:x.department,ayuda:x.supportType,web:x.link,hasta:x.publishedUntil}));
  },
  async admin_aliados(){
    const [p,a]=await Promise.all([consulta('','public_allies',null,'updatedAt',200),consulta('','ally_agreements',null,'createdAt',300)]);
    return p.map(x=>Object.assign(x,{acuerdos:a.filter(y=>y.allyId===x._id)})).map(x=>Object.assign(x,{actual:x.acuerdos.find(y=>y._id===x.agreementId)||{}}));
  },
  /* el acuerdo (interno) y la ficha pública entran juntos o no entra ninguno */
  async admin_aliado_publicar({id,h,d}){
    const a=await token(), az=()=>[...crypto.getRandomValues(new Uint8Array(10))].map(x=>x.toString(16).padStart(2,'0')).join(''), al=id||az(), ac=az(), t=(await ahora(`helpers/${h._id}`)).hora;
    await commit([conHora(W.create(`ally_agreements/${ac}`,{allyId:al,helperUid:h._id,category:d.cat,kind:d.tipo,delivered:d.que,deliveredAt:d.cuando,ledgerId:d.asiento||null,days:d.dias,receipt:d.recibo||'',rulesAccepted:true,pharmacyChecked:!!d.farmacia,log:[],createdBy:a.uid}),'createdAt'),
      conHora(W.set(`public_allies/${al}`,{displayName:h.allyName,category:d.cat,city:h.city||'',department:h.department||'',supportType:d.ayuda,link:d.web||null,publishedUntil:new Date(t+d.dias*864e5),status:'active',agreementId:ac}),'publishedFrom','updatedAt')]); return {id:al};
  },
  async admin_aliado_estado({id,estado,motivo}){ await commit(await estadoAliado(id,estado,motivo)); return {ok:true}; },
  /* Red de ayuda: sin sesión, sólo lo vigente. Si la lista general se llena, se pide la del departamento. */
  async red({dep}){
    const trae=async col=>{ const q=ds=>post(`${BASE}:runQuery?key=${KEY}`,{structuredQuery:{from:[{collectionId:col}],where:{compositeFilter:{op:'AND',filters:(ds?[eq('department',ds)]:[]).concat([eq('status','active'),{fieldFilter:{field:{fieldPath:'visibleUntil'},op:'GREATER_THAN',value:enc(new Date(Date.now()+6e5))}}])}},orderBy:[{field:{fieldPath:'visibleUntil'},direction:'ASCENDING'}],limit:100}});
      const l=((await q(dep))||[]).filter(x=>x.document); return l.map(x=>{ const d=obj(x.document.fields); return {id:x.document.name.split('/').pop(),col,nombre:d.name,cat:d.category,serv:d.services,ciu:d.city,dep:d.department,dir:d.address,tel:d.phone,wa:d.whatsapp,hora:d.hours,gratis:d.isFree,quien:d.eligibility,fuente:d.sourceUrl,lat:d.lat,lng:d.lng,visto:d.verifiedAt,hasta:d.visibleUntil}; }); };
    const [p,o]=await Promise.all(['help_points','organizations'].map(trae)); return {puntos:p,orgs:o,llena:p.length>=100||o.length>=100};
  },
  /* tres por día y por cuenta */
  async red_sugerir({tipo,col,id,nombre,ciudad,texto,fuente}){
    const a=await token(), h=new Date((await ahora(`users/${a.uid}`)).hora), f=h.getUTCFullYear()*10000+(h.getUTCMonth()+1)*100+h.getUTCDate();
    for(let n=1;n<=3;n++){
      try{ await commit([conHora(W.create(`directory_suggestions/${a.uid}_${f}_${n}`,{uid:a.uid,kind:tipo,targetCol:col||null,targetId:id||null,name:nombre,city:ciudad||'',text:texto,source:fuente||'',status:'pending'}),'createdAt','updatedAt')]); return {ok:true}; }
      catch(e){ if(e.status!==409) throw e; }
    }
    throw new Error('LIMITE');
  },
  async admin_red(){
    const [p,o,s]=await Promise.all([consulta('','help_points',null,'updatedAt',300),consulta('','organizations',null,'updatedAt',300),consulta('','directory_suggestions',null,'createdAt',200)]);
    return {l:p.map(x=>Object.assign(x,{col:'help_points'})).concat(o.map(x=>Object.assign(x,{col:'organizations'}))),s};
  },
  /* publicar es confirmar: quién, cuándo y hasta cuándo se muestra (90 días o la fecha de cierre) */
  async admin_red_guardar({col,id,d,publicar,hasta}){
    const a=await token(), x=id||[...crypto.getRandomValues(new Uint8Array(10))].map(b=>b.toString(16).padStart(2,'0')).join(''), t=(await ahora(`${col}/${x}`)).hora, tope=t+90*864e5;
    const c={name:d.name,category:d.category,services:d.services||null,city:d.city,department:d.department,address:d.address||null,phone:d.phone||null,whatsapp:d.whatsapp||null,hours:d.hours||null,isFree:d.isFree==null?null:d.isFree,eligibility:d.eligibility||null,
      sourceUrl:d.sourceUrl,lat:d.lat==null?null:d.lat,lng:d.lng==null?null:d.lng,temporary:!!d.temporary,status:publicar?'active':'inactive',verifiedBy:publicar?a.uid:null,visibleUntil:publicar?new Date(hasta?Math.min(hasta,tope):tope):null};
    if(!publicar) c.verifiedAt=null;
    await commit([publicar?conHora(W.set(`${col}/${x}`,c),'verifiedAt','updatedAt'):conHora(W.set(`${col}/${x}`,c),'updatedAt')]); return {id:x};
  },
  async admin_red_ocultar({col,id}){ await commit([conHora(W.patch(`${col}/${id}`,{status:'inactive'}),'updatedAt')]); return {ok:true}; },
  async admin_sugerencia({id,estado,nota}){ const a=await token(); await commit([conHora(W.patch(`directory_suggestions/${id}`,{status:estado,resolution:nota||'',reviewedBy:a.uid}),'updatedAt')]); return {ok:true}; },
  async resumen_dinero(){ return leerPublico('public_reports/dinero'); },
  /* quien pidió ayuda: confirma, califica, denuncia. El estado lo cambia el equipo. */
  async opinion({rid}){ return getDoc(`feedback/${rid}`); },
  async opinar({rid,recibida,nota,comentario}){ const a=await token(), p=await getDoc(`help_requests/${rid}`);
    await commit([conHora(W.set(`feedback/${rid}`,{ownerId:a.uid,received:recibida,rating:nota||null,comment:comentario||'',helperUid:p.assignedTo||null}),'updatedAt')]); return {ok:true}; },
  async denunciar({rid,tipo,motivo,texto}){ const a=await token();
    try{ await commit([conHora(W.create(`reports/${a.uid}_${rid}`,{uid:a.uid,kind:tipo,requestId:rid,reason:motivo,text:texto||'',status:'pending'}),'createdAt','updatedAt')]); }catch(e){ if(e.status!==409) throw e; }
    return {ok:true}; },
  /* localizar a un conocido: lo busca el equipo y responde sólo si esa persona acepta */
  async localizar({id,persona,personaTel,relacion,lugar,nombre,tel}){ const a=await token();
    await commit([conHora(W.create(`locate_requests/${id}`,{uid:a.uid,person:persona,personPhone:personaTel||null,relation:relacion||'',lastPlace:lugar||'',name:nombre,phone:tel,status:'pending',publicNote:''}),'createdAt','updatedAt')]); return {ok:true}; },
  async mis_busquedas(){ const a=await token(); return run('','locate_requests',[eq('uid',a.uid)],10); },
  async admin_vistas({rid}){ return run('','contact_access_logs',[eq('requestId',rid)],50); },
  async pending_security(){ return run('','seguridad',[eq('aprobado',false)],30); },
  /* panel del equipo */
  async admin_list({col,dep,estado,lim}){
    const f=[]; if(dep) f.push(eq('dep',dep)); if(estado) f.push(eq('estado',estado));
    if(col==='seguridad'&&estado==null&&!dep) f.length=0;
    return run('',col,f,lim||100);
  },
  /* lo más reciente primero; con "desde" trae sólo lo que cambió (cuida la cuota de lecturas) */
  async admin_sync({col,campo,desde,lim}){
    const f=campo||'actualizado', q={from:[{collectionId:col}],orderBy:[{field:{fieldPath:f},direction:'DESCENDING'}],limit:lim||500};
    if(desde) q.where={fieldFilter:{field:{fieldPath:f},op:'GREATER_THAN',value:enc(desde)}};
    const out=await req('POST',`${BASE}:runQuery`,{structuredQuery:q});
    return (out||[]).filter(x=>x.document).map(x=>sano(Object.assign(obj(x.document.fields),{_id:x.document.name.split('/').pop()})));
  },
  /* el pedido abierto de esta cuenta, para seguirlo desde cualquier teléfono */
  async mi_pedido(){ if(!S.get()) return null;
    const p=(await FN.mis_solicitudes()).find(x=>!CERRADOS.includes(x.estado)); return p||abierto(); },
  /* un voluntario avisó que ayudó y la persona dice que no: vuelve a la lista */
  async reopen({id,tel}){
    const a=await token(), t=now(), ped=await getDoc(`pedidos/${id}`).catch(()=>null);
    if(!ped||ped.uid!==a.uid){ if(!otra&&(S.get()||{}).antes) return comoAntes(()=>FN.reopen({id,tel})); throw Object.assign(new Error('no es tu pedido'),{status:403}); }
    const w=[W.patch(`estados/${await stateKey(id,tel)}`,{estado:'recibido',actualizado:t,por:'persona'})];
    if(ped.visibleVoluntarios) w.push(W.patch(`publico/${id}`,{estado:'recibido',actualizado:t,por:'persona'}));
    await commit(w); return {ok:true};
  },
  async admin_case({id}){ return getDoc(`pedidos/${id}`); },
  async admin_update({id,estado}){
    const t=now(), ped=await getDoc(`pedidos/${id}`);
    if(!ped) throw Object.assign(new Error('no existe'),{status:404});
    const key=await stateKey(id,ped.tel), kn=await sha('n:'+normName(ped.nombre)), kt=await sha('t:'+ped.tel);
    const w=[W.patch(`pedidos/${id}`,{estado,actualizado:t}),W.patch(`estados/${key}`,{estado,actualizado:t,por:'organismo'}),
      W.patch(`busqueda/${kn}/casos/${id}`,{estado,actualizado:t}),W.patch(`busqueda/${kt}/casos/${id}`,{estado,actualizado:t})];
    if(ped.visibleVoluntarios) w.push(W.patch(`publico/${id}`,{estado,actualizado:t,por:'organismo'}));
    await commit([w.shift()]);                                  // si el pedido no se guarda, el panel lo tiene que saber
    if(estado==='ayudado') w.push(W.del(`activos/${ped.uid}`));   // puede volver a pedir ayuda
    for(const x of w){ try{ await commit([x]); }catch(_){} }
    return {ok:true};
  },
  async moderate_security({id,ok}){
    await commit([ok?quitar(W.patch(`seguridad/${id}`,{aprobado:true,revisado:now()}),'reporta'):{delete:`${ROOT}/seguridad/${id}`}]);
    return {ok:true};
  }
};

self.API={
  on(){ return !!(PID&&KEY); },
  user(){ const a=S.get(); return a&&{uid:a.uid,prov:(claims(a).firebase||{}).sign_in_provider||'',anon:!!a.anon,email:a.email||'',name:a.name||'',photo:a.photo||''}; },
  async call(fn,args){
    if(!this.on()){ const e=new Error('sin servidor'); e.offline=true; throw e; }
    if(!FN[fn]) throw new Error('función desconocida: '+fn);
    return FN[fn](args||{});
  },
  rol(){ return S.get()?FN.rol():''; },
  red(){ if(this.on()) red(); },
  _sha:sha, _norm:normName, codigo:normCodigo
};
})();
