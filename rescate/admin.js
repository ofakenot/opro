if(self.top!==self.self){ document.documentElement.hidden=true; throw new Error('el panel no se abre dentro de otra página'); }
(function(){
'use strict';
const D=self.SOS, $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=v=>String(v==null?'':v).replace(/[&<>"'`=\/]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;','=':'&#61;','/':'&#47;'}[c]));
const app=$('#app');
const ESTADOS={recibido:'Recibido',derivado:'Derivado',en_atencion:'En atención',ayudado:'Ayudado'};
const NUEVOS={recibido:'Recibido',en_revision:'En revisión',equipo_asignado:'Equipo asignado',en_camino:'En camino',resuelto:'Resuelto',cerrado:'Cerrado'};   // pedidos desde la fase 1
const TODOS=Object.assign({},ESTADOS,NUEVOS), listoYa=e=>['ayudado','resuelto','cerrado'].includes(e), enCurso=e=>['en_atencion','equipo_asignado','en_camino'].includes(e);
const SEGT={robo:'Robo o asalto',violencia:'Violencia',abuso:'Abuso o acoso',accidente:'Accidente de tránsito',otro:'Otro hecho'};
const C=self.CONFIG, URG={critica:'Crítica',alta:'Alta',media:'Media',baja:'Baja'}, UN={critica:0,alta:1,media:2,baja:3}, H=3600e3;
const S={rol:'',uid:'',tab:'pedidos',dep:'',ay:'pending_review',tipo:'',din:'',estado:'',rec:'',srv:'',q:'',data:{},full:0,seq:0};
const F=self.FICHA;
/* quienes quieren ayudar (fase 2): helpers/{uid}. Sólo el administrador los ve. */
const AY={pending_review:'En revisión',needs_info:'Falta información',approved:'Aprobado',rejected:'Rechazado',suspended:'Suspendido',incomplete:'Incompleto'};
const DIN={not_applicable:'No ofrece dinero',pending:'Dinero por revisar',approved:'Dinero aprobado',rejected:'Dinero no aprobado'};
function ago(ts){ const t=Date.parse(ts); if(!t) return '';
  const m=Math.max(0,Math.round((Date.now()-t)/60000));
  if(m<1) return 'recién'; if(m<60) return 'hace '+m+' min';
  const h=Math.round(m/60); if(h<24) return 'hace '+h+' h';
  const d=Math.round(h/24); return 'hace '+d+(d===1?' día':' días'); }
const fecha=ts=>{ const d=new Date(ts); return isNaN(d)?'':d.toLocaleString('es-PY',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}); };
const prio=p=>p===1?'<span class="pill p1">Máxima</span>':p===2?'<span class="pill p2">Alta</span>':'<span class="pill p3">Normal</span>';
const urg=u=>`<span class="pill ${u==='critica'?'p1':u==='alta'?'p2':'p3'}">${esc(URG[u]||URG.media)}</span>`;
const estadoPill=(e,dudoso)=>dudoso?'<span class="pill p2">Falta confirmar</span>':listoYa(e)?`<span class="pill ok">${esc(TODOS[e])}</span>`:`<span class="pill ${enCurso(e)?'p2':'p3'}">${esc(TODOS[e]||e||'—')}</span>`;

/* ---------- acceso: usuario y contraseña ---------- */
function loginView(msg,uid){
  app.innerHTML=`<div class="login"><img src="icons/logo.png" alt=""><h1>Panel del equipo</h1>`+
    `<p class="sub">Entrá con tu usuario.</p>`+
    `<form id="f" style="margin-top:20px;display:grid;gap:10px;text-align:left">`+
    `<input id="u" autocomplete="username" autocapitalize="none" placeholder="Usuario" required>`+
    `<input id="p" type="password" autocomplete="current-password" placeholder="Contraseña" required>`+
    `<button class="btn" type="submit" style="width:100%">Entrar</button></form>`+
    (msg?`<p class="note">${msg}</p>`:'')+(uid?`<p class="note">Falta habilitar esta cuenta: creá en Firestore el documento <code>staff/${esc(uid)}</code> con el campo <code>nombre</code>.</p>`:'')+
    `<div id="gpan" style="margin:22px auto 0;display:flex;justify-content:center"></div><p class="note" id="gnota" hidden>Con Google: usá una cuenta con verificación en dos pasos activada.</p></div>`;
  botonGoogle();
  $('#f').onsubmit=async e=>{
    e.preventDefault();
    const b=$('#f button'); b.disabled=true; b.textContent='Entrando…';
    try{ const r=await API.call('staff_login',{usuario:$('#u').value,clave:$('#p').value}); start(r); }
    catch(err){ loginView(/PASSWORD|EMAIL|INVALID|CREDENTIAL/i.test(err.message||'')?'Usuario o contraseña incorrectos.'
      :/TOO_MANY/i.test(err.message||'')?'Demasiados intentos. Esperá unos minutos.':'No pudimos entrar. Probá de nuevo.'); }
  };
}
/* entrada con Google para el equipo. El papel (admin, operator, auditor) lo da scripts/equipo/rol.mjs:
   una cuenta de Google cualquiera entra y no ve nada. La verificación en dos pasos se activa en la cuenta de Google. */
function botonGoogle(){
  if(!C.googleClientId||!(C.googleOrigins||[]).includes(location.origin)) return;
  const pinta=()=>{ const b=$('#gpan'); if(!b) return; try{ google.accounts.id.renderButton(b,{theme:'outline',size:'large',shape:'pill',text:'signin_with',locale:'es',width:280}); $('#gnota').hidden=false; }catch(_){} };
  if(S.gsi) return pinta();
  const sc=document.createElement('script'); sc.src='https://accounts.google.com/gsi/client'; sc.async=true;
  sc.onload=()=>{ try{ google.accounts.id.initialize({client_id:C.googleClientId,auto_select:false,ux_mode:'popup',callback:async x=>{ try{ start(await API.call('google_login',{credential:x.credential})); }catch(_){ loginView('No pudimos entrar con Google. Probá de nuevo.'); } }}); S.gsi=true; pinta(); }catch(_){} };
  document.head.appendChild(sc);
}
async function start(user){
  let staff=false;
  try{ staff=await API.call('is_staff'); }catch(_){}
  const u=API.user()||user||{};
  if(!staff){ await API.call('sign_out').catch(()=>{}); loginView('Esta cuenta todavía no tiene acceso al panel.',u.uid); return; }
  S.rol=API.rol(); S.uid=u.uid||'';
  $('#who').innerHTML=`${esc(u.email||'')}${S.rol?' · '+PAPEL[S.rol]:''} · <button class="mut" id="out">Salir</button>`;
  $('#out').onclick=async()=>{ await API.call('sign_out'); location.reload(); };
  render(); load();
}

const PAPEL={admin:'Administrador',operator:'Operador',auditor:'Auditor, sólo lectura'}, puede=()=>S.rol==='admin'||S.rol==='operator', soyAdmin=()=>S.rol==='admin';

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
    const inc=!full&&t>0, l=await API.call('admin_sync',{col,campo,lim:TOPE,desde:inc?new Date(t-3600000).toISOString():null}).catch(e=>{ if(e.status===403) return []; throw e; });   // un operador no ve los pedidos anteriores a la fase 1
    const m=inc?Object.assign({},old):{}; l.forEach(x=>{ m[x._id]=x; }); S.data[col]=m;
    if(!inc) S.tope=Object.assign(S.tope||{},{[col]:l.length>=TOPE});
  }));
  /* pedidos nuevos: sólo admin u operator. La hora es del servidor, alcanza con pedir desde la última */
  const ant=S.data.solicitudes||{}, u2=Object.values(ant).reduce((m,x)=>x.actualizado>m?x.actualizado:m,'');
  try{ const l=await API.call('admin_solicitudes',{desde:!full&&u2?u2:null}), m=full?{}:Object.assign({},ant); l.forEach(x=>{ m[x._id]=Object.assign({},ant[x._id],x); }); S.data.solicitudes=m; S.sinRol=false; }
  catch(e){ if(e.status!==403) throw e; S.sinRol=true; }
  /* lo que contó cada persona, y las huellas de WhatsApp para reconocer repetidos (sólo si entró algún pedido) */
  if(S.rol){
    const trae=async(col,campo)=>{ const v=S.data[col]||{}, m=Object.values(v).reduce((a,x)=>x[campo]>a?x[campo]:a,''), l=await API.call('admin_cola',{col,campo,desde:!full&&m?m:null}).catch(e=>{ if(e.status===403) return []; throw e; });
      S.data[col]=Object.assign(full?{}:Object.assign({},v),Object.fromEntries(l.map(x=>[x._id,x]))); };
    await trae('feedback','updatedAt'); if(puede()&&(full||vals('solicitudes').some(p=>!(S.data.request_checks||{})[p._id]&&Date.parse(p.ts)>Date.now()-48*H))) await trae('request_checks','createdAt');
  }
  /* registros para ayudar: sólo lo que cambió desde la última vez */
  const ah=S.data.ayudantes||{}, u3=Object.values(ah).reduce((m,x)=>x.updatedAt>m?x.updatedAt:m,'');
  try{ const l=await API.call('admin_ayudantes',{desde:!full&&u3?u3:null}); S.data.ayudantes=Object.assign({},ah,Object.fromEntries(l.map(x=>[x._id,aFila(x)]))); S.sinAdmin=false; if(full) S.topeAy=l.length>=200; }
  catch(e){ if(e.status!==403) throw e; S.sinAdmin=true; S.data.ayudantes={}; }
  if(full) S.full=inicio;
}
/* con los nombres que ya usan los filtros del panel */
const aFila=h=>Object.assign(h,{nombre:h.displayName,tel:h.whatsapp,ciu:h.city,dep:h.department,doc:h.ruc||''});
/* con muchos registros, los 200 más recientes pueden no incluir a todos los que esperan: se piden por estado */
async function porEstado(){ if(!S.topeAy||!S.ay) return; try{ const l=await API.call('admin_ayudantes',{estado:S.ay}); l.forEach(x=>{ S.data.ayudantes[x._id]=aFila(x); }); paint(); }catch(_){} }
const vals=c=>Object.values(S.data[c]||{});
/* un voluntario no puede tocar pedidos/, sólo su vista en publico/: vale el cambio más nuevo */
function pedidos(){ return vals('pedidos').map(p=>{ const u=(S.data.publico||{})[p._id];
  return u&&String(u.actualizado)>String(p.actualizado)?Object.assign({},p,{estado:u.estado==='en_atencion'&&u.por==='libre'?'recibido':u.estado,voy:u.estado==='en_atencion'&&u.por==='voy',actualizado:u.actualizado,
    dudoso:u.estado==='ayudado'&&u.por==='voluntario'}):p; }).concat(vals('solicitudes')); }   // dudoso: lo dijo el voluntario, falta que la persona confirme
const quienesContactaron=id=>[...new Set(vals('accesos').filter(a=>a.caso===id).map(a=>a.uid))].map(u=>(S.data.voluntarios||{})[u]).filter(Boolean);
const casosDe=uid=>[...new Set(vals('accesos').filter(a=>a.uid===uid).map(a=>a.caso))];

/* ---------- panel ---------- */
const TABS=[['pedidos','Piden ayuda'],['ayudantes','Quieren ayudar'],['buscan','Buscan a alguien'],['denuncias','Denuncias'],['dinero','Dinero'],['aliados','Aliados'],['red','Red de ayuda'],['borrado','Borrar datos'],['vistas','Accesos a contactos'],['voluntarios','Registro anterior'],['seguridad','Seguridad'],['revisar','Para revisar']];
const TITU={pedidos:'Personas que piden ayuda',ayudantes:'Quieren ayudar',buscan:'Buscan a alguien',denuncias:'Denuncias y bloqueos',dinero:'Dinero de las donaciones',aliados:'Aliados publicados',red:'Red de ayuda',borrado:'Pedidos para borrar datos',vistas:'Quién abrió contactos',voluntarios:'Voluntarios del registro anterior',seguridad:'Reportes de seguridad',revisar:'Reportes para revisar'};
/* cada papel ve sólo lo que las reglas le dejan leer */
const SOLO={buscan:['admin','operator'],denuncias:['admin','auditor'],dinero:['admin','operator','auditor'],borrado:['admin','auditor'],vistas:['admin','auditor'],aliados:['admin','auditor'],red:['admin','auditor'],ayudantes:['admin','auditor']};
const misTabs=()=>TABS.filter(([k])=>!SOLO[k]||SOLO[k].includes(S.rol)||(k==='ayudantes'&&!S.rol));
const esCola=t=>['buscan','denuncias','dinero','borrado','vistas','aliados','red'].includes(t||S.tab);
const sel=(id,todos,ops,v)=>`<select id="${id}" aria-label="${esc(todos)}"><option value="">${esc(todos)}</option>${ops.map(([k,n])=>`<option value="${esc(k)}"${v===k?' selected':''}>${esc(n)}</option>`).join('')}</select>`;
function render(){
  const deps=D.DEPS.map(d=>[d.n,d.n]).sort((a,b)=>a[1].localeCompare(b[1])), t=S.tab;
  app.innerHTML=`<h1>${TITU[t]}</h1><p class="sub" id="upd"></p>`+
    `<div class="tabs">`+misTabs().map(([k,n])=>`<button data-t="${k}" class="${t===k?'on '+(k==='pedidos'?'ped':''):''}">${n}</button>`).join('')+
      `<button class="o btn" id="reload" style="margin-left:auto">Actualizar</button></div>`+
    `<div class="kpis" id="kpis"></div>`+
    `<div class="filters"${esCola()?' hidden style="display:none"':''}>`+(t==='revisar'?'':sel('fdep','Todos los departamentos',deps,S.dep))+
      (t==='pedidos'?sel('festado','Todos los estados',Object.entries(TODOS),S.estado):'')+
      (t==='pedidos'?sel('fsrv','Todos los servicios',Object.entries(D.SECTORS).map(([k,x])=>[k,x.n]),S.srv):'')+
      (t==='ayudantes'?sel('fay','Todos los estados',Object.entries(AY),S.ay)+sel('ftipo','Personas y organizaciones',[['fisica','Persona física'],['con_ruc','Con RUC']],S.tipo)+sel('fdin','Con y sin dinero',[['si','Ayuda con dinero'],['no','No ayuda con dinero']],S.din):'')+
      (t==='voluntarios'?sel('frec','Todo lo que ofrecen',D.RECURSOS,S.rec):'')+
      `<input type="search" id="q" aria-label="Buscar" placeholder="${t==='ayudantes'?'Buscar nombre, razón social, RUC o WhatsApp':t==='voluntarios'?'Buscar nombre o teléfono':'Buscar nombre, código, teléfono o ciudad'}" value="${esc(S.q)}">`+
    `</div><div id="tbl"><div class="empty">Cargando…</div></div><p class="note cuota">La base de datos gratuita permite 50.000 lecturas y 20.000 escrituras por día. Si se pasa, la app deja de guardar hasta el día siguiente. <a href="https://console.firebase.google.com/project/resgatepy/usage" target="_blank" rel="noopener" style="color:var(--blue)">Ver el uso de hoy</a></p>`;
  $$('.tabs [data-t]').forEach(b=>b.onclick=()=>{ S.tab=b.dataset.t; render(); load(); });
  $('#reload').onclick=()=>load(true);
  [['#fdep','dep'],['#festado','estado'],['#frec','rec'],['#fsrv','srv'],['#fay','ay'],['#ftipo','tipo'],['#fdin','din']].forEach(([s,k])=>{ const e=$(s); if(e) e.onchange=()=>{ S[k]=e.value; paint(); if(k==='ay') porEstado(); }; });
  $('#q').oninput=e=>{ S.q=e.target.value; paint(); };
  if(listo()) paint();
}
const esSeg=()=>S.tab==='seguridad'||S.tab==='revisar';
const listo=()=>esCola()?!!S.data[S.tab]:esSeg()?!!S.data[S.tab]:!!S.data.pedidos;
/* la actualización automática no borra lo que se está escribiendo en una cola */
const escribiendo=()=>esCola()&&$$('#tbl input').some(i=>i===document.activeElement||(i.type==='checkbox'?i.checked!==i.defaultChecked:i.value!==i.defaultValue));
async function load(full){
  const n=++S.seq, tab=S.tab;
  try{
    if(esCola()) await traeCola(tab);
    else if(esSeg()) S.data[tab]=tab==='revisar'?await API.call('pending_security'):await API.call('admin_list',{col:'seguridad',lim:200});
    else await sync(full===true);
    if(n!==S.seq) return;                       // ya se cambió de pestaña
    if(!escribiendo()||S.guardo){ S.guardo=false; paint(); } $('#upd').textContent='Actualizado '+fecha(new Date().toISOString());
  }catch(e){ if(n!==S.seq) return;
    if(listo()) $('#upd').textContent='No pudimos actualizar. Lo que ves puede estar atrasado.';
    else $('#tbl').innerHTML=`<div class="card empty">No pudimos cargar (${esc(e.message||'error')}).</div>`; }
}
function kpis(l){
  const k=$('#kpis'); if(!k) return; let r=[];
  if(S.tab==='pedidos'){ const ab=l.filter(p=>!listoYa(p.estado)||p.dudoso);
    r=[['Pedidos abiertos',ab.length],['Urgencia crítica',ab.filter(p=>nivel(p)==='critica').length],['Falta confirmar',ab.filter(p=>p.nuevo&&p.verif!=='verified').length],['Sin responsable',ab.filter(p=>p.nuevo&&!p.asignado).length],['Personas en esos pedidos',ab.reduce((a,p)=>a+(+p.ppl||1),0)],['Ya ayudados',l.length-ab.length]]; }
  else if(S.tab==='ayudantes'){ const c=e=>l.filter(h=>h.status===e).length;
    r=[['En revisión',c('pending_review')],['Aprobados',c('approved')],['Falta información',c('needs_info')],['Dinero por revisar',l.filter(h=>h.moneyApprovalStatus==='pending').length]]; }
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
  return norm([o.nombre,o.tradeName,o.id,o.ciu,o.dep,o.texto,o.doc].join(' ')).includes(q)||(d.length>=4&&/^[\d\s+()-]+$/.test(q)&&(String(o.tel||'').includes(d.replace(/^0/,''))||String(o.doc||'').replace(/\D/g,'').includes(d)));
}
/* triaje: urgencia, espera, y lo que pide atención */
const nivel=p=>p.urgencia||{1:'critica',2:'alta'}[p.prio]||'media';
const op=p=>(S.data.feedback||{})[p._id], reabrir=p=>{ const o=op(p); return !!(p.nuevo&&o&&!o.received); };
const parado=p=>!listoYa(p.estado)&&Date.now()-Date.parse(p.actualizado||p.ts)>((C.paradoHoras||{})[nivel(p)]||12)*H;
const enY=l=>l.length>1?l.slice(0,-1).join(', ')+' y '+l[l.length-1]:l[0];
const VERIF={pending:'Falta confirmar',verified:'Confirmado',unreachable:'No atiende',suspected_false:'Puede ser falso'}, IGUAL=[['whatsappHash','WhatsApp'],['documentHash','documento'],['locationHash','lugar']];
const pillVer=p=>p.nuevo?`<span class="pill ${p.verif==='verified'?'ok':p.verif==='suspected_false'?'p1':'p2'}">${VERIF[p.verif]||VERIF.pending}</span>`:'';
/* otros pedidos de las últimas 48 horas con el mismo WhatsApp, documento o lugar */
function repetidos(p){ const k=S.data.request_checks||{}, m=k[p._id]; if(!m) return [];
  return Object.values(k).filter(x=>x._id!==p._id&&Math.abs(Date.parse(x.createdAt)-Date.parse(m.createdAt))<48*H&&S.data.solicitudes[x._id]).map(x=>({p:S.data.solicitudes[x._id],en:IGUAL.filter(([c])=>x[c]&&x[c]===m[c]).map(c=>c[1])})).filter(x=>x.en.length); }
const listoSalir=(p,u)=>!p.nuevo||p.verif==='verified'||(u||nivel(p))==='critica';
const quien=p=>!p.asignado?'':p.asignado===S.uid?'Vos':((S.data.ayudantes||{})[p.asignado]||{}).displayName||p.asignadoNombre||'Asignado';
const marcas=p=>{ const m=[]; if(reabrir(p)) m.push(['p1','Dice que todavía necesita ayuda']); if(p.nuevo&&!listoYa(p.estado)&&!p.asignado) m.push(['p2','Sin responsable']); if(parado(p)) m.push(['p1','Sin novedades '+ago(p.actualizado||p.ts)]); if(p.fuente==='manual'&&p.verif!=='verified') m.push(['p2','Sin GPS']); { const r=repetidos(p); if(r.length) m.push(['p3','Mismo '+enY([...new Set(r.flatMap(x=>x.en))])+' que otro pedido']); }
  return m.length?`<div class="marcas">${m.map(([c,x])=>`<span class="pill ${c}">${esc(x)}</span>`).join('')}</div>`:''; };
function cardPedido(p){
  const c=quienesContactaron(p._id);
  return `<button class="per" data-ped="${esc(p._id)}"><div class="top"><div><b>${esc(F.nombre(p.nombre)||(p.nuevo?p.id:p.cuentaEliminada?'Cuenta eliminada':'Sin nombre'))}</b><br><small>${esc([p.ciu,p.dep].filter(Boolean).join(', ')||'Sin lugar')} · ${esc(ago(p.ts))}</small></div>${urg(nivel(p))}</div>`+
    `<p class="lead">${esc((p.sitLabels||[p.sitLabel]).filter(Boolean).join(', '))}</p>`+
    `<p class="gente">${plural(p.ppl||1,'persona','personas')}${(p.vuln||[]).length?' · '+esc(F.lista(D.VULN,p.vuln)):''}</p>`+
    chips((p.needs||[]).map(n=>F.lista(D.NEEDS,[n])))+marcas(p)+
    `<div class="pie"><span class="marcas" style="margin:0">${estadoPill(p.estado,p.dudoso)}${pillVer(p)}</span><small>${p.asignado?'Responsable: '+esc(quien(p))+'<br>':''}${p.voy?'Un voluntario avisó que va · '+esc(ago(p.actualizado))+'<br>':''}${c.length?'Lo contactó '+esc(c.map(v=>F.nombre(v.nombre)).join(', ')):p.nuevo||p.coords||p.cuentaEliminada?'':'Sin GPS'}</small></div></button>`;
}
function cardVol(v){
  const n=casosDe(v._id).length;
  return `<button class="per" data-vol="${esc(v._id)}"><div class="top"><div><b>${esc(F.nombre(v.nombre)||'Sin nombre')}</b><br><small>${esc([v.ciu,v.dep].filter(Boolean).join(', ')||'Zona sin indicar')}</small></div></div>`+
    chips((v.recursos||[]).length?v.recursos.map(r=>F.lista(D.RECURSOS,[r])):['Su tiempo'])+
    `<div class="pie">${n?`<span class="pill ok">Contactó a ${plural(n,'persona','personas')}</span>`:'<span class="pill p3">Disponible</span>'}<small>Se registró ${esc(ago(v.ts||v.actualizado))}</small></div></button>`;
}
const pillAy=h=>`<span class="pill ${h.status==='approved'?'ok':h.status==='pending_review'?'p2':h.status==='rejected'||h.status==='suspended'?'p1':'p3'}">${esc(AY[h.status]||h.status)}</span>`;
const pillDin=h=>h.willDonateMoney?`<span class="pill ${h.moneyApprovalStatus==='approved'?'ok':'p2'}">${esc(DIN[h.moneyApprovalStatus]||'')}</span>`:'';
function cardAy(h){
  return `<button class="per" data-ay="${esc(h._id)}"><div class="top"><div><b>${esc(h.personType==='con_ruc'?h.displayName:F.nombre(h.displayName))}</b><br><small>${h.personType==='con_ruc'?'Organización con RUC':'Persona física'+(h.hasRuc?' con RUC':'')} · ${esc([h.city,h.department].filter(Boolean).join(', '))}</small></div></div>`+
    chips((h.helpTypes||[]).map(x=>F.lista(D.AYUDAS,[x])))+`<div class="pie">${pillAy(h)}${pillDin(h)}<small>${esc(ago(h.submittedAt||h.updatedAt))}</small></div></button>`;
}
const grupo=(t,l,f)=>l.length?`<h2 class="g">${t} <span>${l.length}</span></h2><div class="grid">${l.map(f).join('')}</div>`:'';
function paint(){
  const box=$('#tbl'); if(!box||!listo()) return;
  const foco=document.activeElement&&document.activeElement.dataset, fp=foco&&(foco.ped||foco.vol||foco.ay);
  if(esCola()){ $('#kpis').style.display='none'; pintaCola(box); return; }
  let list=(S.tab==='pedidos'?pedidos():S.tab==='voluntarios'||S.tab==='ayudantes'?vals(S.tab):S.data[S.tab]).filter(match);
  kpis(list);
  if(S.tab==='pedidos'&&S.estado) list=list.filter(p=>p.estado===S.estado&&!(p.dudoso&&S.estado==='ayudado'));
  if(S.tab==='voluntarios'&&S.rec) list=list.filter(v=>(v.recursos||[]).includes(S.rec));
  if(S.tab==='ayudantes') list=list.filter(h=>(!S.ay||h.status===S.ay)&&(!S.tipo||(S.tipo==='con_ruc'?h.hasRuc:h.personType==='fisica'))&&(!S.din||h.willDonateMoney===(S.din==='si')));
  if(S.tab==='ayudantes'&&S.sinAdmin){ box.innerHTML='<p class="warn">Esta cuenta no puede ver los registros: hace falta el papel de administrador (scripts/equipo).</p>'; return; }
  if(!list.length){ box.innerHTML=`<div class="card empty">${S.dep||S.q||S.estado||S.rec||S.srv?'Nadie coincide con los filtros.':S.tab==='voluntarios'?'Todavía no se registró ningún voluntario.':'Nada por acá.'}</div>`; return; }
  const aviso=(S.sinRol&&S.tab==='pedidos'?'<p class="warn">Esta cuenta no puede ver los pedidos nuevos: falta darle el papel de admin u operator (scripts/equipo).</p>':'')+(S.tope&&S.tope[S.tab]?`<p class="warn">Se muestran los ${TOPE} más recientes. Hay más en el servidor.</p>`:'');
  if(S.tab==='pedidos'){
    list.sort((a,b)=>UN[nivel(a)]-UN[nivel(b)]||String(a.ts).localeCompare(String(b.ts)));   // primero lo grave, después quien más espera
    const pide=list.filter(reabrir), resto=list.filter(p=>!reabrir(p)), ab=resto.filter(p=>!listoYa(p.estado)&&!enCurso(p.estado)); list=resto;
    box.innerHTML=aviso+grupo('Dicen que todavía necesitan ayuda',pide,cardPedido)+grupo('Urgencia crítica',ab.filter(p=>nivel(p)==='critica'),cardPedido)+grupo('Esperan respuesta',ab.filter(p=>nivel(p)!=='critica'),cardPedido)+
      grupo('En atención',list.filter(p=>enCurso(p.estado)),cardPedido)+grupo('Un voluntario dice que ya ayudó, falta que la persona confirme',list.filter(p=>p.dudoso),cardPedido)+
      grupo('Ya ayudados',list.filter(p=>listoYa(p.estado)&&!p.dudoso).reverse(),cardPedido);
  }else if(S.tab==='ayudantes'){
    list.sort((a,b)=>String(a.submittedAt).localeCompare(String(b.submittedAt)));   // primero quien más espera
    box.innerHTML=aviso+`<div class="grid">${list.map(cardAy).join('')}</div>`;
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
        `<td>${rev&&S.rol!=='auditor'?`<button class="btn g" data-ok="${esc(r._id||r.id)}">Publicar</button> <button class="btn o" data-no="${esc(r._id||r.id)}">Descartar</button>`
          :(r.aprobado?'<span class="pill ok">Publicado</span>':'<span class="pill p3">Pendiente</span>')}</td></tr>`).join('')+`</tbody></table></div>`;
    const act=async(id,ok)=>{ await API.call('moderate_security',{id,ok}).catch(()=>{}); load(); };
    $$('[data-ok]',box).forEach(b=>b.onclick=()=>act(b.dataset.ok,true));
    $$('[data-no]',box).forEach(b=>b.onclick=()=>act(b.dataset.no,false));
  }
  $$('[data-ped]',box).forEach(b=>b.onclick=()=>verPedido(b.dataset.ped));
  $$('[data-vol]',box).forEach(b=>b.onclick=()=>verVoluntario(b.dataset.vol));
  $$('[data-ay]',box).forEach(b=>b.onclick=()=>verAyudante(b.dataset.ay));
  if(fp){ const b=$$('.per',box).find(x=>x.dataset.ay===fp||x.dataset.ped===fp||x.dataset.vol===fp); if(b) b.focus({preventScroll:true}); }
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
  $$('[data-ay]',d).forEach(b=>b.onclick=()=>{ close(); verAyudante(b.dataset.ay); });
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
/* pedido nuevo: el contacto está oculto. "Ver contacto" deja anotado quién lo abrió y recién después lo trae.
   No queda guardado: al cerrar la ficha se vuelve a ocultar. */
async function verNuevo(id,contacto){
  const p=S.data.solicitudes[id], o=Object.assign({},p,contacto||{}), f=op(p), rep=repetidos(p), huella=(S.data.request_checks||{})[id];
  let h=[], vio=null; await Promise.all([API.call('admin_historial',{rid:id}).then(x=>{ h=x; }).catch(()=>{}),S.rol==='operator'?0:API.call('admin_vistas',{rid:id}).then(x=>{ vio=x; }).catch(()=>{})]);   // quién vio el contacto: administrador y auditor
  const g=grupos(F.pedido(o),['Mapa','Prioridad','Situación','Necesita','Servicio que corresponde',...(contacto?[]:['GPS','Ubicación confirmada'])]), ap=(p.visibleVoluntarios?vals('ayudantes'):[]).filter(x=>x.status==='approved').sort((a,b)=>(b.dep===p.dep)-(a.dep===p.dep)||a.displayName.localeCompare(b.displayName));
  const {d,close}=ficha(contacto?o:{nombre:''},`Pide ayuda · ${esc(p.id)} · ${esc(ago(p.ts))}<br>${urg(nivel(p))} ${estadoPill(p.estado)} ${pillVer(p)}`,
    marcas(p)+(contacto||!puede()?'':`<div class="acts"><button class="btn" id="verc">Ver contacto</button></div>`+nota('Nombre, WhatsApp, dirección y ubicación. Queda anotado que lo abriste vos y a qué hora.')+'<p class="warn" id="cerr" hidden></p>')+
    (S.rol==='auditor'?nota('El papel de auditor no abre contactos.'):'')+
    sec('Qué está pasando',g['Emergencia'],`<p class="lead">${esc((p.sitLabels||[]).join(', '))}</p>`)+
    ((p.needs||[]).length?sec('Qué necesita',[],chips(p.needs.map(n=>F.lista(D.NEEDS,[n])))):'')+
    sec('Dónde está',g['Lugar'])+sec('Quiénes son',g['Grupo'])+sec('Servicios que corresponden',[],chips(servicios(p).map(SERV)))+(contacto?conex(o,g):'')+
    (f?sec('Lo que contó la persona',[['Recibió la ayuda',f.received?'Sí':'No, todavía la necesita'],['Nota',f.rating?f.rating+' de 5':''],['Comentario',f.comment],['Cuándo',fecha(f.updatedAt)]]):'')+
    (rep.length?sec('Posible pedido repetido',[],nota('Pedidos de las últimas 48 horas con datos iguales. Puede ser la misma familia o un vecino: revisá antes de cerrar uno.')+rep.map(x=>persona('data-ped',x.p._id,`${x.p.id} · mismo ${enY(x.en)} · ${ago(x.p.ts)}`,estadoPill(x.p.estado))).join('')):'')+
    `<section id="sver"><h3>Confirmar que el pedido es real</h3>${p.verif&&p.verif!=='pending'?nota(`${VERIF[p.verif]} · ${p.verifPor===S.uid?'vos':'otra persona del equipo'} · ${fecha(p.verifEl)}`):''}${puede()?nota('Llamá o escribí por WhatsApp y confirmá nombre, documento, lugar y qué necesita. Hasta que esté confirmado no se puede asignar ni mandar a nadie, salvo urgencia crítica.')+(contacto?`<input id="vint" maxlength="1000" placeholder="Qué te dijeron (sólo el equipo)" aria-label="Qué te dijeron" style="margin-top:10px"><div class="acts"><button class="btn g" data-v="verified">Confirmado</button><button class="btn o" data-v="unreachable">No atiende</button><button class="btn o" data-v="suspected_false">Puede ser falso</button></div>`:nota('Primero abrí el contacto.')):''}<p class="warn" id="verr" hidden></p></section>`+
    (vio?sec('Quién vio el contacto',[],vio.length?vio.sort((a,b)=>String(b.viewedAt).localeCompare(String(a.viewedAt))).map(filaVista).join(''):nota('Nadie lo abrió todavía.')):'')+
    sec('Historial',[],h.length?h.map(x=>`<p class="nota"><b>${esc(NUEVOS[x.estado]||x.estado)}</b> · ${esc(fecha(x.ts))}${x.nota?'<br>Nota pública: '+esc(x.nota):''}${x.interna?'<br>Nota interna: '+esc(x.interna):''}</p>`).join(''):nota('Sin cambios todavía.'))+
    (p.motivo?sec('Por qué se cerró',[],nota(p.motivo)):'')+
    (puede()?`<section><h3>Urgencia y responsable</h3><div class="dos"><label>Urgencia<select id="turg">${Object.entries(URG).map(([k,n])=>`<option value="${k}"${k===nivel(p)?' selected':''}>${n}</option>`).join('')}</select></label>`+
      `<label>Responsable<select id="tres"><option value="">Sin responsable</option><option value="${esc(S.uid)}"${p.asignado===S.uid?' selected':''}>Yo</option>${p.asignado&&p.asignado!==S.uid&&!ap.some(a=>a._id===p.asignado)?`<option value="${esc(p.asignado)}" selected>${esc(quien(p))}</option>`:''}${ap.map(a=>`<option value="${esc(a._id)}"${p.asignado===a._id?' selected':''}>${esc(a.displayName)} · ${esc([a.ciu,a.dep].filter(Boolean).join(', '))}</option>`).join('')}</select></label></div>${p.visibleVoluntarios?nota('Quien elijas va a poder abrir el contacto de esta persona.'):nota('La persona no quiso que la contacten voluntarios: sólo puede tomarlo el equipo.')}`+
      `<div class="acts"><button class="btn o" id="tok">Guardar urgencia y responsable</button></div></section>`+
      `<section><h3>Notas para el próximo cambio</h3><div style="display:grid;gap:8px"><input id="npub" maxlength="500" placeholder="Nota pública: la ve la persona que pidió ayuda" aria-label="Nota pública"><input id="nint" maxlength="1000" placeholder="Nota interna: sólo el equipo" aria-label="Nota interna"><input id="nmot" maxlength="300" placeholder="Motivo, obligatorio para Resuelto o Cerrado (sólo el equipo)" aria-label="Motivo del cierre"></div></section>`:'')+
    (soyAdmin()&&p.uid?`<section><h3>Abuso</h3>${nota('Bloquear impide enviar pedidos nuevos por la app. La persona sigue viendo el 911. Usalo sólo si ya hablaste con ella o es claramente falso.')}<input id="bmot" maxlength="300" placeholder="Motivo del bloqueo" aria-label="Motivo del bloqueo" style="margin-top:10px"><div class="acts"><button class="btn o" data-bl="uid">Bloquear la cuenta</button>${huella?'<button class="btn o" data-bl="whatsapp">Bloquear el WhatsApp</button><button class="btn o" data-bl="documento">Bloquear el documento</button>':''}</div><p class="warn" id="berr" hidden></p></section>`:''),
    puede()?Object.keys(NUEVOS).map(k=>`<button class="btn ${listoYa(k)?'g':'o'}" data-e="${k}">${NUEVOS[k]}${k===p.estado?' (sólo nota)':''}</button>`).join(''):'',contacto?F.mapa(o.coords):'');
  if(!contacto) $('h2',d).textContent=p.id;
  const mal=(q,x)=>{ const m=$(q,d); m.hidden=false; m.textContent=x; m.scrollIntoView({block:'center'}); };
  const vc=$('#verc',d); if(vc) vc.onclick=async()=>{ vc.disabled=true; vc.textContent='Abriendo…'; let c; try{ c=await API.call('admin_contacto',{rid:id}); }catch(_){ vc.disabled=false; vc.textContent='Ver contacto'; mal('#cerr','No pudimos abrir el contacto. Probá de nuevo.'); return; } if(d.isConnected){ close(); verNuevo(id,c); } };
  $$('[data-v]',d).forEach(b=>b.onclick=async()=>{ const bs=$$('[data-v]',d); bs.forEach(x=>x.disabled=true);
    try{ await API.call('admin_verificar',{rid:id,estado:b.dataset.v,interna:$('#vint',d).value.trim()}); Object.assign(p,{verif:b.dataset.v,verifPor:S.uid,verifEl:new Date().toISOString()}); contacto.ubicada=b.dataset.v==='verified'; paint(); close(); verNuevo(id,contacto); }
    catch(_){ bs.forEach(x=>x.disabled=false); mal('#verr','No pudimos guardar el resultado. Probá de nuevo.'); } });
  const tk=$('#tok',d); if(tk) tk.onclick=async()=>{ const u=$('#turg',d).value, q=$('#tres',d).value, a=ap.find(x=>x._id===q), n=!q?null:a?a.displayName:q===p.asignado?p.asignadoNombre:'Equipo de Rescate Paraguay'; if(q&&q!==S.uid&&q!==p.asignado&&!listoSalir(p,u)) return mal('#verr','Primero confirmá el pedido con la persona.'); tk.disabled=true;
    try{ await API.call('admin_triaje',{rid:id,urgencia:u,asignado:q,asignadoNombre:n}); Object.assign(p,{urgencia:u,asignado:q||null,asignadoNombre:n}); close(); paint(); }catch(_){ tk.disabled=false; mal('#ferr','No pudimos guardar el cambio. Probá de nuevo.'); } };
  $$('[data-bl]',d).forEach(b=>b.onclick=async()=>{ const m=$('#bmot',d).value.trim(), er=$('#berr',d); if(m.length<3){ er.hidden=false; er.textContent='Escribí el motivo del bloqueo.'; return; } b.disabled=true;
    try{ await API.call('admin_bloquear',{clave:b.dataset.bl==='uid'?p.uid:b.dataset.bl==='documento'?huella.documentHash:huella.whatsappHash,tipo:b.dataset.bl,motivo:m}); b.textContent='Bloqueado'; er.hidden=false; er.textContent='Quedó bloqueado. Se desbloquea en la pestaña Denuncias.'; }
    catch(e){ er.hidden=false; if(e.status===409) er.textContent='Ya estaba bloqueado.'; else{ b.disabled=false; er.textContent='No pudimos bloquear. Probá de nuevo.'; } } });
  $$('[data-e]',d).forEach(b=>b.onclick=async()=>{ const e=b.dataset.e, bs=$$('[data-e]',d), tx=b.textContent, mo=$('#nmot',d).value.trim();
    if(listoYa(e)&&mo.length<3&&!(e===p.estado&&p.motivo)){ mal('#ferr','Para cerrar el pedido escribí el motivo.'); $('#nmot',d).focus(); return; }
    if(['equipo_asignado','en_camino'].includes(e)&&e!==p.estado&&!listoSalir(p)) return mal('#verr','Primero confirmá el pedido con la persona.');
    bs.forEach(x=>x.disabled=true); b.textContent='Guardando…';
    try{ await API.call('admin_estado',{rid:id,estado:e,nota:$('#npub',d).value.trim(),interna:$('#nint',d).value.trim(),motivo:mo||p.motivo}); Object.assign(p,{estado:e,motivo:listoYa(e)?mo||p.motivo:null,actualizado:new Date().toISOString()}); close(); paint(); }
    catch(_){ bs.forEach(x=>x.disabled=false); b.textContent=tx; mal('#ferr','No pudimos guardar el cambio. Probá de nuevo.'); } });
}
const VR={admin:'Administrador',operator:'Operador',helper:'Quien ayuda'};
const filaVista=x=>{ const a=(S.data.ayudantes||{})[x.viewerUid]; return a&&x.viewerRole==='helper'?persona('data-ay',x.viewerUid,a.displayName,esc(fecha(x.viewedAt))):nota(`${x.viewerUid===S.uid?'Vos':VR[x.viewerRole]||''} · ${x.viewerUid.slice(0,8)} · ${fecha(x.viewedAt)}`); };

/* ---------- colas del equipo ---------- */
const DENU=Object.fromEntries([].concat(...Object.values(D.DENUNCIAS))), dl=o=>`<dl style="display:grid;grid-template-columns:auto 1fr;gap:4px 14px;font-size:14.5px;margin-top:8px">${o.filter(x=>x[1]).map(([k,v])=>`<dt class="mut">${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
const cola=(col,campo,lim)=>API.call('admin_cola',{col,campo,lim});
async function traeCola(t){
  if(!S.full) await sync(true);                              // los nombres y los pedidos que se citan
  if(t==='red'){ const r=await API.call('admin_red'); S.data.sugerencias=r.s; S.data[t]=r.l; }
  else if(t==='aliados'){ const [l,d]=await Promise.all([API.call('admin_aliados'),cola('donation_ledger','createdAt')]); S.data.asientos=d; S.data[t]=l; }
  else if(t==='denuncias'){ const [r,b]=await Promise.all([cola('reports','createdAt'),soyAdmin()?cola('blocklist','createdAt'):[]]); S.data.bloqueos=b; S.data[t]=r; }
  else S.data[t]=t==='buscan'?await cola('locate_requests','createdAt'):t==='dinero'?await cola('donation_ledger','createdAt'):t==='borrado'?await cola('deletion_requests','createdAt'):await cola('contact_access_logs','viewedAt');
  if(t==='buscan') await Promise.all(S.data.buscan.filter(x=>x.personPhone).map(async x=>{ const h=await API.call('huella',{tel:x.personPhone}); x.coinciden=Object.values(S.data.request_checks||{}).filter(k=>k.whatsappHash===h).map(k=>(S.data.solicitudes||{})[k._id]).filter(Boolean); }));
}
const vacio=x=>`<div class="card empty">${x}</div>`, dato=(n,m)=>Number(n||0).toLocaleString('es-PY')+(m==='USD'?' USD':' Gs.');
const grande=x=>x.amount>((C.montoSegundaFirma||{})[x.currency]||0);
const DEST={fondo:'Fondo general',pedido:'Un pedido',campana:'Una campaña'}, EDIN={prometido:'Prometido',recibido:'Recibido',entregado:'Entregado'};
/* totales por mes, rubro y moneda, de los últimos 12 meses. Sin nombres ni montos sueltos. */
function resumen(l){
  const m={}, d=new Date(); d.setMonth(d.getMonth()-11); const desde=d.toISOString().slice(0,7);
  l.filter(x=>x.state!=='prometido'&&x.date.slice(0,7)>=desde).forEach(x=>{ const k=[x.date.slice(0,7),x.category,x.currency].join('|'), o=m[k]=m[k]||{month:x.date.slice(0,7),category:x.category,currency:x.currency,received:0,delivered:0}; o.received+=x.amount; if(x.state==='entregado') o.delivered+=x.amount; });
  return Object.values(m).sort((a,b)=>b.month.localeCompare(a.month)||a.category.localeCompare(b.category)).slice(0,200);
}
function pintaCola(box){
  const l=S.data[S.tab], t=S.tab, ps=S.data.solicitudes||{};
  const hace=async(b,f)=>{ b.disabled=true; const tx=b.textContent; b.textContent='Guardando…'; try{ await f(); S.guardo=true; await load(); }catch(e){ if(b.isConnected){ b.disabled=false; b.textContent=tx; } $('#upd').textContent=e.aviso||'No pudimos guardar el cambio. Probá de nuevo.'; } };
  if(t==='buscan'){
    const N=D.BUSQUEDA; l.sort((a,b)=>(a.status==='closed')-(b.status==='closed')||String(a.createdAt).localeCompare(String(b.createdAt)));
    box.innerHTML=`<p class="warn">Primero hablá con la persona buscada y preguntale si quiere que avisemos. Nunca pases su teléfono, dirección ni ubicación: respondé sólo si está de acuerdo.</p><div style="height:12px"></div>`+(l.length?l.map(x=>`<div class="card"><div class="top2"><p class="lead">${esc(x.person)}</p><span class="pill ${x.status==='pending'?'p2':x.status==='closed'?'ok':'p3'}">${esc(N[x.status]||x.status)}</span></div>`+
      dl([['Su WhatsApp',x.personPhone?F.tel(x.personPhone):'No lo sabe'],['Último lugar',x.lastPlace],['Quién la busca',`${x.name}${x.relation?', '+x.relation:''}`],['WhatsApp de quien busca',F.tel(x.phone)],['Pedido',ago(x.createdAt)]])+
      ((x.coinciden||[]).length?`<div style="margin-top:8px">${x.coinciden.map(p=>persona('data-ped',p._id,`Ese número hizo el pedido ${p.id}`,estadoPill(p.estado))).join('')}</div>`:'')+
      `<div class="acts frm"><input data-n="${esc(x._id)}" maxlength="500" placeholder="Respuesta para quien busca (la ve en su pantalla)" aria-label="Respuesta" value="${esc(x.publicNote)}">${Object.entries(N).filter(([k])=>k!=='pending').map(([k,n])=>`<button class="btn ${k===x.status?'':'o'}" data-b="${esc(x._id)}" data-e="${k}">${esc(n)}</button>`).join('')}<a class="btn o" target="_blank" rel="noopener" href="https://wa.me/${x.phone.replace(/\D/g,'')}">WhatsApp a quien busca</a></div></div>`).join(''):vacio('Nadie pidió buscar a una persona.'));
    $$('[data-b]',box).forEach(b=>b.onclick=()=>hace(b,()=>API.call('admin_busqueda',{id:b.dataset.b,estado:b.dataset.e,nota:$$('[data-n]',box).find(x=>x.dataset.n===b.dataset.b).value.trim()})));
  }else if(t==='denuncias'){
    l.sort((a,b)=>(a.status!=='pending')-(b.status!=='pending')||String(a.createdAt).localeCompare(String(b.createdAt)));
    const E={pending:'Por revisar',resolved:'Resuelta',dismissed:'Descartada'};
    box.innerHTML=(l.length?l.map(x=>{ const p=ps[x.requestId], a=x.kind==='ayudante'?p&&(S.data.ayudantes||{})[p.asignado]:(S.data.ayudantes||{})[x.uid]; return `<div class="card"><div class="top2"><p class="lead">${esc(x.kind==='pedido'?'Pedido denunciado: ':'Denuncia contra quien ayudó: ')}${esc(DENU[x.reason]||x.reason)}</p><span class="pill ${x.status==='pending'?'p2':'ok'}">${E[x.status]}</span></div><p class="sub">${esc(ago(x.createdAt))}</p>${x.text?`<p style="margin-top:8px">${esc(x.text)}</p>`:''}`+
      (p?persona('data-ped',p._id,'Pedido '+p.id,'<b>Abrir</b>'):'')+(a?persona('data-ay',a._id,(x.kind==='pedido'?'La hizo ':'Responsable del pedido: ')+a.displayName,'<b>Abrir</b>'):x.kind==='ayudante'?nota('El pedido no tiene un responsable anotado. Mirá en el pedido quién abrió el contacto.'):'')+
      (x.resolution?nota('Resolución: '+x.resolution):'')+(soyAdmin()&&x.status==='pending'?`<div class="acts frm"><input data-n="${esc(x._id)}" maxlength="500" placeholder="Qué se decidió" aria-label="Qué se decidió"><button class="btn" data-b="${esc(x._id)}" data-e="resolved">Resolver</button><button class="btn o" data-b="${esc(x._id)}" data-e="dismissed">Descartar</button></div>`:'')+`</div>`; }).join(''):vacio('No hay denuncias.'))+
      (soyAdmin()?`<h2 class="g">Bloqueados <span>${(S.data.bloqueos||[]).length}</span></h2>`+((S.data.bloqueos||[]).length?S.data.bloqueos.map(x=>`<div class="card top2"><div><p class="lead">${x.kind==='uid'?'Cuenta':x.kind==='documento'?'Documento':'WhatsApp'} · ${esc(x._id.slice(0,10))}</p><p class="sub">${esc(x.reason)} · ${esc(fecha(x.createdAt))}</p></div><button class="btn o" data-d="${esc(x._id)}">Desbloquear</button></div>`).join(''):vacio('Nadie está bloqueado.')):'');
    $$('[data-b]',box).forEach(b=>b.onclick=()=>hace(b,()=>API.call('admin_denuncia',{id:b.dataset.b,estado:b.dataset.e,nota:$$('[data-n]',box).find(x=>x.dataset.n===b.dataset.b).value.trim()})));
    $$('[data-d]',box).forEach(b=>b.onclick=()=>hace(b,()=>API.call('admin_desbloquear',{clave:b.dataset.d})));
  }else if(t==='borrado'){
    const E={pending:'Pendiente',in_progress:'En proceso',done:'Hecho'};
    box.innerHTML=`<p class="warn">El borrado se hace desde tu computadora con <code>scripts/equipo/eliminar.mjs</code>. Primero muestra qué va a borrar y no toca nada hasta que lo confirmás. Si la persona tiene un pedido abierto, atendelo antes.</p><div style="height:12px"></div>`+(l.length?l.map(x=>{ const ab=Object.values(ps).filter(p=>p.uid===x._id&&!listoYa(p.estado)).length; return `<div class="card"><div class="top2"><p class="lead">Cuenta ${esc(x._id)}</p><span class="pill ${x.status==='done'?'ok':'p2'}">${E[x.status]||''}</span></div><p class="sub">Lo pidió ${esc(ago(x.createdAt))}${ab?` · tiene ${plural(ab,'pedido abierto','pedidos abiertos')}`:''}</p>${soyAdmin()&&x.status!=='done'?`<div class="acts">${x.status==='pending'?`<button class="btn o" data-b="${esc(x._id)}" data-e="in_progress">En proceso</button>`:''}<button class="btn g" data-b="${esc(x._id)}" data-e="done">Ya se borró</button></div>`:''}</div>`; }).join(''):vacio('Nadie pidió borrar sus datos.'));
    $$('[data-b]',box).forEach(b=>b.onclick=()=>hace(b,()=>API.call('admin_exclusion',{id:b.dataset.b,estado:b.dataset.e})));
  }else if(t==='vistas'){
    box.innerHTML=l.length?`<p class="sub" style="margin-bottom:12px">Los ${l.length} más recientes.</p><div class="card wrap"><table><thead><tr><th>Cuándo</th><th>Quién</th><th>Papel</th><th>Pedido</th></tr></thead><tbody>${l.map(x=>`<tr><td>${esc(fecha(x.viewedAt))}</td><td>${esc(x.viewerUid===S.uid?'Vos':((S.data.ayudantes||{})[x.viewerUid]||{}).displayName||x.viewerUid.slice(0,8))}</td><td>${esc(VR[x.viewerRole]||'')}</td><td>${esc((ps[x.requestId]||{}).id||x.requestId.slice(0,8))}</td></tr>`).join('')}</tbody></table></div>`:vacio('Nadie abrió un contacto todavía.');
  }else if(t==='aliados') pintaAliados(box,l,hace);
  else if(t==='red') pintaRed(box,l,hace);
  else pintaDinero(box,l,hace);
  $$('[data-ped]',box).forEach(b=>b.onclick=()=>verPedido(b.dataset.ped)); $$('[data-ay]',box).forEach(b=>b.onclick=()=>verAyudante(b.dataset.ay));
}
function pintaDinero(box,l,hace){
  const ok=vals('ayudantes').filter(h=>h.moneyApprovalStatus==='approved'), lim=C.montoSegundaFirma||{}, o=(a)=>a.map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('');
  const tot=(e,m)=>l.filter(x=>x.currency===m&&(e==='recibido'?x.state!=='prometido':x.state===e)).reduce((a,x)=>a+x.amount,0);
  box.innerHTML=`<p class="warn">Acá sólo se anota. La app no recibe, no guarda ni mueve dinero. No escribas números de cuenta. Si pasa de ${dato(lim.PYG,'PYG')} o ${dato(lim.USD,'USD')} otra persona del equipo tiene que firmar antes de marcarlo como recibido.</p>`+
    `<div class="kpis">${['PYG','USD'].map(m=>`<div class="card"><p class="sub">${m==='PYG'?'Guaraníes':'Dólares'}</p>${dl([['Prometido',dato(tot('prometido',m),m)],['Recibido',dato(tot('recibido',m),m)],['Entregado',dato(tot('entregado',m),m)]])}</div>`).join('')}</div>`+
    (soyAdmin()?`<form class="card frm" id="fdi"><p class="lead">Anotar una donación</p><p class="sub" style="margin-bottom:12px">Sólo de quienes tienen el dinero aprobado en Quieren ayudar.</p>${ok.length?`<div class="dos"><label>De quién<select id="dh">${ok.map(h=>`<option value="${esc(h._id)}">${esc(h.displayName)}</option>`).join('')}</select></label><label>Monto<input id="dm" inputmode="numeric" autocomplete="off"></label><label>Moneda<select id="dc"><option value="PYG">Guaraníes</option><option value="USD">Dólares</option></select></label><label>Fecha<input id="df" type="date" value="${new Date().toLocaleDateString('en-CA')}"></label><label>Destino<select id="dd">${o(Object.entries(DEST))}</select></label><label>Cuál pedido o campaña<input id="dq" maxlength="120" autocomplete="off"></label><label>Para qué<select id="dr">${o(D.RUBROS)}</select></label><label>Nota interna<input id="dn" maxlength="300" autocomplete="off"></label></div><label class="chk" style="margin-top:12px"><input type="checkbox" id="dz">Pidió constancia</label><p class="warn" id="derr" hidden></p><div class="acts"><button class="btn" type="submit">Anotar como prometido</button></div>`:nota('Todavía no hay nadie con el dinero aprobado.')}</form>`:'')+
    (soyAdmin()?`<div class="card top2"><div><p class="lead">Resumen público</p><p class="sub">Totales por mes y rubro de los últimos 12 meses, sin nombres. Aparece en la pantalla de donaciones.</p></div><button class="btn o" id="dpub" style="margin-top:10px">Publicar el resumen</button></div>`:'')+
    (l.length?l.map(x=>{ const g=grande(x), falta=g&&!x.secondBy; return `<div class="card"><div class="top2"><p class="lead">${dato(x.amount,x.currency)} · ${esc(x.helperName)}</p><span class="pill ${x.state==='entregado'?'ok':x.state==='recibido'?'p3':'p2'}">${EDIN[x.state]}</span></div>`+
      dl([['Fecha',x.date.split('-').reverse().join('/')],['Destino',[DEST[x.destinationType],x.destination].filter(Boolean).join(': ')],['Para qué',F.lista(D.RUBROS,[x.category])],['Constancia',x.receipt?'La pidió':''],['Nota',x.note],['Segunda firma',g?(x.secondBy?'Firmado '+fecha(x.secondAt):'Falta'):'']])+
      (puede()?`<div class="acts">${falta&&x.createdBy!==S.uid?`<button class="btn" data-f="${esc(x._id)}">Firmar</button>`:''}${falta&&x.createdBy===S.uid?nota('Falta la firma de otra persona del equipo.'):''}${x.state==='prometido'&&!falta?`<button class="btn" data-m="${esc(x._id)}" data-e="recibido">Marcar recibido</button>`:''}${x.state==='recibido'?`<button class="btn g" data-m="${esc(x._id)}" data-e="entregado">Marcar entregado</button>`:''}${x.state!=='prometido'?`<button class="btn o" data-m="${esc(x._id)}" data-e="${x.state==='entregado'?'recibido':'prometido'}">Volver atrás</button>`:''}${x.receipt&&x.state!=='prometido'?`<button class="btn o" data-r="${esc(x._id)}">Constancia</button>`:''}</div>`:'')+`</div>`; }).join(''):vacio('Todavía no se anotó ninguna donación.'));
  const uno=id=>l.find(x=>x._id===id);
  $$('[data-m]',box).forEach(b=>b.onclick=()=>hace(b,()=>API.call('admin_asiento_mover',{id:b.dataset.m,estado:b.dataset.e})));
  $$('[data-f]',box).forEach(b=>b.onclick=()=>hace(b,()=>API.call('admin_asiento_firmar',{id:b.dataset.f})));
  $$('[data-r]',box).forEach(b=>b.onclick=()=>constancia(uno(b.dataset.r)));
  const pb=$('#dpub',box); if(pb) pb.onclick=()=>hace(pb,async()=>{ const todo=await cola('donation_ledger','createdAt',1000);
    if(todo.length>=1000) throw {aviso:'Hay demasiadas anotaciones para sumar desde el panel. No se publicó nada.'};   // un total incompleto sería falso
    await API.call('admin_publicar_resumen',{rows:resumen(todo)}); });
  const fm=$('#fdi',box); if(fm&&ok.length) fm.onsubmit=e=>{ e.preventDefault(); const er=$('#derr'), v=id=>$('#'+id).value.trim(), h=ok.find(x=>x._id===v('dh')), n=Number(v('dm').replace(/[.\s,]/g,'')), mal=x=>{ er.hidden=false; er.textContent=x; }; er.hidden=true;
    if(!Number.isInteger(n)||n<=0) return mal('Escribí el monto en números enteros.'); if(!v('df')) return mal('Poné la fecha.'); if(v('dd')!=='fondo'&&!v('dq')) return mal('Escribí cuál es el pedido o la campaña.');
    if(/\d{8,}/.test((v('dq')+' '+v('dn')).replace(/[\s.-]/g,''))) return mal('No escribas números de cuenta ni teléfonos en las notas.');
    hace($('button[type=submit]',fm),()=>API.call('admin_asiento',{d:{helperUid:h._id,helperName:h.displayName,amount:n,currency:v('dc'),date:v('df'),destinationType:v('dd'),destination:v('dq'),category:v('dr'),receipt:$('#dz').checked,note:v('dn')}})); };
}
/* aliados: el nombre sale sólo con el registro aprobado y una entrega confirmada. Renovar pide otra entrega. */
const EAL={active:'Publicado',paused:'En pausa',removed:'Retirado'}, TIPOAL={bien:'Bienes',servicio:'Servicio',dinero:'Dinero'};
const REGLAS_AL='El apoyo no influye en la atención ni en la prioridad. No recibe datos de quienes piden ayuda, no elige a quién se atiende y no usa el nombre, la foto ni la historia de nadie sin su permiso.';
function pintaAliados(box,l,hace){
  const ay=S.data.ayudantes||{}, o=a=>a.map(([k,n])=>`<option value="${esc(k)}">${esc(n)}</option>`).join(''), vence=x=>Date.parse(x.publishedUntil)<=Date.now(), hoy=new Date().toLocaleDateString('en-CA');
  const de=x=>ay[x.actual.helperUid], baja=x=>{ const h=de(x); return x.status==='active'&&!vence(x)?!h||!h.wantsPublicAlly?'Ya no quiere aparecer: sacalo de la página.':h.allyName!==x.displayName?'Cambió el nombre con el que quiere aparecer.':'':''; };
  const pend=vals('ayudantes').filter(h=>h.status==='approved'&&h.wantsPublicAlly);
  l.sort((a,b)=>(baja(b)?1:0)-(baja(a)?1:0)||(a.status==='active'&&!vence(a)?0:1)-(b.status==='active'&&!vence(b)?0:1)||a.displayName.localeCompare(b.displayName));
  box.innerHTML=`<p class="warn">Una promesa no se publica: primero confirmá que la ayuda llegó. Los aliados no compran lugar ni prioridad.</p><div style="height:12px"></div>`+
    (soyAdmin()?`<form class="card frm" id="fal"><p class="lead">Publicar o renovar</p><p class="sub" style="margin-bottom:12px">Sólo de quienes tienen el registro aprobado y pidieron aparecer.</p>${pend.length?`<div class="dos"><label>Quién<select id="ah">${pend.map(h=>`<option value="${esc(h._id)}">${esc(h.allyName)}${h.allyName!==h.displayName?` (${esc(h.displayName)})`:''}</option>`).join('')}</select></label><label>Rubro<select id="ac">${o(D.ALIADOS)}</select></label><label>Qué entregó<select id="at">${o(Object.entries(TIPOAL))}</select></label><label id="alas" hidden>Donación anotada<select id="aa"></select></label><label>Fecha de la entrega<input id="af" type="date" max="${hoy}" value="${hoy}"></label><label>Detalle interno de la entrega<input id="aq" maxlength="300" autocomplete="off" placeholder="Ejemplo: 40 cajas de suero"></label><label>Texto público, sin montos<input id="ax" maxlength="120" autocomplete="off" placeholder="Ejemplo: Medicamentos básicos"></label><label>Cuántos días aparece<select id="ad">${o([['30','30 días'],['90','90 días']])}</select></label><label>Recibo o factura, si hay<input id="ar" maxlength="120" autocomplete="off"></label><label>Sitio web, si querés mostrarlo<input id="aw" type="url" maxlength="200" autocomplete="off" placeholder="https://"></label></div>`+
      `<label class="chk" id="alph" hidden style="margin-top:12px"><input type="checkbox" id="ap"> Es una farmacia identificada, con RUC y responsable conferidos. Los medicamentos están en fecha, cerrados y bien guardados, sin controlados, y los que piden receta van sólo con receta.</label><label class="chk" id="alwb" hidden style="margin-top:12px"><input type="checkbox" id="av"> Abrí el sitio web y es de esta empresa.</label><label class="chk" style="margin-top:12px"><input type="checkbox" id="az"> Aceptó las reglas: ${REGLAS_AL}</label><label class="chk" style="margin-top:12px"><input type="checkbox" id="ae"> Confirmo que la ayuda ya se entregó.</label><p class="warn" id="aerr" hidden style="margin-top:12px"></p><div class="acts"><button class="btn" type="submit">Publicar</button></div>`:nota('Todavía nadie aprobado pidió aparecer como aliado.')}</form>`:'')+
    (l.length?l.map(x=>{ const v=vence(x), h=de(x), b=baja(x); return `<div class="card frm"><div class="top2"><p class="lead">${esc(x.displayName)}</p><span class="pill ${x.status!=='active'?'p2':v?'p3':'ok'}">${x.status==='active'&&v?'Vencido':EAL[x.status]}</span></div>${b?`<p class="warn">${b}</p>`:''}`+
      dl([['Rubro',F.lista(D.ALIADOS,[x.category])],['Texto público',x.supportType],['Hasta',new Date(x.publishedUntil).toLocaleDateString('es-PY')],['Sitio web',x.link],['Entregó',[TIPOAL[x.actual.kind],x.actual.delivered].filter(Boolean).join(': ')],['Fecha de la entrega',String(x.actual.deliveredAt||'').split('-').reverse().join('/')],['Recibo o factura',x.actual.receipt],['Entregas publicadas',String(x.acuerdos.length)]])+
      (x.actual.log||[]).map(y=>nota(`${EAL[y.status]} · ${fecha(y.at)} · ${y.reason}`)).join('')+(h?persona('data-ay',h._id,'Registro de '+h.displayName,'<b>Abrir</b>'):'')+
      (soyAdmin()?`<div class="acts"><input data-n="${esc(x._id)}" maxlength="300" placeholder="Motivo del cambio (sólo el equipo)" aria-label="Motivo del cambio">${[['active','Volver a publicar'],['paused','Pausar'],['removed','Retirar']].filter(([k])=>k!==x.status&&(k!=='active'||!v)).map(([k,n])=>`<button class="btn o" data-b="${esc(x._id)}" data-e="${k}">${n}</button>`).join('')}</div>`:'')+`</div>`; }).join(''):vacio('Todavía no hay aliados publicados.'));
  $$('[data-b]',box).forEach(b=>b.onclick=()=>hace(b,()=>{ const m=$$('[data-n]',box).find(x=>x.dataset.n===b.dataset.b).value.trim(); if(m.length<3) throw {aviso:'Escribí el motivo del cambio.'}; return API.call('admin_aliado_estado',{id:b.dataset.b,estado:b.dataset.e,motivo:m}); }));
  const fm=$('#fal',box); if(!fm||!pend.length) return;
  const v=id=>$('#'+id).value.trim(), ve=()=>{ const din=v('at')==='dinero'; $('#alas').hidden=!din; $('#alph').hidden=v('ac')!=='farmacia'; $('#alwb').hidden=!v('aw');
    $('#aa').innerHTML=o((S.data.asientos||[]).filter(x=>x.helperUid===v('ah')&&x.state!=='prometido').map(x=>[x._id,`${dato(x.amount,x.currency)} · ${EDIN[x.state]} · ${x.date.split('-').reverse().join('/')}`])); };
  ['ah','ac','at'].forEach(i=>$('#'+i).onchange=ve); $('#aw').oninput=()=>{ $('#alwb').hidden=!v('aw'); }; ve();
  fm.onsubmit=e=>{ e.preventDefault(); const er=$('#aerr'), mal=x=>{ er.hidden=false; er.textContent=x; er.scrollIntoView({block:'center'}); }, h=ay[v('ah')], din=v('at')==='dinero', num=x=>/\d{5,}/.test(x.replace(/[\s.-]/g,'')); er.hidden=true;
    if(din&&!v('aa')) return mal('No hay dinero recibido de esta persona. Anotalo primero en la pestaña Dinero.');
    if(!v('af')||v('af')>hoy) return mal('Poné la fecha en que se entregó.'); if(v('aq').length<3) return mal('Escribí qué se entregó.');
    if(v('ax').length<3) return mal('Escribí el texto público.'); if(num(v('ax'))) return mal('El texto público no lleva montos, teléfonos ni RUC.');
    if(v('aw')&&!/^https:\/\/[^\s]+\.[^\s]+$/.test(v('aw'))) return mal('El sitio web tiene que empezar con https://'); if(v('aw')&&!$('#av').checked) return mal('Confirmá que el sitio web es de esta empresa.');
    if(v('ac')==='farmacia'&&!h.hasRuc) return mal('Una farmacia necesita estar registrada con RUC.'); if(v('ac')==='farmacia'&&!$('#ap').checked) return mal('Confirmá los controles de la farmacia.');
    if(!$('#az').checked) return mal('Falta que acepte las reglas.'); if(!$('#ae').checked) return mal('Falta confirmar la entrega.');
    const ya=l.find(x=>x.actual.helperUid===h._id);
    hace($('button[type=submit]',fm),()=>API.call('admin_aliado_publicar',{id:ya&&ya._id,h,d:{cat:v('ac'),tipo:v('at'),que:v('aq'),cuando:v('af'),asiento:din?v('aa'):null,dias:+v('ad'),recibo:v('ar'),web:v('aw'),ayuda:v('ax'),farmacia:v('ac')==='farmacia'}})); };
}
/* Red de ayuda: nada sale sin que alguien abra la fuente y lo confirme. A los 90 días deja de mostrarse hasta confirmarlo otra vez. */
function pintaRed(box,l,hace){
  const vto=x=>Date.parse(x.visibleUntil||0), est=x=>x.status!=='active'?(x.verifiedAt?'oculto':'pend'):vto(x)<=Date.now()?'venc':vto(x)-Date.now()<15*864e5?'pronto':'ok';
  const E={pend:['Para verificar','p2'],venc:['Vencido, no se muestra','p3'],pronto:['Vence pronto','p2'],ok:['Publicado','ok'],oculto:['Oculto','p3']}, O={venc:0,pend:1,pronto:2,ok:3,oculto:4}, cat=x=>F.lista(x.col==='help_points'?D.PUNTOS:D.TEMAS,[x.category]);
  const sg=(S.data.sugerencias||[]).filter(x=>x.status==='pending'), f=S.redf||'', q=l.filter(x=>!f||est(x)===f).sort((a,b)=>O[est(a)]-O[est(b)]||a.name.localeCompare(b.name));
  const o=(a,v)=>a.map(([k,n])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(n)}</option>`).join(''), ad=soyAdmin(), web=u=>/^https:\/\//.test(u||'');
  const nue=S.redn, ed=nue&&nue.col?nue:null, h=(ed&&ed.hours)||{}, val=k=>esc((ed&&ed[k])==null?'':ed[k]);
  box.innerHTML=`<p class="warn">Antes de publicar, abrí la fuente y compará el teléfono y la dirección. Nadie paga por aparecer acá.</p><div style="height:12px"></div>`+
    (sg.length?`<h2 class="g">Avisos del público <span>${sg.length}</span></h2>`+sg.map(x=>`<div class="card frm"><div class="top2"><p class="lead">${esc(x.name)}</p><span class="pill p2">${x.kind==='nuevo'?'Lugar nuevo':'Dato incorrecto'}</span></div>`+dl([['Ciudad',x.city],['Dice',x.text],['Fuente',x.source],['Enviado',fecha(x.createdAt)]])+
      (ad?`<div class="acts"><input data-n="${esc(x._id)}" maxlength="300" placeholder="Qué se hizo (sólo el equipo)" aria-label="Qué se hizo"><button class="btn" data-s="${esc(x._id)}" data-e="resolved">Resuelto</button><button class="btn o" data-s="${esc(x._id)}" data-e="dismissed">Descartar</button></div>`:'')+`</div>`).join(''):'')+
    (ad?(nue?`<form class="card frm" id="frd"><p class="lead">${ed?'Editar':'Agregar'}</p><div class="dos" style="margin-top:12px">`+
      `<label>Es<select id="rc"${ed?' disabled':''}>${o([['help_points','Un lugar'],['organizations','Una organización']],ed&&ed.col)}</select></label><label>Tipo<select id="rt"></select></label><label>Nombre<input id="rn" maxlength="120" value="${val('name')}"></label><label>Qué ofrece<input id="rs" maxlength="200" value="${val('services')}"></label>`+
      `<label>Departamento<select id="rd">${o(D.DEPS.map(d=>[d.n,d.n]).sort((a,b)=>a[1].localeCompare(b[1])),ed&&ed.department)}</select></label><label>Ciudad<input id="ru" maxlength="80" value="${val('city')}"></label><label>Dirección<input id="ra" maxlength="200" value="${val('address')}"></label><label>Teléfono<input id="rp" inputmode="tel" maxlength="20" value="${val('phone')}"></label>`+
      `<label>WhatsApp con código de país<input id="rw" inputmode="tel" maxlength="20" placeholder="595…" value="${val('whatsapp')}"></label><label>Días que abre<select id="ry">${o([['','No lo sé'],['1234567','Todos los días'],['12345','Lunes a viernes'],['123456','Lunes a sábado']].concat(h.days&&!['1234567','12345','123456'].includes(h.days)?[[h.days,h.days]]:[]),h.days)}</select></label><label>Desde<input id="r1" type="time" value="${esc(h.from||'')}"></label><label>Hasta<input id="r2" type="time" value="${esc(h.to||'')}"></label>`+
      `<label>Es gratis<select id="rg">${o([['','No lo sé'],['si','Sí'],['no','No']],ed&&ed.isFree!=null?(ed.isFree?'si':'no'):'')}</select></label><label>A quién atiende<input id="re" maxlength="200" value="${val('eligibility')}"></label><label>Latitud y longitud, si las tenés<input id="rl" maxlength="40" placeholder="-25.30, -57.63" value="${ed&&ed.lat!=null?esc(ed.lat+', '+ed.lng):''}"></label><label>Fuente (dirección web o con quién hablaste)<input id="rf" maxlength="300" value="${val('sourceUrl')}"></label></div>`+
      `<label class="chk" style="margin-top:12px"><input type="checkbox" id="rx"${ed&&ed.temporary?' checked':''}> Es temporal, como un albergue o un punto de donaciones.</label>`+
      `<p class="warn" id="rerr" hidden style="margin-top:12px"></p><div class="acts"><button class="btn" type="submit">Guardar para verificar</button><button class="btn o" type="button" id="rno">Cancelar</button></div></form>`
      :`<div class="acts frm" style="margin-bottom:12px"><button class="btn" id="rmas">Agregar</button>${l.length?'':'<button class="btn o" id="rini">Cargar la lista inicial para verificar</button>'}</div>`):'')+
    `<div class="acts frm" style="margin-bottom:12px"><select id="rfe" aria-label="Estado">${o([['','Todos los estados']].concat(Object.entries(E).map(([k,v])=>[k,`${v[0]} (${l.filter(x=>est(x)===k).length})`])),f)}</select></div>`+
    (q.length?q.map(x=>{ const e=est(x), k=x.col+'/'+x._id; return `<div class="card frm"><div class="top2"><p class="lead">${esc(x.name)}</p><span class="pill ${E[e][1]}">${E[e][0]}</span></div>`+
      dl([['Tipo',cat(x)],['Qué ofrece',x.services],['Lugar',[x.address,x.city,x.department!==x.city?x.department:''].filter(Boolean).join(', ')],['Teléfono',x.phone],['WhatsApp',x.whatsapp?F.tel(x.whatsapp):''],['Horario',x.hours?`${x.hours.days==='1234567'?'Todos los días':x.hours.days==='12345'?'Lunes a viernes':x.hours.days==='123456'?'Lunes a sábado':'Días '+x.hours.days}, ${x.hours.from} a ${x.hours.to}`:''],['Gratis',x.isFree==null?'':x.isFree?'Sí':'No'],['A quién atiende',x.eligibility],['Verificado',x.verifiedAt?fecha(x.verifiedAt):''],['Se muestra hasta',x.visibleUntil?new Date(x.visibleUntil).toLocaleDateString('es-PY'):''],['Fuente',web(x.sourceUrl)?'':x.sourceUrl]])+
      (ad?`<div class="acts">${x.temporary?`<label>Funciona hasta<input type="date" data-h="${esc(k)}"></label>`:''}${web(x.sourceUrl)?`<a class="btn o" target="_blank" rel="noopener noreferrer" href="${esc(x.sourceUrl)}">Abrir la fuente</a>`:''}<button class="btn" data-pu="${esc(k)}">${e==='pend'?'Lo comprobé, publicar':'Lo comprobé de nuevo'}</button><button class="btn o" data-ed="${esc(k)}">Editar</button>${x.status==='active'?`<button class="btn o" data-oc="${esc(k)}">Ocultar</button>`:''}</div>`:'')+`</div>`; }).join(''):vacio(l.length?'Nada con ese estado.':'Todavía no hay nada cargado.'));
  const de=k=>l.find(x=>x.col+'/'+x._id===k), otra=()=>pintaRed(box,l,hace), fin=v=>v?Date.parse(v+'T23:59:00-03:00'):0;
  $('#rfe',box).onchange=e=>{ S.redf=e.target.value; otra(); };
  $$('[data-s]',box).forEach(b=>b.onclick=()=>hace(b,()=>API.call('admin_sugerencia',{id:b.dataset.s,estado:b.dataset.e,nota:$$('[data-n]',box).find(x=>x.dataset.n===b.dataset.s).value.trim()})));
  $$('[data-pu]',box).forEach(b=>b.onclick=()=>hace(b,()=>{ const x=de(b.dataset.pu), i=$$('[data-h]',box).find(y=>y.dataset.h===b.dataset.pu), t=i?fin(i.value):0; if(x.temporary&&!(t>Date.now())) throw {aviso:'Poné hasta qué día funciona.'}; return API.call('admin_red_guardar',{col:x.col,id:x._id,d:x,publicar:true,hasta:t}); }));
  $$('[data-oc]',box).forEach(b=>b.onclick=()=>hace(b,()=>{ const x=de(b.dataset.oc); return API.call('admin_red_ocultar',{col:x.col,id:x._id}); }));
  $$('[data-ed]',box).forEach(b=>b.onclick=()=>{ S.redn=de(b.dataset.ed); otra(); $('#frd').scrollIntoView({block:'start'}); });
  if($('#rmas',box)) $('#rmas',box).onclick=()=>{ S.redn={}; otra(); };
  if($('#rini',box)) $('#rini',box).onclick=e=>hace(e.target,async()=>{ const j=await (await fetch('red-inicial.json',{cache:'no-store'})).json(); for(const x of j) await API.call('admin_red_guardar',{col:x.col,id:x.id,d:x,publicar:false}); });
  const fm=$('#frd',box); if(!fm) return; const v=i=>$('#'+i).value.trim(), tipos=()=>{ $('#rt').innerHTML=o(v('rc')==='help_points'?D.PUNTOS:D.TEMAS,ed&&ed.category); }; tipos(); $('#rc').onchange=tipos;
  $('#rno').onclick=()=>{ S.redn=null; otra(); };
  fm.onsubmit=e=>{ e.preventDefault(); const er=$('#rerr'), mal=x=>{ er.hidden=false; er.textContent=x; er.scrollIntoView({block:'center'}); }, n=x=>x.replace(/\D/g,''), ll=v('rl')?v('rl').split(',').map(Number):[null,null]; er.hidden=true;
    if(v('rn').length<3) return mal('Escribí el nombre.'); if(v('ru').length<2) return mal('Escribí la ciudad.'); if(!v('rp')&&!v('rw')&&!v('ra')) return mal('Poné al menos un teléfono, un WhatsApp o una dirección.');
    if(v('rp')&&n(v('rp')).length<3) return mal('Revisá el teléfono.'); if(v('rw')&&!/^\d{8,15}$/.test(n(v('rw')))) return mal('Revisá el WhatsApp: va con código de país.'); if(v('ry')&&(!v('r1')||!v('r2')||v('r1')===v('r2'))) return mal('Completá el horario.');
    if(v('rl')&&!(ll.length===2&&ll[0]>-28&&ll[0]<-19&&ll[1]>-63&&ll[1]<-54)) return mal('Revisá la latitud y la longitud.'); if(v('rf').length<3) return mal('Poné la fuente.');
    hace($('button[type=submit]',fm),async()=>{ await API.call('admin_red_guardar',{col:v('rc'),id:ed&&ed._id,publicar:false,d:{name:v('rn'),category:v('rt'),services:v('rs'),city:v('ru'),department:v('rd'),address:v('ra'),phone:n(v('rp')),whatsapp:n(v('rw')),hours:v('ry')?{days:v('ry'),from:v('r1'),to:v('r2')}:null,isFree:v('rg')?v('rg')==='si':null,eligibility:v('re'),sourceUrl:v('rf'),lat:ll[0],lng:ll[1],temporary:$('#rx').checked}}); S.redn=null; }); };
}
/* constancia para imprimir. No es un documento fiscal. */
function constancia(x){
  const h=(S.data.ayudantes||{})[x.helperUid]||{}, d=document.createElement('div'); d.className='recibo';
  d.innerHTML=`<div class="in"><h1>Constancia de donación</h1><p>Rescate Paraguay, una iniciativa de OPRO, deja constancia de que recibió de <b>${esc(x.helperName)}</b>${h.ruc?`, RUC ${esc(h.ruc)},`:''} la suma de <b>${dato(x.amount,x.currency)}</b> el ${esc(x.date.split('-').reverse().join('/'))}.</p><p>Destino: ${esc([DEST[x.destinationType],x.destination].filter(Boolean).join(': '))}. Rubro: ${esc(F.lista(D.RUBROS,[x.category]))}.</p><p>Número de constancia: ${esc(x._id.slice(0,10).toUpperCase())}</p><p>Este papel no es factura ni comprobante fiscal.</p><p style="margin-top:50px">______________________________<br>Firma y aclaración</p><div class="acts"><button class="btn" data-i>Imprimir</button><button class="btn o" data-c>Cerrar</button></div></div>`;
  document.body.appendChild(d); $('[data-i]',d).onclick=()=>print(); $('[data-c]',d).onclick=()=>d.remove();
}
function verPedido(id){
  if((S.data.solicitudes||{})[id]) return verNuevo(id);
  const p=pedidos().find(x=>x._id===id); if(!p) return;
  const g=grupos(F.pedido(p),['Mapa','Prioridad','Situación','Necesita','Servicio que corresponde']), c=quienesContactaron(id);
  const {d,close}=ficha(p,`Pide ayuda · ${esc(p.id)} · ${esc(ago(p.ts))}<br>${prio(p.prio)} ${estadoPill(p.estado,p.dudoso)}`,
    sec('Qué está pasando',g['Emergencia'],`<p class="lead">${esc((p.sitLabels||[p.sitLabel]).filter(Boolean).join(', '))}</p>`)+
    ((p.needs||[]).length?sec('Qué necesita',[],chips(p.needs.map(n=>F.lista(D.NEEDS,[n])))):'')+
    sec('Dónde está',g['Lugar'])+sec('Quiénes son',g['Grupo'])+
    sec('Servicios que corresponden',[],chips(servicios(p).map(SERV)))+
    sec('Voluntarios que lo contactaron',[],c.length?c.map(v=>persona('data-vol',v._id,F.nombre(v.nombre),'<b>Ver ficha</b>')).join(''):nota('Ninguno todavía.'))+
    conex(p,g),
    S.rol==='auditor'?'':Object.keys(ESTADOS).filter(k=>k!==p.estado||p.dudoso).map(k=>`<button class="btn ${k==='ayudado'?'g':'o'}" data-e="${k}">${ESTADOS[k]}</button>`).join(''),F.mapa(p.coords));
  $$('[data-e]',d).forEach(b=>b.onclick=async()=>{ const e=b.dataset.e, bs=$$('[data-e]',d); bs.forEach(x=>x.disabled=true); b.textContent='Guardando…';
    try{ await API.call('admin_update',{id,estado:e}); Object.assign(S.data.pedidos[id],{estado:e,actualizado:new Date().toISOString()}); close(); paint(); }
    catch(_){ bs.forEach(x=>x.disabled=false); b.textContent=ESTADOS[e]; const m=$('#ferr',d); m.hidden=false; m.textContent='No pudimos guardar el cambio. Probá de nuevo.'; } });
}
/* registro de quien quiere ayudar: todos los datos, lo que no coincide y la decisión */
const parecido=(a,b)=>{ const p=x=>norm(x).split(/[^a-zñ]+/).filter(w=>w.length>2), x=p(a), y=p(b); return !x.length||!y.length||x.filter(w=>y.includes(w)).length>=Math.min(2,x.length,y.length); };
async function verAyudante(uid){
  let r; try{ r=await API.call('admin_ayudante',{uid}); }catch(_){ $('#upd').textContent='No pudimos abrir el registro. Probá de nuevo.'; return; }
  const h=aFila(r.h), i=r.i, emp=h.personType==='con_ruc', o=h.offer||{}, m=h.donation, L=(l,k)=>F.lista(l,k?[k]:[]), ojo=[];
  if(!parecido(h.googleName,i.fullName)) ojo.push(`El nombre de la cuenta de Google (${h.googleName||'sin nombre'}) no coincide con ${i.fullName||'el nombre que escribió'}.`);
  const otros=vals('ayudantes').filter(x=>x._id!==uid&&((h.ruc&&x.ruc===h.ruc)||x.whatsapp===h.whatsapp)); if(otros.length) ojo.push(`Mismo RUC o WhatsApp que otro registro: ${otros.map(x=>x.displayName).join(', ')}.`);
  const ci=String(i.docNumber||''); if(!emp&&h.hasRuc&&i.docType==='ci'&&h.ruc.split('-')[0]!==ci) ojo.push('El número del RUC no es el de la cédula.');
  const suyas=vals('feedback').filter(x=>x.helperUid===uid), notas=suyas.filter(x=>x.rating), den=await cola('reports','createdAt').then(l=>l.filter(x=>x.kind==='ayudante'&&((S.data.solicitudes||{})[x.requestId]||{}).asignado===uid)).catch(()=>[]);
  if(den.some(x=>x.status==='pending')) ojo.push('Tiene denuncias sin revisar.');
  const {d,close}=ficha(h,`${emp?'Organización con RUC':'Persona física'} · enviado ${esc(ago(h.submittedAt))}<br>${pillAy(h)} ${pillDin(h)}`,
    (ojo.length?`<section><h3>Para revisar con atención</h3>${ojo.map(x=>`<p class="warn">${esc(x)}</p>`).join('')}</section>`:'')+
    sec('Identidad',[['RUC',h.ruc||(emp?'':'No tiene')],[emp?'Razón social':'Nombre',emp?h.displayName:i.fullName],['Nombre de fantasía',h.tradeName],['Tipo',L(D.ORGS,h.orgType)],['Rubro',h.activity],
      [emp?'Representante':'',emp?[i.fullName,i.representativeRole].filter(Boolean).join(', '):''],['Documento',F.documento({docTipo:i.docType,doc:ci})],['Profesión',i.profession],['Teléfono',F.tel(i.corporatePhone)],['Dirección',i.address]])+
    sec('Cuenta de Google',[['Nombre',h.googleName],['Correo',h.googleEmail]])+
    sec('Qué ofrece',[['Tipo de ayuda',F.lista(D.AYUDAS,h.helpTypes)],['Cuándo',L(D.DISPO,h.availability)],['Cuenta con',F.lista(D.RECURSOS,h.resources)],['Zona',[h.city,h.department].filter(Boolean).join(', ')],['WhatsApp',F.tel(h.whatsapp)],['Detalle',h.description],
      ['Bienes o servicios',o.what],['Cantidad',o.quantity],['Entrega',L(D.ENTREGA,o.delivery)],['Llega hasta',o.coverage]])+
    (m?sec('Ayuda con dinero',[['Monto',L(D.MONTOS[m.currency]||[],m.amountRange)],['Frecuencia',L(D.FRECUENCIA,m.frequency)],['Forma',L(D.METODO,m.methodIntent)],['Recibo',m.wantsReceipt?`Sí, a nombre de ${h.displayName}, RUC ${h.ruc}`:'No'],['Figurar como donante',m.publicRecognition?'Sí':'Prefiere el anonimato']],nota('Es sólo una intención. La app no recibe pagos.')):'')+
    (h.wantsPublicAlly?sec('Quiere aparecer como aliado',[['Nombre para publicar',h.allyName]],nota('Aprobar el registro no lo publica. Se publica en la pestaña Aliados, después de confirmar la entrega.')):'')+
    (suyas.length||den.length?sec('Cómo le fue ayudando',[['Promedio',notas.length?(notas.reduce((a,x)=>a+x.rating,0)/notas.length).toFixed(1).replace('.',',')+' de 5, '+plural(notas.length,'nota','notas'):''],['Ayudas confirmadas',String(suyas.filter(x=>x.received).length)],['Denuncias',den.length?den.map(x=>DENU[x.reason]||x.reason).join(', '):'Ninguna']],suyas.filter(x=>x.comment).map(x=>nota(`“${x.comment}”`)).join('')):'')+
    sec('Historial de revisión',[],r.hist.length?r.hist.map(x=>`<p class="nota"><b>${esc(AY[x.status]||x.status)}</b>${x.moneyApprovalStatus!=='not_applicable'?' · '+esc(DIN[x.moneyApprovalStatus]):''} · ${esc(fecha(x.createdAt))}${x.publicNote?'<br>Mensaje a la persona: '+esc(x.publicNote):''}${x.interna?'<br>Nota interna: '+esc(x.interna):''}</p>`).join(''):nota('Todavía nadie lo revisó.'))+
    (!soyAdmin()&&S.rol?'':`<section><h3>Notas de esta revisión</h3>${h.ruc?nota('Verificá el RUC en la consulta pública de la DNIT y anotá el resultado en la nota interna.'):''}<input id="npub" maxlength="500" placeholder="Mensaje para la persona (lo ve en su pantalla)" aria-label="Mensaje para la persona"><input id="nint" maxlength="1000" placeholder="Nota interna: sólo el administrador" aria-label="Nota interna" style="margin-top:8px"></section>`),
    !soyAdmin()&&S.rol?'':
    // [texto, estado, dinero]
    [[m?'Aprobar todo':'Aprobar','approved',m?'approved':'not_applicable','g']].concat(m?[['Aprobar sólo la ayuda sin dinero','approved',h.moneyApprovalStatus==='approved'?'pending':h.moneyApprovalStatus,'o'],['Aprobar sólo el dinero',h.status,'approved','o'],['No aprobar el dinero',h.status,'rejected','o']]:[])
      .concat(h.status==='approved'?[['Advertir y mantener','approved',h.moneyApprovalStatus,'o']]:[]).concat([['Pedir más información','needs_info',h.moneyApprovalStatus,'o'],['Rechazar','rejected',m?'rejected':'not_applicable','o'],['Suspender','suspended',m?'rejected':'not_applicable','o']])
      .map(([n,e,q,c])=>`<button class="btn ${c}" data-e="${e}" data-q="${q}">${n}</button>`).join(''));
  $$('[data-e]',d).forEach(b=>b.onclick=async()=>{ const bs=$$('[data-e]',d), tx=b.textContent, er=$('#ferr',d), nota=$('#npub',d).value.trim(); er.hidden=true;
    const mal=x=>{ er.hidden=false; er.textContent=x; er.scrollIntoView({block:'center'}); };
    if(b.dataset.e==='needs_info'&&!nota){ mal('Escribí en el mensaje qué información falta.'); $('#npub',d).focus(); return; }
    if(tx.startsWith('Advertir')&&!nota){ mal('Escribí en el mensaje la advertencia.'); $('#npub',d).focus(); return; }
    bs.forEach(x=>x.disabled=true); b.textContent='Guardando…';
    try{ await API.call('admin_revisar',{uid,v:r.v,antes:h.status,estado:b.dataset.e,dinero:b.dataset.q,nota,interna:$('#nint',d).value.trim()});
      S.data.ayudantes[uid]=Object.assign({},h,{status:b.dataset.e,moneyApprovalStatus:b.dataset.q,publicNote:nota}); close(); paint(); }
    catch(e){ bs.forEach(x=>x.disabled=false); b.textContent=tx; mal([400,409].includes(e.status)?'La persona cambió sus datos mientras lo mirabas. Cerrá y abrí de nuevo el registro.':'No pudimos guardar la revisión. Probá de nuevo.'); } });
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
