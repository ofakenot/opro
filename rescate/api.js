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

/* ---------- utilidades ---------- */
async function sha(s){ const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''); }
const normName=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-zñ ]+/g,' ').replace(/\s+/g,' ').trim();
function enc(v){
  if(v===null||v===undefined) return {nullValue:null};
  if(typeof v==='boolean') return {booleanValue:v};
  if(typeof v==='number') return Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v};
  if(typeof v==='string') return {stringValue:v};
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

/* ---------- funciones ---------- */
const FN={
  async submit_record({p}){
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
  async register_volunteer({p}){
    const a=await token();
    await commit([W.set(`voluntarios/${a.uid}`,conFicha(Object.assign({},p,{uid:a.uid,actualizado:now(),red:await redDe(p)}),'voluntario'))]);
    if(p.terminos) await anotar({nombre:p.nombre,numero:p.tel,direccion:p.dir,ciudad:p.ciu,departamento:p.dep,voluntario:true,terminos:p.terminos});
    return {token:a.uid};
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
  async search_people({q}){
    const isTel=/^\d{8,}$/.test(q), k=await sha(isTel?'t:'+q:'n:'+normName(q));
    const list=await run(`busqueda/${k}`,'casos',[],20);
    return list.sort((x,y)=>String(y.ts).localeCompare(String(x.ts)));
  },
  async save_profile({p}){
    const a=await token(); const d=Object.assign({},p); delete d.auth;
    await commit([W.set(`perfiles/${a.uid}`,Object.assign(d,{uid:a.uid,actualizado:now()}))]);
    if(p.terminos) await anotar({nombre:p.nombre,numero:p.tel,direccion:p.dir,ciudad:p.ciu,departamento:p.depNombre,terminos:p.terminos});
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
  async load_profile(){ const a=await token(); return getDoc(`perfiles/${a.uid}`); },
  async load_volunteer(){ const a=await token(); return getDoc(`voluntarios/${a.uid}`); },
  async security_alerts({dep}){
    const f=[eq('aprobado',true)]; if(dep) f.push(eq('dep',dep));
    const list=await run('','seguridad',f,40);
    return list.sort((x,y)=>String(y.ts).localeCompare(String(x.ts)));
  },
  async push_subscribe({sub,tema,dep}){
    const a=await token(), id=await sha(sub.endpoint+'|'+(tema||'clima'));
    await commit([W.set(`push/${id}`,{uid:a.uid,sub,tema:tema||'clima',dep:dep||null,ts:now()})]);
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
  async is_staff(){ const a=await token(); return !!(await getDoc(`staff/${a.uid}`)); },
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
  async mi_pedido(){ return S.get()?abierto():null; },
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
  user(){ const a=S.get(); return a&&{uid:a.uid,anon:!!a.anon,email:a.email||'',name:a.name||'',photo:a.photo||''}; },
  async call(fn,args){
    if(!this.on()){ const e=new Error('sin servidor'); e.offline=true; throw e; }
    if(!FN[fn]) throw new Error('función desconocida: '+fn);
    return FN[fn](args||{});
  },
  red(){ if(this.on()) red(); },
  _sha:sha, _norm:normName
};
})();
