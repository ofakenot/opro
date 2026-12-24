if(self.top!==self.self){ document.documentElement.hidden=true; throw new Error('el panel no se abre dentro de otra página'); }
(function(){
'use strict';
const D=self.SOS, $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=v=>String(v==null?'':v).replace(/[&<>"'`=\/]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;','=':'&#61;','/':'&#47;'}[c]));
const app=$('#app');
const ESTADOS={recibido:'Recibido',derivado:'Derivado',en_atencion:'En atención',ayudado:'Ayudado'};
const SEGT={robo:'Robo o asalto',violencia:'Violencia',abuso:'Abuso o acoso',accidente:'Accidente de tránsito',otro:'Otro hecho'};
const S={tab:'pedidos',dep:'',estado:'',rec:'',srv:'',q:'',data:{},full:0,seq:0};
const F=self.FICHA;
function ago(ts){ const t=Date.parse(ts); if(!t) return '';
  const m=Math.max(0,Math.round((Date.now()-t)/60000));
  if(m<1) return 'recién'; if(m<60) return 'hace '+m+' min';
  const h=Math.round(m/60); if(h<24) return 'hace '+h+' h';
  const d=Math.round(h/24); return 'hace '+d+(d===1?' día':' días'); }
const fecha=ts=>{ const d=new Date(ts); return isNaN(d)?'':d.toLocaleString('es-PY',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}); };
const prio=p=>p===1?'<span class="pill p1">Máxima</span>':p===2?'<span class="pill p2">Alta</span>':'<span class="pill p3">Normal</span>';
const estadoPill=(e,dudoso)=>dudoso?'<span class="pill p2">Falta confirmar</span>':e==='ayudado'?'<span class="pill ok">Ayudado</span>':`<span class="pill ${e==='en_atencion'?'p2':'p3'}">${esc(ESTADOS[e]||e||'—')}</span>`;

/* ---------- acceso: usuario y contraseña ---------- */
function loginView(msg,uid){
  app.innerHTML=`<div class="login"><img src="icons/logo.png" alt=""><h1>Panel del equipo</h1>`+
    `<p class="sub">Entrá con tu usuario.</p>`+
    `<form id="f" style="margin-top:20px;display:grid;gap:10px;text-align:left">`+
    `<input id="u" autocomplete="username" autocapitalize="none" placeholder="Usuario" required>`+
    `<input id="p" type="password" autocomplete="current-password" placeholder="Contraseña" required>`+
    `<button class="btn" type="submit" style="width:100%">Entrar</button></form>`+
    (msg?`<p class="note">${msg}</p>`:'')+(uid?`<p class="note">Falta habilitar esta cuenta: creá en Firestore el documento <code>staff/${esc(uid)}</code> con el campo <code>nombre</code>.</p>`:'')+
    `</div>`;
  $('#f').onsubmit=async e=>{
    e.preventDefault();
    const b=$('#f button'); b.disabled=true; b.textContent='Entrando…';
    try{ const r=await API.call('staff_login',{usuario:$('#u').value,clave:$('#p').value}); start(r); }
    catch(err){ loginView(/PASSWORD|EMAIL|INVALID|CREDENTIAL/i.test(err.message||'')?'Usuario o contraseña incorrectos.'
      :/TOO_MANY/i.test(err.message||'')?'Demasiados intentos. Esperá unos minutos.':'No pudimos entrar. Probá de nuevo.'); }
  };
}
async function start(user){
  let staff=false;
  try{ staff=await API.call('is_staff'); }catch(_){}
  const u=API.user()||user||{};
  if(!staff){ await API.call('sign_out').catch(()=>{}); loginView('Esta cuenta todavía no tiene acceso al panel.',u.uid); return; }
  $('#who').innerHTML=`${esc(u.email||'')} · <button class="mut" id="out">Salir</button>`;
  $('#out').onclick=async()=>{ await API.call('sign_out'); location.reload(); };
  render(); load();
}

/* ---------- datos ----------
   Al abrir trae todo; después sólo lo que cambió, para no gastar la cuota diaria de lecturas. */
const COLS={pedidos:'actualizado',publico:'actualizado',voluntarios:'actualizado',accesos:'ts'};
const TOPE=500, MEDIA_HORA=1800000;
async function sync(full){
  if(!S.full||Date.now()-S.full>MEDIA_HORA) full=true;
  const inicio=Date.now();
  await Promise.all(Object.entries(COLS).map(async([col,campo])=>{
    const old=S.data[col]||{};
    // una hora de margen: la fecha la pone el teléfono y puede estar atrasada
    const ult=Object.values(old).reduce((m,x)=>x[campo]>m?x[campo]:m,''), t=Math.min(Date.parse(ult)||0,Date.now());
    const inc=!full&&t>0, l=await API.call('admin_sync',{col,campo,lim:TOPE,desde:inc?new Date(t-3600000).toISOString():null});
    const m=inc?Object.assign({},old):{}; l.forEach(x=>{ m[x._id]=x; }); S.data[col]=m;
    if(!inc) S.tope=Object.assign(S.tope||{},{[col]:l.length>=TOPE});
  }));
  if(full) S.full=inicio;
}
const vals=c=>Object.values(S.data[c]||{});
/* un voluntario no puede tocar pedidos/, sólo su vista en publico/: vale el cambio más nuevo */
function pedidos(){ return vals('pedidos').map(p=>{ const u=(S.data.publico||{})[p._id];
  return u&&String(u.actualizado)>String(p.actualizado)?Object.assign({},p,{estado:u.estado==='en_atencion'&&u.por==='libre'?'recibido':u.estado,voy:u.estado==='en_atencion'&&u.por==='voy',actualizado:u.actualizado,
    dudoso:u.estado==='ayudado'&&u.por==='voluntario'}):p; }); }   // dudoso: lo dijo el voluntario, falta que la persona confirme
const quienesContactaron=id=>[...new Set(vals('accesos').filter(a=>a.caso===id).map(a=>a.uid))].map(u=>(S.data.voluntarios||{})[u]).filter(Boolean);
const casosDe=uid=>[...new Set(vals('accesos').filter(a=>a.uid===uid).map(a=>a.caso))];

/* ---------- panel ---------- */
const TABS=[['pedidos','Piden ayuda'],['voluntarios','Quieren ayudar'],['seguridad','Seguridad'],['revisar','Para revisar']];
const sel=(id,todos,ops,v)=>`<select id="${id}" aria-label="${esc(todos)}"><option value="">${esc(todos)}</option>${ops.map(([k,n])=>`<option value="${esc(k)}"${v===k?' selected':''}>${esc(n)}</option>`).join('')}</select>`;
function render(){
  const deps=D.DEPS.map(d=>[d.n,d.n]).sort((a,b)=>a[1].localeCompare(b[1])), t=S.tab;
  app.innerHTML=`<h1>${t==='pedidos'?'Personas que piden ayuda':t==='voluntarios'?'Personas que quieren ayudar':t==='seguridad'?'Reportes de seguridad':'Reportes para revisar'}</h1><p class="sub" id="upd"></p>`+
    `<div class="tabs">`+TABS.map(([k,n])=>`<button data-t="${k}" class="${t===k?'on '+(k==='pedidos'?'ped':''):''}">${n}</button>`).join('')+
      `<button class="o btn" id="reload" style="margin-left:auto">Actualizar</button></div>`+
    `<div class="kpis" id="kpis"></div>`+
    `<div class="filters">`+(t==='revisar'?'':sel('fdep','Todos los departamentos',deps,S.dep))+
      (t==='pedidos'?sel('festado','Todos los estados',Object.entries(ESTADOS),S.estado):'')+
      (t==='pedidos'?sel('fsrv','Todos los servicios',Object.entries(D.SECTORS).map(([k,x])=>[k,x.n]),S.srv):'')+
      (t==='voluntarios'?sel('frec','Todo lo que ofrecen',D.RECURSOS,S.rec):'')+
      `<input type="search" id="q" aria-label="Buscar" placeholder="${t==='voluntarios'?'Buscar nombre o teléfono':'Buscar nombre, código, teléfono o ciudad'}" value="${esc(S.q)}">`+
    `</div><div id="tbl"><div class="empty">Cargando…</div></div>`;
  $$('.tabs [data-t]').forEach(b=>b.onclick=()=>{ S.tab=b.dataset.t; render(); load(); });
  $('#reload').onclick=()=>load(true);
  [['#fdep','dep'],['#festado','estado'],['#frec','rec'],['#fsrv','srv']].forEach(([s,k])=>{ const e=$(s); if(e) e.onchange=()=>{ S[k]=e.value; paint(); }; });
  $('#q').oninput=e=>{ S.q=e.target.value; paint(); };
  if(listo()) paint();
}
const esSeg=()=>S.tab==='seguridad'||S.tab==='revisar';
const listo=()=>esSeg()?!!S.data[S.tab]:!!S.data.pedidos;
async function load(full){
  const n=++S.seq, tab=S.tab;
  try{
    if(esSeg()) S.data[tab]=tab==='revisar'?await API.call('pending_security'):await API.call('admin_list',{col:'seguridad',lim:200});
    else await sync(full===true);
    if(n!==S.seq) return;                       // ya se cambió de pestaña
    paint(); $('#upd').textContent='Actualizado '+fecha(new Date().toISOString());
  }catch(e){ if(n!==S.seq) return;
    if(listo()) $('#upd').textContent='No pudimos actualizar. Lo que ves puede estar atrasado.';
    else $('#tbl').innerHTML=`<div class="card empty">No pudimos cargar (${esc(e.message||'error')}).</div>`; }
}
function kpis(l){
  const k=$('#kpis'); if(!k) return; let r=[];
  if(S.tab==='pedidos'){ const ab=l.filter(p=>p.estado!=='ayudado'||p.dudoso);
    r=[['Pedidos abiertos',ab.length],['Prioridad máxima',ab.filter(p=>p.prio===1).length],['Personas en esos pedidos',ab.reduce((a,p)=>a+(+p.ppl||1),0)],['Ya ayudados',l.length-ab.length]]; }
  else if(S.tab==='voluntarios'){ const act=l.filter(v=>casosDe(v._id).length);
    r=[['Voluntarios',l.length],['Contactaron a alguien',act.length],['Con bote o 4x4',l.filter(v=>(v.recursos||[]).some(x=>x==='bote'||x==='4x4')).length],['Personal de salud',l.filter(v=>(v.recursos||[]).includes('salud')).length]]; }
  k.style.display=r.length?'':'none';
  k.innerHTML=r.map(([t,v])=>`<div class="card kpi"><b>${v}</b><span>${t}</span></div>`).join('');
}
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function match(o){
  if(S.dep&&S.tab!=='revisar'&&o.dep!==S.dep) return false;
  if(S.srv&&S.tab==='pedidos'&&!servicios(o).includes(S.srv)) return false;
  const q=norm(S.q).trim(); if(!q) return true;
  const d=q.replace(/\D/g,'');
  return norm([o.nombre,o.id,o.ciu,o.dep,o.texto,o.doc].join(' ')).includes(q)||(d.length>=4&&/^[\d\s+()-]+$/.test(q)&&String(o.tel||'').includes(d));
}
function cardPedido(p){
  const c=quienesContactaron(p._id);
  return `<button class="per" data-ped="${esc(p._id)}"><div class="top"><div><b>${esc(F.nombre(p.nombre)||(p.cuentaEliminada?'Cuenta eliminada':'Sin nombre'))}</b><br><small>${esc([p.ciu,p.dep].filter(Boolean).join(', ')||'Sin lugar')} · ${esc(ago(p.ts))}</small></div>${prio(p.prio)}</div>`+
    `<p class="lead">${esc((p.sitLabels||[p.sitLabel]).filter(Boolean).join(', '))}</p>`+
    `<p class="gente">${plural(p.ppl||1,'persona','personas')}${(p.vuln||[]).length?' · '+esc(F.lista(D.VULN,p.vuln)):''}</p>`+
    chips((p.needs||[]).map(n=>F.lista(D.NEEDS,[n])))+
    `<div class="pie">${estadoPill(p.estado,p.dudoso)}<small>${p.voy?'Un voluntario avisó que va · '+esc(ago(p.actualizado))+'<br>':''}${c.length?'Lo contactó '+esc(c.map(v=>F.nombre(v.nombre)).join(', ')):p.coords||p.cuentaEliminada?'':'Sin GPS'}</small></div></button>`;
}
function cardVol(v){
  const n=casosDe(v._id).length;
  return `<button class="per" data-vol="${esc(v._id)}"><div class="top"><div><b>${esc(F.nombre(v.nombre)||'Sin nombre')}</b><br><small>${esc([v.ciu,v.dep].filter(Boolean).join(', ')||'Zona sin indicar')}</small></div></div>`+
    chips((v.recursos||[]).length?v.recursos.map(r=>F.lista(D.RECURSOS,[r])):['Su tiempo'])+
    `<div class="pie">${n?`<span class="pill ok">Contactó a ${plural(n,'persona','personas')}</span>`:'<span class="pill p3">Disponible</span>'}<small>Se registró ${esc(ago(v.ts||v.actualizado))}</small></div></button>`;
}
const grupo=(t,l,f)=>l.length?`<h2 class="g">${t} <span>${l.length}</span></h2><div class="grid">${l.map(f).join('')}</div>`:'';
function paint(){
  const box=$('#tbl'); if(!box||!listo()) return;
  const foco=document.activeElement&&document.activeElement.dataset, fp=foco&&(foco.ped||foco.vol);
  let list=(S.tab==='pedidos'?pedidos():S.tab==='voluntarios'?vals('voluntarios'):S.data[S.tab]).filter(match);
  kpis(list);
  if(S.tab==='pedidos'&&S.estado) list=list.filter(p=>p.estado===S.estado&&!(p.dudoso&&S.estado==='ayudado'));
  if(S.tab==='voluntarios'&&S.rec) list=list.filter(v=>(v.recursos||[]).includes(S.rec));
  if(!list.length){ box.innerHTML=`<div class="card empty">${S.dep||S.q||S.estado||S.rec||S.srv?'Nadie coincide con los filtros.':S.tab==='voluntarios'?'Todavía no se registró ningún voluntario.':'Nada por acá.'}</div>`; return; }
  const aviso=S.tope&&S.tope[S.tab]?`<p class="warn">Se muestran los ${TOPE} más recientes. Hay más en el servidor.</p>`:'';
  if(S.tab==='pedidos'){
    list.sort((a,b)=>(a.prio||9)-(b.prio||9)||String(a.ts).localeCompare(String(b.ts)));   // primero lo grave, después quien más espera
    const ab=list.filter(p=>p.estado!=='ayudado'&&p.estado!=='en_atencion');
    box.innerHTML=aviso+grupo('Peligro de vida',ab.filter(p=>p.prio===1),cardPedido)+grupo('Esperan respuesta',ab.filter(p=>p.prio!==1),cardPedido)+
      grupo('En atención',list.filter(p=>p.estado==='en_atencion'),cardPedido)+grupo('Un voluntario dice que ya ayudó, falta que la persona confirme',list.filter(p=>p.dudoso),cardPedido)+
      grupo('Ya ayudados',list.filter(p=>p.estado==='ayudado'&&!p.dudoso).reverse(),cardPedido);
  }else if(S.tab==='voluntarios'){
    list.sort((a,b)=>String(b.ts).localeCompare(String(a.ts)));
    const con=v=>casosDe(v._id).length>0;
    box.innerHTML=aviso+grupo('Ya contactaron a alguien',list.filter(con),cardVol)+grupo('Disponibles',list.filter(v=>!con(v)),cardVol);
  }else{
    const rev=S.tab==='revisar';
    list.sort((a,b)=>String(b.ts).localeCompare(String(a.ts)));
    box.innerHTML=`<div class="card wrap"><table><thead><tr><th>Hecho</th><th>Lugar</th><th>Cuándo</th><th>Detalle</th><th>${rev?'Acción':'Estado'}</th></tr></thead><tbody>`+
      list.map(r=>`<tr><td>${esc(SEGT[r.tipo]||r.tipo)}</td><td>${esc([r.ciu,r.dep].filter(Boolean).join(', '))}</td>`+
        `<td class="mut">${esc(ago(r.ts))}</td><td>${esc(r.texto||'')}</td>`+
        `<td>${rev?`<button class="btn g" data-ok="${esc(r._id||r.id)}">Publicar</button> <button class="btn o" data-no="${esc(r._id||r.id)}">Descartar</button>`
          :(r.aprobado?'<span class="pill ok">Publicado</span>':'<span class="pill p3">Pendiente</span>')}</td></tr>`).join('')+`</tbody></table></div>`;
    const act=async(id,ok)=>{ await API.call('moderate_security',{id,ok}).catch(()=>{}); load(); };
    $$('[data-ok]',box).forEach(b=>b.onclick=()=>act(b.dataset.ok,true));
    $$('[data-no]',box).forEach(b=>b.onclick=()=>act(b.dataset.no,false));
  }
  $$('[data-ped]',box).forEach(b=>b.onclick=()=>verPedido(b.dataset.ped));
  $$('[data-vol]',box).forEach(b=>b.onclick=()=>verVoluntario(b.dataset.vol));
  if(fp){ const b=$$('.per',box).find(x=>x.dataset.ped===fp||x.dataset.vol===fp); if(b) b.focus({preventScroll:true}); }
}

/* ---------- ficha ---------- */
const plural=(n,a,b)=>`${+n||0} ${+n===1?a:b}`;
const chips=l=>l.length?`<div class="chips">${l.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:'';
/* una sección: título y filas etiqueta / valor, alineadas a la izquierda */
const sec=(t,f,x)=>{ f=(f||[]).filter(r=>r[1]); return f.length||x?`<section><h3>${esc(t)}</h3>${x||''}${f.length?`<dl>${f.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`:''}</section>`:''; };
const nota=x=>`<p class="nota">${esc(x)}</p>`;
function ficha(o,cab,cuerpo,acts,mapa){
  $$('.det').forEach(x=>x.remove());
  const tel=String(o.tel||'').replace(/\D/g,''), volver=document.activeElement, d=document.createElement('div'); d.className='det';
  d.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-label="Ficha" tabindex="-1"><button class="cx" id="cerrar" aria-label="Cerrar">✕</button><h2>${esc(F.nombre(o.nombre)||(o.cuentaEliminada?'Cuenta eliminada':'Sin nombre'))}</h2><p class="sub">${cab}</p>`+
    `<div class="acts">`+(tel?`<a class="btn g" href="https://wa.me/${tel}" target="_blank" rel="noopener">WhatsApp</a><a class="btn o" href="tel:+${tel}">Llamar</a>`:'')+
      (mapa?`<a class="btn o" href="${esc(mapa)}" target="_blank" rel="noopener">Ver en el mapa</a>`:'')+`</div>`+
    cuerpo+(acts?`<section><h3>Cambiar estado</h3><p class="warn" id="ferr" hidden></p><div class="acts">${acts}</div></section>`:'')+`</div>`;
  document.body.appendChild(d);
  const close=()=>{ d.remove(); document.removeEventListener('keydown',tecla); if(volver&&volver.isConnected) volver.focus({preventScroll:true}); };
  const tecla=e=>{ if(e.key==='Escape') close(); }; document.addEventListener('keydown',tecla);
  d.onclick=e=>{ if(e.target===d) close(); };
  $('#cerrar',d).onclick=close; $('.box',d).focus();
  $$('[data-ped]',d).forEach(b=>b.onclick=()=>{ close(); verPedido(b.dataset.ped); });
  $$('[data-vol]',d).forEach(b=>b.onclick=()=>{ close(); verVoluntario(b.dataset.vol); });
  return {d,close};
}
/* grupos de ficha.js, sin repetir los datos que ya van arriba como botón o etiqueta */
function grupos(g,fuera){ const o={}; g.forEach(([t,f])=>{ o[t]=f.filter(r=>!fuera.includes(r[0])); }); return o; }
const conex=(o,g)=>sec('Para verificar quién es',[...(g['Persona']||[]).filter(r=>r[0]!=='Nombre'),['WhatsApp',F.tel(o.tel)],['Código',o.id],
    ['IP',o.red?o.red.ip:'Sin registro'],['Zona de la IP',o.red?F.zonaIp(o.red):''],['Proveedor',o.red?o.red.proveedor:'']])+
  (o.red?nota('La zona de la IP es la del proveedor de internet. No sirve para ubicar a la persona.'):'');
const SERV=k=>(D.SECTORS[k]||{}).ab||k;
const servicios=p=>(p.sectores&&p.sectores.length?p.sectores:[...new Set((p.sits||[]).map(k=>(D.SITS.find(x=>x.k===k)||{}).s).filter(Boolean).concat(p.sector||[]))]);
const persona=(attr,id,n,der)=>`<button class="lin" ${attr}="${esc(id)}"><span>${esc(n)}</span>${der}</button>`;
function verPedido(id){
  const p=pedidos().find(x=>x._id===id); if(!p) return;
  const g=grupos(F.pedido(p),['Mapa','Prioridad','Situación','Necesita','Servicio que corresponde']), c=quienesContactaron(id);
  const {d,close}=ficha(p,`Pide ayuda · ${esc(p.id)} · ${esc(ago(p.ts))}<br>${prio(p.prio)} ${estadoPill(p.estado,p.dudoso)}`,
    sec('Qué está pasando',g['Emergencia'],`<p class="lead">${esc((p.sitLabels||[p.sitLabel]).filter(Boolean).join(', '))}</p>`)+
    ((p.needs||[]).length?sec('Qué necesita',[],chips(p.needs.map(n=>F.lista(D.NEEDS,[n])))):'')+
    sec('Dónde está',g['Lugar'])+sec('Quiénes son',g['Grupo'])+
    sec('Servicios que corresponden',[],chips(servicios(p).map(SERV)))+
    sec('Voluntarios que lo contactaron',[],c.length?c.map(v=>persona('data-vol',v._id,F.nombre(v.nombre),'<b>Ver ficha</b>')).join(''):nota('Ninguno todavía.'))+
    conex(p,g),
    Object.keys(ESTADOS).filter(k=>k!==p.estado||p.dudoso).map(k=>`<button class="btn ${k==='ayudado'?'g':'o'}" data-e="${k}">${ESTADOS[k]}</button>`).join(''),F.mapa(p.coords));
  $$('[data-e]',d).forEach(b=>b.onclick=async()=>{ const e=b.dataset.e, bs=$$('[data-e]',d); bs.forEach(x=>x.disabled=true); b.textContent='Guardando…';
    try{ await API.call('admin_update',{id,estado:e}); Object.assign(S.data.pedidos[id],{estado:e,actualizado:new Date().toISOString()}); close(); paint(); }
    catch(_){ bs.forEach(x=>x.disabled=false); b.textContent=ESTADOS[e]; const m=$('#ferr',d); m.hidden=false; m.textContent='No pudimos guardar el cambio. Probá de nuevo.'; } });
}
function verVoluntario(uid){
  const v=(S.data.voluntarios||{})[uid]; if(!v) return; const ps=pedidos(), cs=casosDe(uid), g=grupos(F.voluntario(v),[]);
  ficha(v,`Quiere ayudar · se registró ${esc(ago(v.ts||v.actualizado))}`,
    sec('Qué ofrece',[],chips((v.recursos||[]).length?v.recursos.map(r=>F.lista(D.RECURSOS,[r])):['Su tiempo']))+
    sec('Dónde puede ayudar',[['Departamento',v.dep||'Sin indicar'],['Ciudad',v.ciu],['Dirección',v.dir]])+
    sec('A quién contactó',[],cs.length?cs.map(c=>{ const p=ps.find(x=>x._id===c);
      return p?persona('data-ped',c,`${F.nombre(p.nombre)} · ${[p.ciu,p.dep].filter(Boolean).join(', ')}`,estadoPill(p.estado,p.dudoso)):`<p class="nota">${esc(c)}</p>`; }).join(''):nota('A nadie todavía.'))+
    conex(v,g),'');
}

/* ---------- arranque ---------- */
if(!API.on()){ app.innerHTML='<div class="login"><p class="sub">Falta la configuración del servidor.</p></div>'; }
else{ const u=API.user();
  if(u&&!u.anon) start(u); else loginView('');
  setInterval(()=>{ if(document.visibilityState==='visible'&&$('#tbl')) load(); },60000);
}
})();
