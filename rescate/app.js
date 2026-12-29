/* Rescate Paraguay — app. Intermediario: registra, clasifica y deriva al organismo.
   No responde pedidos, no despacha rescates y no reemplaza al 911. */
(function(){
'use strict';
const C=self.CONFIG, D=self.SOS, I=self.I18N, t=I.t;
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];

/* Todo texto externo (feed de avisos, registros guardados, lo que escribe la gente)
   pasa por esc() antes de entrar en innerHTML. */
const esc=v=>String(v==null?'':v).replace(/[&<>"'`=\/]/g,c=>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;','=':'&#61;','/':'&#47;'}[c]));

/* ---------- íconos SVG de trazo, 24x24, 1.6 ---------- */
const WAVES='M3 17c1.5 0 1.5-1.2 3-1.2s1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2M3 20.5c1.5 0 1.5-1.2 3-1.2s1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2';
const IC={
  phone:'M5 4h3.5l1.8 4.4-2.3 1.4a11 11 0 0 0 6.2 6.2l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z',
  map:'M9 4L3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4zM9 4v13.5M15 6.5V20',
  pin:'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM9.7 10a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 0 0-4.6 0',
  bell:'M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15L6 16zM10 20.5a2 2 0 0 0 4 0',
  lifebuoy:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6',
  book:'M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z',
  chevron:'M9 6l6 6-6 6', oir:'M4 10v4h3.5L12 18V6L7.5 10H4zM15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11', back:'M15 6l-6 6 6 6',
  location:'M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11zM12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z',
  satellite:'M9 9l6 6M6 6l3-3 3 3-3 3zM15 15l3-3 3 3-3 3zM4 14a6 6 0 0 0 6 6M4 17.5A2.5 2.5 0 0 0 6.5 20',
  plus:'M12 5v14M5 12h14', minus:'M5 12h14', expand:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  water:'M3 9c1.5 0 1.5-1.5 3-1.5S7.5 9 9 9s1.5-1.5 3-1.5S13.5 9 15 9s1.5-1.5 3-1.5S19.5 9 21 9M3 14c1.5 0 1.5-1.5 3-1.5s1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5M3 19c1.5 0 1.5-1.5 3-1.5s1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5',
  rain:'M7 14.5a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 7a3.75 3.75 0 0 1 0 7.5H7zM8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5',
  wind:'M3 8h10.5A2.5 2.5 0 1 0 11 5.5M3 12h15.5a2.5 2.5 0 1 1-2.5 2.5M3 16h8',
  bolt:'M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z',
  'plug-off':'M9 3v4M15 3v4M7 7h10v4a5 5 0 0 1-10 0zM12 16v5M3 3l18 18',
  'house-water':'M4 11l8-6.5 8 6.5M6 9.5V14M18 9.5V14'+WAVES.replace(/^M/,'M'),
  'house-x':'M4 11l8-6.5 8 6.5M6 9.5V20h12V9.5M10 12.5l4 4M14 12.5l-4 4',
  roof:'M3 13l9-7.5 9 7.5M6 11v9h12v-9M15 3.5l2.5-1.2M18.5 5.5l2.5-1',
  'bulb-off':'M9 18h6M10 21h4M8.2 14A6 6 0 0 1 12 3a6 6 0 0 1 4.2 10.3c-.8.8-1.2 1.7-1.2 2.7M3 3l18 18',
  'tap-off':'M3 8h8M7 8V5M5 5h4M11 8h3a4 4 0 0 1 4 4v2h-3v-2a1 1 0 0 0-1-1H3M16.5 17.5v.01M16.5 20.5v.01M3 3l18 18',
  'person-q':'M9 7.5a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 20a7 7 0 0 1 9.5-6.5M17.5 14.5a2 2 0 1 1 2.5 1.9V17.5M20 20.5v.01',
  'person-alert':'M9 7.5a3 3 0 1 0 6 0 3 3 0 0 0-6 0M4 20a7 7 0 0 1 11-5.7M19 13.5v4M19 20.5v.01',
  tree:'M12 21v-6M12 15l-3-3M12 3a5 5 0 0 0-5 5 4 4 0 0 0 1 7h8a4 4 0 0 0 1-7 5 5 0 0 0-5-5zM3 21h18',
  island:'M12 13V6M12 6c-2-2-5-2-6.5 0M12 6c2-2 5-2 6.5 0M12 6c-1-2.5 0-4 2-4M6 13h12'+WAVES,
  dots:'M5 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0M11 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0M17 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0',
  check:'M5 12.5l4.5 4.5L19 7.5',
  'check-circle':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.5l3 3 5-6',
  'wifi-off':'M3 3l18 18M8.5 16a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 5-2.7M14.5 9.9A10 10 0 0 1 19 12.5M2 9a14.5 14.5 0 0 1 4-2.6M10.5 5.1A14.5 14.5 0 0 1 22 9M12 19.5v.01',
  shield:'M12 3l7.5 3v5.5c0 4.5-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5-7.5-9.5V6z',
  'user-check':'M8 7.5a3.5 3.5 0 1 0 7 0 3.5 3.5 0 0 0-7 0M3.5 20a8 8 0 0 1 11-7.4M15 18l2 2 4-4.5',
  'hand-heart':'M12 9c-1-1.8-4-1.8-4.5.6-.4 2 2.5 4 4.5 5.4 2-1.4 4.9-3.4 4.5-5.4-.5-2.4-3.5-2.4-4.5-.6zM3 17.5l3.5-1.5c1-.4 2-.4 3 0l3.5 1.5h3.5a1.5 1.5 0 0 1 0 3H9',
  alert:'M12 4L2.5 20h19L12 4zM12 10v4.5M12 17.5v.01',
  x:'M6 6l12 12M18 6L6 18',
  info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.5M12 7.5v.01',
  clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  download:'M12 4v11M7 10.5l5 5 5-5M5 20h14',
  search:'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20',
  hourglass:'M7 3h10M7 21h10M8 3c0 4 8 5 8 9s-8 5-8 9M16 3c0 4-8 5-8 9',
  user:'M8 7.5a4 4 0 1 0 8 0 4 4 0 0 0-8 0M4 20.5a8 8 0 0 1 16 0',
  sos:'M12 14.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.5 21.5a5.5 5.5 0 0 1 11 0M7.2 6.2a6.8 6.8 0 0 1 9.6 0M4.6 3.6a10.5 10.5 0 0 1 14.8 0',
  hands:'M2.5 13.5l3-3 3.2 1.8a2 2 0 0 0 2 0l1.3-.8M21.5 13.5l-3-3-4.7 2.7a1.6 1.6 0 0 1-2.1-2.3l2.6-2.6a2 2 0 0 1 1.9-.5l2.3.7M5.5 16.5l2.5 2.3a1.5 1.5 0 0 0 2-.1M8.5 15l2.8 2.6a1.5 1.5 0 0 0 2-.1M11.8 14l2.6 2.4a1.5 1.5 0 0 0 2.1-2.1l-1.2-1.2M18.5 10.5l-2.7 2.6',
  camera:'M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.5-2.2h5.4L16.2 7h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5zM12 16a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z',
  'shield-alert':'M12 3l7.5 3v5.5c0 4.5-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5-7.5-9.5V6zM12 8.5v4.5M12 16v.01',
  bag:'M6 8h12l-1 12.5H7zM9 8V6.5a3 3 0 0 1 6 0V8M4 12l16 0',
  fist:'M8 10V6.5a1.5 1.5 0 0 1 3 0V10M11 9.5V5.5a1.5 1.5 0 0 1 3 0v4M14 9.5V6.5a1.5 1.5 0 0 1 3 0v6.5a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 5 13.5V11a1.5 1.5 0 0 1 3 0v1.5',
  car:'M5 16.5V12l1.8-4.6A1.5 1.5 0 0 1 8.2 6.5h7.6a1.5 1.5 0 0 1 1.4.9L19 12v4.5M3.5 16.5h17M5 12h14M7.5 19a1.5 1.5 0 1 0 0-3M16.5 19a1.5 1.5 0 1 0 0-3',
  eye:'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  share:'M12 15V3.5M8 7l4-4 4 4M7 10.5H5.5v10h13v-10H17',
  'plus-square':'M5 3.5h14a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5zM12 8v8M8 12h8',
  phone2:'M5 4h3.5l1.8 4.4-2.3 1.4a11 11 0 0 0 6.2 6.2l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z',
  chat:'M4 19.5l1.2-3.6A8 8 0 1 1 8.4 19zM9 12h.01M12 12h.01M15 12h.01',
  logout:'M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14M10 16l4-4-4-4M14 12H4',
  /* tiempo */
  sol:'M12 4.5V2.5M12 21.5v-2M19.5 12h2M2.5 12h2M17.3 6.7l1.4-1.4M5.3 18.7l1.4-1.4M17.3 17.3l1.4 1.4M5.3 5.3l1.4 1.4M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z',
  nublado:'M7.5 19.5h9.2a4.3 4.3 0 0 0 .6-8.55A5.5 5.5 0 0 0 6.6 11.1 4.2 4.2 0 0 0 7.5 19.5z',
  parcial:'M15.5 7.2a4 4 0 1 0-5.9 3.4M18.5 6.2l1.2-1.2M17 2.6V1.4M21.6 7h1.2M6.5 20.5h8.7a4 4 0 0 0 .5-7.96A5.1 5.1 0 0 0 5.7 12.4 3.9 3.9 0 0 0 6.5 20.5z',
  niebla:'M7 15.5h9.2a4.3 4.3 0 0 0 .6-8.55A5.5 5.5 0 0 0 6.1 7.1 4.2 4.2 0 0 0 7 15.5zM4 18.5h16M6.5 21.5h11',
  tormenta:'M7.5 15.5h9.2a4.3 4.3 0 0 0 .6-8.55A5.5 5.5 0 0 0 6.6 7.1 4.2 4.2 0 0 0 7.5 15.5zM13 14.5l-3 4h3.5l-1.5 4',
  termo:'M14 14.3V5.5a2 2 0 1 0-4 0v8.8a4 4 0 1 0 4 0zM12 10v6',
  gota:'M12 3.5s5.5 6 5.5 9.5a5.5 5.5 0 1 1-11 0C6.5 9.5 12 3.5 12 3.5z',
  baro:'M12 3.5a8.5 8.5 0 0 0-7.4 12.7h14.8A8.5 8.5 0 0 0 12 3.5zM12 14l3.5-4',
  sube:'M12 19V5M6.5 10.5 12 5l5.5 5.5',
  baja:'M12 5v14M6.5 13.5 12 19l5.5-5.5',
  casa:'M4 11.5 12 4.5l8 7M6 10v9.5h12V10M10 19.5v-5h4v5', igual:'M5 12h14', play:'M8 5.5v13l10.5-6.5z', pause:'M9 6v12M15 6v12',
  rio:'M3 7.5c3-2 5.5 2 9 0s5.5 2 9 0M3 13c3-2 5.5 2 9 0s5.5 2 9 0M3 18.5c3-2 5.5 2 9 0s5.5 2 9 0'
};
const icon=(n,cls)=>`<svg class="i${cls?' '+cls:''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]||''}"/></svg>`;

/* ---------- utilidades ---------- */
const DEP=Object.fromEntries(D.DEPS.map(d=>[d.key,d]));
const depName=k=>DEP[k]?DEP[k].n:'';
const lbl=(list,k)=>{ const f=list.find(x=>x[0]===k); return f?t(f[1]):''; };
const digits=s=>String(s||'').replace(/\D+/g,'');
const store={
  get(k,d){ try{ const v=JSON.parse(localStorage.getItem('sospy.'+k)); return v==null?d:v; }catch(_){ return d; } },
  set(k,v){ try{ v==null?localStorage.removeItem('sospy.'+k):localStorage.setItem('sospy.'+k,JSON.stringify(v)); }catch(_){} }   // null borra: al leer vuelve el valor por defecto
};
function ago(ts){
  const ms=Date.parse(ts); if(!ms) return '';
  const m=Math.max(0,Math.round((Date.now()-ms)/60000));
  const en=I.lang()==='en';
  if(m<1) return t('recién');
  const unit=(n,k)=>en?`${n} ${t(k)}`:`${t('hace')} ${n} ${t(k)}`;
  if(m<60) return unit(m,'min');
  const h=Math.round(m/60); if(h<24) return unit(h,'h');
  const d=Math.round(h/24); return unit(d,d===1?'día':'días');
}
/* azar sin sesgo y sin letras que se confunden (0 O 1 I L) */
function azar(n,A){ const r=[]; while(r.length<n) for(const b of crypto.getRandomValues(new Uint8Array(n*2))) if(b<256-256%A.length&&r.length<n) r.push(A[b%A.length]); return r.join(''); }
const CLARAS='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const codigoNuevo=()=>`PY-${azar(5,CLARAS)}-${azar(4,CLARAS)}-${azar(4,CLARAS)}`;
function caseId(){
  const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r=new Uint8Array(5);
  (self.crypto||{}).getRandomValues ? crypto.getRandomValues(r) : r.forEach((_,i)=>r[i]=Math.random()*256);
  return 'PY-'+[...r].map(b=>A[b%A.length]).join('');
}
function normTel(raw,cc){   // 0981 123 456 -> 595981123456 (payload) y 0981123456 (pantalla)
  let d=digits(raw);
  if(cc&&cc!=='595'){ d=d.replace(/^0+/,''); if(!d.startsWith(cc)) d=cc+d; return {tel:d, local:'+'+d}; }
  if(cc==='') return {tel:d.replace(/^00/,''), local:'+'+d.replace(/^00/,'')};
  if(d.startsWith('00595')) d=d.slice(2);
  if(d.startsWith('595')) return {tel:d, local:'0'+d.slice(3)};
  if(d.startsWith('0')) return {tel:'595'+d.slice(1), local:d};
  if(d.length===9&&d[0]==='9') return {tel:'595'+d, local:'0'+d};
  return {tel:d, local:d};
}
const fmtLocal=t=>{ if(String(t).startsWith('+')) return t; const d=digits(t); return d.length===10?`${d.slice(0,4)} ${d.slice(4,7)} ${d.slice(7)}`:d; };

/* ---------- estado ---------- */
const S={ bip:null, poll:null, tab:'', alerts:[], alertsAt:null, alertsSrc:'', clima:null, rios:null, ciudad:0, rioAbierto:'', rioTipo:'', climaView:'tiempo', gateNext:null, gatePre:null, map:null, view:'home', flow:'', qi:0, dir:1, F:null, last:null };

/* ============================================================
   AVISOS
   ============================================================ */
function normAlert(a){
  if(!a||typeof a!=='object') return null;
  const level=String(a.level||'').toLowerCase();
  if(!D.LEVELS[level]) return null;
  const key=D.slug(a.region);
  return { key:DEP[key]?key:null, region:DEP[key]?DEP[key].n:String(a.region||''),
    hazard:String(a.hazard||'').toLowerCase(), level, desde:a.desde||null, texto:String(a.texto||'') };
}
const hz=a=>{ const h=D.HAZARDS[a.hazard]; return h?{t:t(h.t),ic:h.ic}:{t:a.hazard||t('Aviso'),ic:'alert'}; };
function byRegion(){
  const out={};
  for(const a of S.alerts){ if(!a.key) continue;
    const r=out[a.key]||(out[a.key]={level:a.level,count:0,hazards:[],items:[]});
    r.count++; r.items.push(a);
    if(D.LEVELS[a.level].z>D.LEVELS[r.level].z) r.level=a.level;
    const t=hz(a).t; if(!r.hazards.includes(t)) r.hazards.push(t); }
  return out;
}
const sortAlerts=l=>l.slice().sort((a,b)=>D.LEVELS[b.level].z-D.LEVELS[a.level].z||(Date.parse(b.desde)||0)-(Date.parse(a.desde)||0));

async function loadAlerts(){
  let list=null, src='';
  if(C.alertsEndpoint){
    try{ const r=await self.DATOS(C.alertsEndpoint); if(!r.ok) throw 0;
      const j=await r.json(); list=(Array.isArray(j)?j:[]); src='live';
      store.set('alerts',{at:new Date().toISOString(),list});
    }catch(_){ const c=store.get('alerts',null); if(c){ list=c.list; S.alertsAt=c.at; src='cache'; } }
    if(src==='live') S.alertsAt=new Date().toISOString();
  }
  S.alertsSrc=src||'none';
  S.alerts=sortAlerts((list||[]).map(normAlert).filter(Boolean));
  renderBadge(); notifyNew();
  if(S.map) S.map.setAlerts(byRegion());
  if(S.tab==='alertas'&&S.climaView==='avisos') renderAlertas();
  if(S.tab==='mapa'){ renderRegions(); }
}

/* ------------------------------------------------------------
   TIEMPO Y RÍOS DE LA DMH
   Los lee el robot de GitHub cada 10 minutos (scripts/dmh_clima.py,
   scripts/dmh_rios.py). Sin señal se usa la última copia guardada.
   ------------------------------------------------------------ */
async function loadJSON(url,key){
  try{
    const r=await self.DATOS(url);
    if(!r.ok) throw 0;
    const j=await r.json();
    store.set(key,j);
    return j;
  }catch(_){ return store.get(key,null); }
}
async function loadDMH(){
  const [c,r]=await Promise.all([loadJSON('clima.json','clima'),loadJSON('rios.json','rios')]);
  S.clima=c; S.rios=r;
  if(S.tab==='alertas') renderAlertas();
}

/* ============================================================
   PESTAÑAS — Liquid Glass Tab Bar
   ============================================================ */
const FI={  // íconos rellenos de la tab bar (mismo estilo del componente)
  ayuda:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5ZM10.75 7h2.5v3.75H17v2.5h-3.75V17h-2.5v-3.75H7v-2.5h3.75V7Z"/></svg>',
  mapa:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.5 3.6 3.7 5.5A1.1 1.1 0 0 0 3 6.5v13.1c0 .78.79 1.31 1.51 1.02L8.5 19V3.6Zm1.5-.1v15.5l4 1.9V5.4l-4-1.9Zm5.5 1.9v15.5l4.79-1.9A1.1 1.1 0 0 0 21 18V4.9c0-.78-.79-1.31-1.51-1.02L15.5 5.4Z"/></svg>',
  alertas:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5A6.5 6.5 0 0 0 5.5 9v4.1L3.9 16a1 1 0 0 0 .87 1.5h14.46A1 1 0 0 0 20.1 16l-1.6-2.9V9A6.5 6.5 0 0 0 12 2.5ZM9.2 19a2.9 2.9 0 0 0 5.6 0H9.2Z"/></svg>',
  e911:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.2 3h3.6c.5 0 .9.3 1.1.8l1.6 4c.2.5 0 1.1-.4 1.4l-2 1.3a11.4 11.4 0 0 0 5.4 5.4l1.3-2c.3-.4.9-.6 1.4-.4l4 1.6c.5.2.8.6.8 1.1v3.6c0 1-.8 1.8-1.8 1.8C10.6 21.6 2.4 13.4 2.4 4.8 2.4 3.8 3.2 3 4.2 3h1Z"/></svg>',
  seguridad:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.2 20.2 5.4v6.2c0 5-3.5 9.1-8.2 10.4-4.7-1.3-8.2-5.4-8.2-10.4V5.4L12 2.2Zm-1.2 5.3h2.4v6h-2.4v-6Zm0 7.8h2.4v2.4h-2.4v-2.4Z"/></svg>',
  donar:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.8 10.6 19.5C5.6 15 2.5 12.2 2.5 8.6 2.5 5.8 4.7 3.6 7.5 3.6c1.7 0 3.4.8 4.5 2.1 1.1-1.3 2.8-2.1 4.5-2.1 2.8 0 5 2.2 5 5 0 3.6-3.1 6.4-8.1 10.9L12 20.8Z"/></svg>',
  guia:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.5 5.2c0-.9.7-1.6 1.6-1.6 2.6 0 4.7.6 6.15 1.8v14.9c-1.5-1-3.5-1.5-6.15-1.5-.9 0-1.6-.7-1.6-1.6V5.2Zm9.25.2c1.45-1.2 3.55-1.8 6.15-1.8.9 0 1.6.7 1.6 1.6v12c0 .9-.7 1.6-1.6 1.6-2.65 0-4.65.5-6.15 1.5V5.4Z"/></svg>'
};
const TABS=[['ayuda','Ayuda'],['mapa','Mapa'],['911','911'],['alertas','Clima'],['donar','Donar']];
const PAGS=['seguridad','guia','ahora','aliados','red'];   // se abren desde el inicio y el menú; en la barra queda marcada Ayuda
let TB=null;
function initTabs(){
  TB=LiquidGlassTabBar($('#tabs'),{ items:TABS.map(([id,label])=>({id,label:t(label),icon:FI[id==='911'?'e911':id]})),
    value:currentTab(), onChange:id=>{ if(currentTab()!==id) location.hash=id; } });
  window.addEventListener('hashchange',route);
  route();
}
const currentTab=()=>{ const h=(location.hash||'').slice(1); return PAGS.includes(h)||TABS.some(t=>t[0]===h)?h:'ayuda'; };
/* fundido de entrada: sólo al cambiar de pantalla, no cuando se refrescan los datos */
function entrar(el){ el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); clearTimeout(el._e); el._e=setTimeout(()=>el.classList.remove('entra'),300); }
/* menú de arriba: sólo se ve en pantallas grandes (pc.css); el 911 va aparte, en rojo */
const NAVPC=[['ayuda','Ayuda'],['mapa','Mapa'],['alertas','Clima'],['seguridad','Seguridad'],['guia','Guía'],['red','Red de ayuda'],['donar','Donar'],['911','911']];
function renderNav(){
  const n=$('#navpc'), k=currentTab(); if(!n) return;
  n.innerHTML=NAVPC.map(([id,l])=>`<a href="#${id}"${id===k||(k==='ahora'&&id==='guia')?' aria-current="page"':''}${id==='911'?' class="n911"':''}>${t(l)}${id==='alertas'&&S.alerts.length?`<i>${S.alerts.length}</i>`:''}</a>`).join('');
  // con Ayuda ya abierta, vuelve a la portada
  $('a',n).onclick=e=>{ if(currentTab()!=='ayuda'||S.view==='home') return; e.preventDefault(); if(S.view==='flow') return; stopPoll(); S.view='home'; renderAyuda(); window.scrollTo(0,0); };
}
function route(){
  // al tocar una notificación
  const n=location.hash; if(n==='#pedido'||n==='#voluntario'){ history.replaceState(null,'','#ayuda'); S.F=null;
    S.view=n==='#pedido'?'cuenta':ayudante()?'ayudar':'home'; }
  const k=currentTab(), otra=k!==S.tab; S.tab=k; if(TB) TB.set(k); renderNav();
  $$('section.tab').forEach(s=>s.classList.toggle('on',s.id==='t-'+k));
  if(k==='mapa') renderMapa();
  if(k==='alertas') renderAlertas();
  if(k==='ayuda') renderAyuda();
  if(k==='guia') renderGuia();
  if(k==='ahora'){ if(otra) S.ah=null; renderAhora(); }
  if(k==='donar') renderDonar($('#t-donar'));
  if(k==='aliados') renderAliados($('#t-aliados'));
  if(k==='red') renderRed($('#t-red'));
  if(k==='911') render911();
  if(k==='seguridad') renderSeguridad();
  if(k!=='ayuda'||S.view!=='cuenta') stopPoll();
  if(otra&&!(k==='ayuda'&&S.view==='flow')) entrar($('#t-'+k));
  window.scrollTo(0,0); if(S.puerta) puerta(); ponSalida();
  if(location.hash==='#instalar'&&!S.inst&&!standalone()){ S.inst=true; if(isIOS()&&!enApp()) globoInstalar(); else hojaInstalar(); }   // dirección del código QR
}
function go(tab){ if(location.hash==='#'+tab) route(); else location.hash=tab; }
function renderBadge(){ if(TB) TB.badge('alertas',S.alerts.length); renderNav(); }
/* ============================================================
   MAPA
   ============================================================ */
function renderMapa(){
  const el=$('#t-mapa');
  if(!el.dataset.ready){
    el.innerHTML=
      `<div class="head"><h1>${t('Mapa')}</h1></div>`+
      `<div class="pc2 vmapa"><div><div id="map" class="sat fixed" role="img" aria-label="${t('Mapa de avisos por departamento')}"></div></div><div>`+
      `<label class="fl pick"><span>${t('Tocá tu ciudad en el mapa o elegila acá')}</span><select class="field" id="mciu"><option value="">${t('Elegí una ciudad')}</option>${SOSMap.CIUDADES.map((c,i)=>[c[0],i]).sort((a,b)=>a[0].localeCompare(b[0])).map(([n,i])=>`<option value="${i}">${esc(n)}</option>`).join('')}</select></label>`+
      `<h2 class="sub">${t('Regiones con aviso')}</h2>`+
      `<div class="card list" id="reglist"></div>`+
      `<button class="lnk" id="quietBtn" style="padding:0 4px"></button>`+
      `<div class="card list quiet" id="quiet" hidden></div></div></div>`;
    el.dataset.ready='1';
    S.map=SOSMap($('#map'),{ icon, esc, t, fixed:true, onRegion:openRegion, onCity:openCiudad });
    $('#mciu').onchange=e=>{ const v=e.target.value; e.target.value=''; if(v!=='') openCiudad(+v); };
    S.map.setAlerts(byRegion());
    $('#quietBtn').onclick=()=>{ const q=$('#quiet'); q.hidden=!q.hidden; renderRegions(); };
  }else if(S.map) S.map.relayout();
  renderRegions();
}
function renderRegions(){
  const rl=$('#reglist'); if(!rl) return;
  const R=byRegion();
  const keys=Object.keys(R).sort((a,b)=>D.LEVELS[R[b].level].z-D.LEVELS[R[a].level].z||depName(a).localeCompare(depName(b)));
  rl.innerHTML=keys.length? keys.map(k=>{ const r=R[k], L=D.LEVELS[r.level];
      return `<button class="li" data-k="${esc(k)}"><i class="dot" style="background:${L.c}"></i>`+
        `<span class="tx"><span class="nm">${esc(depName(k))}</span><span class="sb">${esc(r.hazards.join(' · '))}</span></span>`+
        `<span class="lv">${esc(t(L.t))}</span>${icon('chevron','chev')}</button>`; }).join('')
    : `<div class="empty">${t(S.alertsSrc==='none'?'Todavía no hay una fuente de avisos conectada.':'No hay avisos vigentes en este momento.')}</div>`;
  const quiet=D.DEPS.filter(d=>!R[d.key]);
  const qb=$('#quietBtn'), q=$('#quiet');
  qb.hidden=!quiet.length;
  qb.innerHTML=(q.hidden?`${t('Ver las')} ${quiet.length} ${t('regiones sin aviso')}`:t('Ocultar regiones sin aviso'))+icon('chevron');
  q.innerHTML=quiet.map(d=>`<div class="li"><i class="dot" style="background:#4a5563"></i><span class="tx"><span class="nm">${esc(d.n)}</span></span><span class="lv muted">${t('Sin aviso')}</span></div>`).join('');
  $$('.li[data-k]',rl).forEach(b=>b.onclick=()=>openRegion(b.dataset.k));
}
/* ciudad tocada: tiempo ahora, avisos de su departamento y el río más cercano con medición */
const RIO_DE={'Asunción':/^Asunción$/,'Villa Hayes':/^Asunción$/,'Ciudad del Este':/^Ciudad del Este$/,'Encarnación':/^Encarnación$/,'Concepción':/^Concepción$/,
  'Pilar':/^Pilar$/,'Salto del Guairá':/^Salto del Guairá$/,'Fuerte Olimpo':/^Fuerte Olimpo$/,'San Pedro':/^Puerto Antequera$/,'Bahía Negra':/^Bahía Negra$/,
  'Puerto Casado':/^Vallemi$/,'Ayolas':/^Ayolas$/,'San Juan Bautista':/^Villa Florida/,'Caazapá':/^Yuty/,'Caacupé':/San Bernardino/,'San Bernardino':/San Bernardino/,
  'Alberdi':/^Alberdi$/,'Villeta':/^Villeta$/,'Rosario':/^Rosario$/,'Humaitá':/^Humaitá$/};
function rioDe(ciudad){   // la medición más nueva; si tiene más de 7 días no se muestra
  const re=RIO_DE[ciudad]; if(!re) return {no:true}; if(!S.rios||!S.rios.grupos) return null;
  const ms=f=>{ const m=/^(\d+)-(\d+)-(\d+)$/.exec(f||''); return m?Date.UTC(+m[3],m[2]-1,+m[1]):0; };
  const l=S.rios.grupos.flatMap(g=>g.estaciones.map(e=>Object.assign({rio:g.rio,ms:ms(e.fecha)},e))).filter(e=>re.test(e.nombre)).sort((a,b)=>b.ms-a.ms);
  return l[0]&&Date.now()-l[0].ms<7*864e5?l[0]:{viejo:true};
}
const tiempoC={};
async function tiempoDe(i){
  const c=SOSMap.CIUDADES[i], g=tiempoC[i]; if(g&&Date.now()-g.ms<15*60e3) return g;
  const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c[2]}&longitude=${c[1]}&current=temperature_2m,apparent_temperature,precipitation,wind_gusts_10m&hourly=precipitation,precipitation_probability,wind_gusts_10m&forecast_hours=24&timezone=America%2FAsuncion`);
  if(!r.ok) throw 0; const j=await r.json(), h=j.hourly, sum=h.precipitation.reduce((a,b)=>a+(b||0),0);
  return tiempoC[i]={ms:Date.now(),hora:j.current.time.slice(11,16),temp:Math.round(j.current.temperature_2m),sens:Math.round(j.current.apparent_temperature),
    lluvia:Math.round(sum),prob:Math.max(...h.precipitation_probability.map(x=>x||0)),raf:Math.round(Math.max(...h.wind_gusts_10m.map(x=>x||0)))};
}
function openCiudad(i){
  const [n,lo,la]=SOSMap.CIUDADES[i], k=SOSMap.CIUDADES[i][3]||S.map.depAt(lo,la), r=byRegion()[k], e=rioDe(n);
  const nd=x=>`<p class="small">${x}</p>`;
  const close=openSheet(`<div class="ciu"><div class="eyebrow">${esc(depName(k))}</div><h2>${esc(n)}</h2>`+
    `<h3>${t('El tiempo')}</h3><div id="ctp">${nd(t('Cargando…'))}</div>`+
    `<h3>${t('Avisos')}</h3>`+(r?`<div class="card list">${r.items.map(alertRow).join('')}</div>`:nd(t(!S.alertsSrc||S.alertsSrc==='none'?'No pudimos cargar los avisos.':'Sin avisos vigentes para este departamento.')))+
    `<h3>${t('Nivel del río')}</h3>`+(!e?nd(t('No pudimos cargar el nivel de los ríos.')):e.no?nd(t('No hay una estación de medición cerca de esta ciudad.')):e.viejo?nd(t('La estación cercana no tiene una medición reciente.')):
      `<div class="card list rio"><div class="est"><div class="en">${esc(e.rio)}<small>${t('Estación')} ${esc(e.nombre)} · ${esc(e.fecha)}</small></div><div class="ev"><b>${esc(e.nivel)}</b>`+
      `<span class="var ${esc(e.dir||'igual')}">${icon(e.dir||'igual')}${esc(e.var||'')}</span></div></div></div>`)+
    `<p class="fuente">${t('Avisos y ríos: Dirección de Meteorología e Hidrología. Tiempo: pronóstico de Open-Meteo.')}</p>`+
    `<button class="btn ghost" id="cAhora">${t('Qué hago ahora?')}</button><button class="btn" id="cPedir" style="margin-top:10px">${t('Pedir ayuda en esta zona')}</button></div>`);
  $('#cAhora').onclick=()=>{ close(); go('ahora'); }; $('#cPedir').onclick=()=>{ close(); gate('pedido',{dep:k}); };
  const box=$('#ctp');
  tiempoDe(i).then(w=>{ box.innerHTML=`<div class="ctd"><div><b>${w.temp}°</b><small>${t('Ahora')} · ${t('Sensación')} ${w.sens}°</small></div><div><b>${w.lluvia} mm</b><small>${t('Lluvia en 24 horas')} · ${w.prob} %</small></div>`+
    `<div><b>${w.raf} km/h</b><small>${t('Ráfagas en 24 horas')}</small></div></div>`; })
   .catch(()=>{ box.innerHTML=nd(t(navigator.onLine?'No pudimos cargar el tiempo ahora.':'Necesitás conexión para ver el tiempo.')); });
}
function openRegion(k){
  const r=byRegion()[k]; if(!r) return;
  const sh=$('#sheet'), L=D.LEVELS[r.level];
  sh.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-label="${t('Avisos en')} ${esc(depName(k))}">`+
    `<div class="grab"></div><button class="x" aria-label="${t('Cerrar')}">${icon('x')}</button>`+
    `<div class="eyebrow">${t('Nivel')} ${esc(t(L.t).toLowerCase())} · ${r.count} ${t(r.count===1?'aviso':'avisos')}</div>`+
    `<h2 style="margin:2px 0 8px">${esc(depName(k))}</h2>`+
    sortAlerts(r.items).map(alertRow).join('')+
    `<button class="btn" id="askHere" style="margin-top:8px">${t('Pedir ayuda en esta zona')}</button></div>`;
  sh.hidden=false; document.body.style.overflow='hidden';
  const close=()=>{ sh.hidden=true; sh.innerHTML=''; document.body.style.overflow=''; const bg=$('#burger'); if(bg) bg.setAttribute('aria-expanded','false'); };
  $('.x',sh).onclick=()=>bajar(sh,close); sh.onclick=e=>{ if(e.target===sh) bajar(sh,close); };
  $('#askHere',sh).onclick=()=>{ close(); gate('pedido',{dep:k}); };
}

/* ============================================================
   ALERTAS
   ============================================================ */
function alertRow(a){
  const h=hz(a), L=D.LEVELS[a.level];
  return `<div class="al"><span class="hz" style="background:${L.c}22;color:${L.c}">${icon(h.ic)}</span>`+
    `<div class="bd"><div class="tt"><b>${esc(h.t)}</b><span class="pill" style="background:${L.c}26;color:${L.c}">${esc(t(L.t))}</span></div>`+
    `<div class="rg">${esc(a.region)}</div>`+(a.texto?`<div class="tx">${esc(a.texto)}</div>`:'')+
    (a.desde?`<div class="ag">${esc(ago(a.desde))}</div>`:'')+`</div></div>`;
}
function climaIcon(n){
  const k={tormenta:'tormenta',lluvia:'rain',nublado:'nublado',parcial:'parcial',sol:'sol',niebla:'niebla',viento:'wind'}[n]||'nublado';
  return icon(k);
}
function stat(ic,lb,val){
  return `<div class="cst"><span class="ci">${icon(ic)}</span><div><small>${esc(t(lb))}</small><b>${esc(val)}</b></div></div>`;
}
function fuente(f,url){
  return `<p class="fuente">${esc(t(f))} · <a href="${esc(url)}" target="_blank" rel="noopener">${t('Ver en la DMH')}</a></p>`;
}
/* --- el tiempo: una ciudad por vez, elegida en un selector --- */
function climaCard(){
  const c=S.clima; if(!c||!c.ciudades||!c.ciudades.length) return `<div class="empty">${t('Cargando…')}</div>`;
  const i=Math.min(S.ciudad,c.ciudades.length-1), d=c.ciudades[i];
  const vi=d.viento||{};
  const vt=vi.vel?[vi.vel,vi.unidad].filter(Boolean).join(' ')+(vi.dir?' '+vi.dir:''):'';
  const hoy=(d.dias&&d.dias[0])||null;
  let h=`<label class="fl pick"><span>${t('Ciudad')}</span>`+
    `<select class="field" id="ciudad">`+c.ciudades.map((x,n)=>
      `<option value="${n}"${n===i?' selected':''}>${esc(x.ciudad)}</option>`).join('')+`</select></label>`;
  h=`<div class="pc2 vclima"><div>`+h+`<div class="card clima">`+
     `<div class="chd"><div><div class="cci">${esc(d.ciudad)}</div>`+
     (d.temp
       ? `<div class="ctp">${esc(d.temp)}<span>°</span></div><div class="ces">${esc(d.estado||'')}</div>`
       : (hoy?`<div class="ctp">${esc(hoy.max||'')}<span class="mn">${esc(hoy.min||'')}</span></div>`+
              `<div class="ces">${t('Máxima y mínima de hoy')}</div>`:''))+
     `</div><span class="cbg">${climaIcon((d.periodos[0]||hoy||{}).icono||'nublado')}</span></div>`;
  const st=(d.presion?stat('baro','Presión',d.presion):'')+
           (d.sensacion?stat('termo','Sensación',d.sensacion):'')+
           (d.humedad?stat('gota','Humedad',d.humedad):'')+
           (vt.trim()?stat('wind','Viento',vt):'');
  if(st) h+=`<div class="cstats">${st}</div>`;
  else if(hoy&&hoy.texto) h+=`<p class="choy">${esc(hoy.texto)}</p>`;
  h+=`</div></div><div>`;
  if(d.periodos&&d.periodos.length)
    h+=`<div class="card list per">`+d.periodos.map(p=>
      `<div class="al"><span class="hz cli">${climaIcon(p.icono)}</span><div class="bd">`+
      `<div class="tt"><b>${esc(p.nombre)}</b><span class="pill cold">${esc(p.rango||'')}</span></div>`+
      `<div class="tx">${esc(p.texto||'')}</div></div></div>`).join('')+`</div>`;
  h+=`</div></div>`;
  if(d.dias&&d.dias.length){
    h+=`<h2 class="sub">${t('Próximos días')}</h2><div class="dias">`+d.dias.map(x=>
      `<div class="dia"><span class="dn">${esc(x.nombre)}${x.fecha?' '+esc(x.fecha):''}</span>`+
      `<span class="di">${climaIcon(x.icono)}</span>`+
      `<span class="dt"><b>${esc(x.max||'')}</b> ${esc(x.min||'')}</span>`+
      (x.texto?`<span class="dx">${esc(x.texto)}</span>`:'')+`</div>`).join('')+`</div>`;
  }
  h+=`<p class="fuente">${esc(t(c.fuente||'Dirección de Meteorología e Hidrología'))}`+
     (c.actualizado?` · ${t('Actualizado al')} ${esc(c.actualizado)}`:'')+
     ` · <a href="${esc(c.url||'https://www.meteorologia.gov.py/')}" target="_blank" rel="noopener">${t('Ver en la DMH')}</a></p>`;
  return h;
}
/* --- ríos: primero el tipo de estación, después el río --- */
function riosCard(){
  const r=S.rios; if(!r||!r.grupos||!r.grupos.length) return `<div class="empty">${t('Cargando…')}</div>`;
  const TIPO=[['automatica','Automática'],['convencional','Convencional']];
  const tipos=TIPO.filter(([k])=>r.grupos.some(g=>g.tipo===k));
  let tipo=S.rioTipo||(tipos[0]&&tipos[0][0]);
  const grupos=r.grupos.filter(g=>g.tipo===tipo);
  let h='';
  if(tipos.length>1)
    h+=`<div class="seg pills">`+tipos.map(([k,n])=>
      `<button type="button" data-rtipo="${k}"${k===tipo?' class="on"':''}>${t(n)}</button>`).join('')+`</div>`;
  h+=`<div class="vrios">`+grupos.map((g,n)=>{
    const id=g.tipo+'-'+n, ab=S.rioAbierto===id;
    return `<div class="card list rio">`+
      `<button type="button" class="rioh" data-rio="${esc(id)}" aria-expanded="${ab?'true':'false'}">`+
        `<span class="tx"><b>${esc(g.rio)}</b><span>${g.estaciones.length} ${t(g.estaciones.length===1?'estación':'estaciones')}</span></span>`+
        icon('chevron','chev'+(ab?' up':''))+`</button>`+
      (ab?`<div class="riob">`+g.estaciones.map(e=>
        `<div class="est"><div class="en">${esc(e.nombre)}<small>${esc(e.fecha||'')}</small></div>`+
        `<div class="ev"><b>${esc(e.nivel)}</b>`+
        `<span class="var ${esc(e.dir||'igual')}">${icon(e.dir||'igual')}${esc(e.var||'')}</span></div></div>`+
        (e.max&&e.max.nivel?`<div class="ehist">${t('Máximo histórico')} ${esc(e.max.nivel)} (${esc(e.max.fecha)})</div>`:'')
      ).join('')+`</div>`:'')+
    `</div>`;
  }).join('')+`</div>`;
  h+=fuente(r.fuente||'Dirección de Meteorología e Hidrología',r.url||'https://www.meteorologia.gov.py/nivel-rio/indexautomatica.php');
  return h;
}
/* --- avisos vigentes + el botón de alertas --- */
function avisosCard(){
  const on='Notification' in window&&Notification.permission==='granted'&&store.get('alertsOn',false);
  return `<div class="pc2 vavisos"><div>`+(S.alerts.length?`<div class="card list">`+S.alerts.map(alertRow).join('')+`</div>`
      :`<div class="state ok">${icon('check-circle')}<span>${t('No hay avisos vigentes en este momento.')}</span></div>`)+
    `</div><div><div class="card" style="margin-top:14px">`+
      `<h2 style="font-size:21px;margin-bottom:8px">${t('Alertas del tiempo')}</h2>`+
      `<p class="small" style="margin-bottom:16px">${t('Te avisamos cuando la Dirección de Meteorología emita un aviso de lluvia fuerte, tormenta, viento o inundación en cualquier región del Paraguay.')}</p>`+
      (on?`<div class="state ok">${icon('check-circle')}<span>${t('Alertas activadas')}</span></div>`:`<button class="btn" id="subBtn">${t('Activar alertas')}</button>`)+
      `<p class="small" id="subMsg" style="margin-top:12px"></p>`+
      `<p class="small" style="margin-top:12px">${C.avisos?t('El aviso puede demorar o no llegar. Ante un peligro, no lo esperes: llamá al 911.'):t('Revisamos los avisos cada 5 minutos con la app abierta. Ante un peligro, no esperes el aviso: llamá al 911.')}</p>`+
      (on?`<p class="small" style="margin-top:8px">${pushOn('clima')?t('Te llegan aunque la app esté cerrada.'):t(store.get('alertsBg',false)?'Con la app cerrada, el teléfono decide cuándo revisar y el aviso puede tardar horas.':'Los avisos llegan mientras la app está abierta.')}</p>`:'')+
    `</div></div></div>`;
}
const CLIMA_VIEWS=[['tiempo','El tiempo'],['avisos','Avisos'],['rios','Nivel de los ríos']];
function renderAlertas(){
  const el=$('#t-alertas');
  const v=S.climaView||(S.climaView='tiempo');
  el.innerHTML=
    `<div class="head"><h1>${t('Clima')}</h1></div>`+
    `<div class="seg tabs3">`+CLIMA_VIEWS.map(([k,n])=>
      `<button type="button" data-cv="${k}"${k===v?' class="on"':''}>${t(n)}</button>`).join('')+`</div>`+
    (v==='tiempo'?climaCard():v==='avisos'?avisosCard():riosCard())+
    footer();
  bindFooter(el);
  $$('[data-cv]',el).forEach(b=>b.onclick=()=>{ S.climaView=b.dataset.cv; renderAlertas(); window.scrollTo(0,0); });
  const ci=$('#ciudad',el); if(ci) ci.onchange=()=>{ S.ciudad=+ci.value; renderAlertas(); };
  $$('[data-rtipo]',el).forEach(b=>b.onclick=()=>{ S.rioTipo=b.dataset.rtipo; S.rioAbierto=''; renderAlertas(); });
  $$('[data-rio]',el).forEach(b=>b.onclick=()=>{ S.rioAbierto=S.rioAbierto===b.dataset.rio?'':b.dataset.rio; renderAlertas(); });
  const msg=$('#subMsg',el); if(!msg) return;
  if(isIOS()&&!standalone()){
    msg.innerHTML=`${t('En iPhone, las alertas funcionan con la app instalada.')} <button class="tl" id="ioshow">${t('Instalar la app')}</button>`;
    $('#ioshow').onclick=installApp;
  }
  const sb=$('#subBtn',el); if(sb) sb.onclick=async()=>{
    if(!('Notification' in window)){ msg.textContent=t('Este navegador no permite notificaciones. Probá desde Chrome o instalando la app.'); return; }
    const p=await Notification.requestPermission();
    if(p!=='granted'){ msg.textContent=t('No diste permiso. Podés activarlo en los ajustes del navegador.'); return; }
    await activarClima();
    renderAlertas();
  };
}
/* las alertas del tiempo se activan solas apenas hay permiso: no hace falta pasar por Clima > Avisos */
async function activarClima(){
  if(!store.get('alertsOn',false)){ store.set('alertsOn',true); store.set('seen',S.alerts.map(alertId)); }   // los vigentes no se repiten: sólo los nuevos
  if(!('serviceWorker' in navigator)) return;
  try{ const reg=await navigator.serviceWorker.ready;
    store.set('alertsBg',!!reg.periodicSync&&await reg.periodicSync.register('rescatepy-alerts',{minInterval:15*60e3}).then(()=>true,()=>false));
    if(C.avisos&&API.on()&&pushOk()){ const z=await miZona(); if(!pushOn('clima',z)) await pushSub('clima',z).catch(()=>{}); }
    const z=(store.get('zona',null)||{}).dep; reg.active&&reg.active.postMessage({type:'seen',ids:S.alerts.map(alertId),zona:z?depName(z):''});
  }catch(_){}
}
/* departamento donde está el teléfono, para recibir sólo los avisos de ahí. El punto no se guarda:
   queda el nombre del departamento. Se mira de nuevo cada seis horas; sin dato, llegan los de todo el país. */
async function miZona(){
  const z=store.get('zona',null); if(z&&Date.now()-z.ts<216e5) return z.dep;
  if(PU.loc!=='ok') return z?z.dep:null;
  const dep=await new Promise(r=>navigator.geolocation.getCurrentPosition(p=>r(depAt(p.coords.longitude,p.coords.latitude)||null),()=>r(undefined),{enableHighAccuracy:false,timeout:15000,maximumAge:36e5}));
  if(dep===undefined) return z?z.dep:null;
  store.set('zona',{dep,ts:Date.now()}); return dep;
}
const alertId=a=>a.id||(a.key+a.hazard+a.desde);
function b64u(s){ const p='='.repeat((4-s.length%4)%4), b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));
  return Uint8Array.from(b,c=>c.charCodeAt(0)); }
async function notifyNew(){
  if(!store.get('alertsOn',false)||S.alertsSrc!=='live') return;
  if(!('Notification' in window)||Notification.permission!=='granted'||!('serviceWorker' in navigator)) return;
  const seen=store.get('seen',[]), nuevas=S.alerts.filter(a=>!seen.includes(alertId(a)));
  if(!nuevas.length) return;
  store.set('seen',seen.concat(nuevas.map(alertId)).slice(-300));
  const z=(store.get('zona',null)||{}).dep, fresh=z?nuevas.filter(a=>a.region===depName(z)):nuevas; if(!fresh.length) return;   // sólo mi departamento
  try{ const reg=await navigator.serviceWorker.ready, a=fresh[0];
    reg.active&&reg.active.postMessage({type:'seen',ids:nuevas.map(alertId)});
    const regs=[...new Set(fresh.map(x=>x.region))];
    reg.showNotification(`${hz(a).t} · ${regs.length>2?regs.length+' departamentos':regs.join(' y ')}`,
      {body:a.texto,tag:'dmh-'+(a.desde||''),icon:'icons/icon-192.png',badge:'icons/icon-192.png'}); }catch(_){}
}

/* ============================================================
   AYUDA — estilo typebot: una pregunta por pantalla
   ============================================================ */
const blankF=()=>{ const p=store.get('me',{});
  return { dep:'',ciu:'',ref:'',coords:null,gps:'',nombre:p.nombre||'',ci:p.ci||'',tel:p.telIn||'',cc:p.cc!=null?p.cc:'595',
    nac:p.nac||'',pais:p.pais||'',doctipo:p.doctipo||'',visible:'',ppl:1,vuln:[],donde:'',
    dir:p.dir||'',sits:[],agua:'',desde:'',detalle:'',nvuln:1,manual:false,dnombre:'',dedad:'',dvisto:'',needs:[],recursos:[],
    tipoP:'',oficio:'',conRuc:'',ruc:'',razon:'',fantasia:'',orgTipo:'',rubro:'',repNombre:'',repCi:'',repCargo:'',telCorp:'',ccCorp:'595',ayudas:[],dispo:'',desc:'',dinero:'',
    ofQue:'',ofCant:'',ofEntrega:'',ofZona:'',moneda:'',monto:'',frec:'',metodo:'',recibo:'',publico:'',aliado:'',aliNombre:'' }; };
const has=(F,...k)=>k.some(x=>F.sits.includes(x));
function depOpts(){
  const dec=D.DECREE.map(k=>[k,DEP[k].n,t('Bajo decreto de emergencia')]);
  const rest=D.DEPS.filter(d=>!D.DECREE.includes(d.key)).sort((a,b)=>a.n.localeCompare(b.n)).map(d=>[d.key,d.n]);
  return dec.concat(rest);
}
function primarySit(F){
  let best=null; for(const s of D.SITS) if(F.sits.includes(s.k)&&(!best||s.p<best.p)) best=s; return best;
}
function priority(F){
  let prio=Math.min(...D.SITS.filter(s=>F.sits.includes(s.k)).map(s=>s.p));
  if(F.vuln.some(x=>x!=='no_aplica')&&prio>2) prio=2;
  if(['cintura','pecho'].includes(F.agua)) prio=Math.min(prio,1);
  if(F.donde==='techo') prio=1;
  return prio;
}
const nameOk=v=>/^\S{2,}(\s+\S+)+$/.test(String(v||'').trim())?'':'Escribí tu nombre y apellido.';
const telOk=(v,F)=>{ const n=digits(v).length, cc=F?F.cc:'595';
  const x=normTel(v,cc).tel, bien=/^[1-9]\d{7,14}$/.test(x)&&(!x.startsWith('595')||/^595\d{8,9}$/.test(x));
  if(cc==='595') return n>=9&&bien&&x.startsWith('595')?'':'Poné un número válido, por ejemplo 0981 123 456.';
  if(cc==='') return n>=8&&bien?'':'Escribí el número completo con el código del país.';
  return n>=8&&bien?'':'Poné un número válido.'; };
const country=k=>D.COUNTRIES.find(c=>c.k===k)||D.COUNTRIES[0];
const cname=c=>t(c.n);   // los países se traducen; departamentos y ciudades no (nombres propios)
function docOpts(F){ return country(F.pais).docs.concat(D.FOREIGN_DOCS).map(o=>[o[0],t(o[1])]); }
const NUMERIC_DOCS=['ci','cpf','dni','ci_py','dni_pe','cc_co','ci_ve','ci_bo','ci_uy'];
function cpfOk(v){ const d=digits(v); if(d.length!==11||/^(\d)\1+$/.test(d)) return false;
  const dv=n=>{ let t=0; for(let i=0;i<n;i++) t+=+d[i]*(n+1-i); const r=(t*10)%11; return r===10?0:r; };
  return dv(9)===+d[9]&&dv(10)===+d[10]; }
function docCheck(v,F){ const t=F.doctipo||'ci', d=digits(v), a=String(v||'').replace(/[^0-9a-z]/gi,'');
  if(t==='ci') return d.length>=5&&d.length<=8?'':'Poné tu número de cédula, sólo números.';
  if(t==='ci_py') return d.length>=5&&d.length<=8?'':'Poné el número de tu cédula paraguaya.';
  if(t==='cpf') return cpfOk(d)?'':'El CPF no es válido. Son 11 números.';
  if(t==='dni') return d.length>=7&&d.length<=8?'':'El DNI tiene 7 u 8 números.';
  return a.length>=5&&a.length<=20?'':'Escribí el número del documento.'; }
const docName=F=>t(D.DOC_NAMES[F.doctipo||'ci']||'Documento');
const docQ=F=>F.doctipo==='ci'||!F.doctipo?t('Cuál es tu cédula?'):`${t('Número de')} ${docName(F)}`;
const ID_STEPS=[
  {k:'nac',t:'single',q:'Cuál es tu nacionalidad?',opts:()=>[['PY','Paraguaya'],['EX','Extranjera']],
    on:(F,v)=>{ if(v==='PY'){ F.pais='PY'; F.doctipo='ci'; F.cc='595'; } else if(F.pais==='PY'){ F.pais=''; F.doctipo=''; } }},
  {k:'pais',t:'single',q:'De qué país?',opts:()=>D.COUNTRIES.filter(c=>c.k!=='PY').map(c=>[c.k,cname(c)]),when:F=>F.nac==='EX',
    on:(F,v)=>{ F.doctipo=''; F.ci=''; F.cc=country(v).cc; }},
  {k:'doctipo',t:'single',q:'Qué documento vas a usar?',opts:docOpts,when:F=>F.nac==='EX',on:(F)=>{ F.ci=''; }},
  {k:'ci',t:'doc',q:docQ,p:'Sólo lo recibe el organismo, para verificar damnificados. Nunca pedimos datos bancarios.',check:docCheck},
];

/* de dónde sale el lugar del pedido: del GPS si es preciso (o la persona marcó el punto), o de la dirección escrita */
const gpsPobre=c=>c&&!c.ajustada&&c.acc>(C.gpsMargen||200);
const lugarDe=F=>F.coords&&!F.manual&&!gpsPobre(F.coords)&&depAt(F.coords.lon,F.coords.lat)?'gps':'manual';
const largo=(n,m)=>v=>String(v||'').trim().length>=n?'':m;
const dirOk=v=>String(v||'').trim().length>=5?'':'Escribí tu dirección.';
const SINO=[['si','Sí'],['no','No']], tieneRuc=F=>F.tipoP==='con_ruc'||F.conRuc==='si';
/* RUC: número, guion y dígito verificador (módulo 11, pesos desde 2 de derecha a izquierda). Las reglas hacen la misma cuenta. */
const rucDe=v=>{ const m=String(v||'').replace(/[.\s]/g,'').match(/^([1-9]\d{2,7})-(\d)$/); if(!m) return null;
  const r=[...m[1]].reverse().reduce((a,d,i)=>a+d*(i+2),0)%11; return (r>1?11-r:0)===+m[2]?m[1]+'-'+m[2]:null; };
const rucOk=v=>rucDe(v)?'':'El RUC no es válido. Revisá el número y el dígito que va después del guion.';
const soloSi=(c,l)=>l.map(x=>Object.assign({},x,{when:F=>c(F)&&(!x.when||x.when(F))}));
const FLOWS={
  pedido:[
    {k:'gps',t:'gps',q:'Dónde estás?',p:'Necesitamos tu ubicación para encontrarte. Sólo la ven el equipo y la persona que te asignen.'},
    {k:'dep',t:'single',q:'En qué departamento?',opts:depOpts,when:F=>!F.depGps},
    {k:'ciu',t:'single',q:F=>F.dep==='asuncion'?'En qué barrio?':'En qué ciudad?',opts:F=>(D.CITIES[F.dep]||[]).map(c=>[c,c])},
    {k:'dir',t:'text',q:'Cuál es la dirección?',p:'Calle, número y barrio o compañía. Si no hay calle, escribí el camino o el lugar.',ac:'street-address',max:300,check:largo(8,'Escribí la dirección completa.')},
    {k:'ref',t:'text',q:'Qué referencia ayuda a llegar?',p:'Por ejemplo: frente a la capilla, casa de rejas verdes.',max:300,check:(v,F)=>lugarDe(F)==='gps'?largo(5,'Escribí una referencia para llegar.')(v):largo(15,'Sin GPS necesitamos más detalle: qué hay cerca, color de la casa, cómo se llega.')(v)},
    {k:'nombre',t:'text',q:'Cómo te llamás?',p:'Nombre y apellido.',ac:'name',check:nameOk},
    ...ID_STEPS,
    {k:'tel',t:'tel',q:'Cuál es tu WhatsApp?',p:'Es el número al que te van a llamar o escribir.',check:telOk},
    {k:'ppl',t:'stepper',q:'Cuántas personas son?',p:'Contando con vos.',max:()=>50},
    {k:'vuln',t:'multi',q:'Quiénes están con vos?',p:'Marcá todas las que correspondan.',opts:()=>D.VULN},
    {k:'nvuln',t:'stepper',q:'Cuántas necesitan cuidado especial?',p:'Bebés, niños, mayores, embarazadas, enfermas o con movilidad reducida.',max:F=>F.ppl,when:F=>F.vuln.some(x=>!['no_aplica','animales'].includes(x))},
    {k:'donde',t:'single',q:'Dónde están ahora?',opts:()=>D.DONDE},
    {k:'sits',t:'grid',q:'Qué está pasando?',p:'Podés marcar más de una.'},
    {k:'detalle',t:'text',q:'Contanos qué pasa',p:'Con tus palabras: qué pasó, cómo están y qué es lo más urgente. No pongas tu nombre ni tu número acá.',max:500,check:largo(10,'Contanos un poco más, en una frase.')},
    {k:'agua',t:'single',q:'Hasta dónde llegó el agua?',opts:()=>D.AGUA},
    {k:'desde',t:'single',q:'Desde cuándo?',opts:()=>D.DESDE},
    {k:'dnombre',t:'text',q:'Cómo se llama la persona que falta?',when:F=>has(F,'desaparecido'),check:v=>v.trim().length>=2?'':'Escribí el nombre.'},
    {k:'dedad',t:'single',q:'Qué edad tiene, más o menos?',opts:()=>D.EDAD,when:F=>has(F,'desaparecido')},
    {k:'dvisto',t:'single',q:'Cuándo la vieron por última vez?',opts:()=>D.VISTO,when:F=>has(F,'desaparecido')},
    {k:'needs',t:'multi',q:'Qué necesitás ahora?',p:'Marcá todo lo que haga falta.',opts:()=>D.NEEDS},
    {k:'visible',t:'single',q:'Querés que voluntarios te contacten?',p:'Sólo la persona aprobada que el equipo te asigne. Puede ver tu nombre, WhatsApp, dirección y ubicación. Nunca tu documento.',
      opts:()=>[['si','Sí, que me contacten'],['no','No, sólo los organismos']]},
    {k:'review',t:'review',q:'Revisá tu pedido'}
  ],
  ayudar:[
    {k:'tipoP',t:'single',q:'Cómo vas a ayudar?',p:'Te registrás una sola vez. El equipo revisa tus datos antes de mostrarte contactos.',google:true,opts:()=>[['fisica','Persona física'],['con_ruc','Empresa u organización con RUC']]},
    ...soloSi(F=>F.tipoP==='fisica',[
      {k:'nombre',t:'text',q:'Cuál es tu nombre completo?',p:'Como figura en tu documento.',ac:'name',check:nameOk},
      ...ID_STEPS,
      {k:'oficio',t:'text',q:'Cuál es tu profesión o qué sabés hacer?',p:'Por ejemplo: enfermera, electricista, chofer.',optional:true},
      {k:'conRuc',t:'single',q:'Tenés RUC?',opts:()=>SINO}]),
    {k:'ruc',t:'text',q:F=>F.tipoP==='fisica'?'Cuál es tu RUC?':'Cuál es el RUC de la organización?',p:'Con guion y dígito verificador, por ejemplo 80012345-0.',num:true,check:rucOk,when:tieneRuc},
    ...soloSi(F=>F.tipoP==='con_ruc',[
      {k:'razon',t:'text',q:'Cuál es la razón social?',p:'Como figura en el RUC.',ac:'organization',check:v=>v.trim().length>=3?'':'Escribí la razón social.'},
      {k:'fantasia',t:'text',q:'Tiene un nombre de fantasía?',p:'El nombre con el que la conocen.',optional:true},
      {k:'orgTipo',t:'single',q:'Qué tipo de organización es?',opts:()=>D.ORGS},
      {k:'rubro',t:'text',q:'A qué se dedica?',p:'Rubro o actividad. Por ejemplo: farmacia, supermercado, transporte.',check:v=>v.trim().length>=3?'':'Escribí el rubro o la actividad.'},
      {k:'repNombre',t:'text',q:'Quién la representa?',p:'Nombre y apellido de la persona responsable.',ac:'name',check:nameOk},
      {k:'repCi',t:'text',q:'Cuál es la cédula de esa persona?',p:'La ve sólo el administrador.',num:true,check:v=>{ const n=digits(v).length; return n>=5&&n<=8?'':'Poné el número de cédula, sólo números.'; }},
      {k:'repCargo',t:'text',q:'Qué cargo tiene?',p:'Por ejemplo: dueña, gerente, presidente.',check:v=>v.trim().length>=2?'':'Escribí el cargo.'},
      {k:'telCorp',t:'tel',cc:'ccCorp',q:'Cuál es el teléfono de la organización?',check:telOk},
      {k:'dir',t:'text',q:'Cuál es la dirección de la organización?',p:'Calle, barrio y ciudad. La ve sólo el equipo.',ac:'street-address',check:dirOk}]),
    {k:'tel',t:'tel',q:'A qué WhatsApp te escribimos?',p:'El equipo te contacta por ahí.',check:telOk},
    {k:'dep',t:'single',q:'En qué departamento podés ayudar?',opts:depOpts},
    {k:'ciu',t:'single',q:F=>F.dep==='asuncion'?'En qué barrio?':'En qué ciudad?',opts:F=>(D.CITIES[F.dep]||[]).map(c=>[c,c])},
    {k:'ayudas',t:'multi',q:'Qué tipo de ayuda ofrecés?',p:'Marcá todas las que correspondan.',opts:()=>D.AYUDAS},
    {k:'dispo',t:'single',q:'Cuándo podés ayudar?',opts:()=>D.DISPO},
    {k:'recursos',t:'multi',q:'Con qué contás?',p:'Marcá sólo lo que tenés de verdad.',opts:()=>D.RECURSOS,optional:true,none:'Sólo mi tiempo'},
    {k:'desc',t:'text',q:'Querés contarnos algo más?',max:500,optional:true},
    {k:'dinero',t:'single',q:'Vas a ayudar con dinero?',p:'La app no recibe pagos ni pide datos bancarios. Sólo anotamos tu intención.',opts:()=>SINO},
    ...soloSi(F=>F.dinero==='no',[
      {k:'ofQue',t:'text',q:'Qué bienes o servicios ofrecés?',p:'Por ejemplo: agua, colchones, traslados.',max:300,check:v=>v.trim().length>=2?'':'Escribí qué ofrecés.'},
      {k:'ofCant',t:'text',q:'Qué cantidad, más o menos?',max:120,optional:true},
      {k:'ofEntrega',t:'single',q:'Cómo se entrega?',opts:()=>D.ENTREGA},
      {k:'ofZona',t:'text',q:'Hasta dónde podés llegar?',p:'Barrios, ciudades o departamentos.',max:200,optional:true}]),
    ...soloSi(F=>F.dinero==='si',[
      {k:'moneda',t:'single',q:'En qué moneda?',opts:()=>D.MONEDAS,on:F=>{ F.monto=''; }},
      {k:'monto',t:'single',q:'Cuánto, más o menos?',p:'No es un compromiso de pago.',opts:F=>D.MONTOS[F.moneda]},
      {k:'frec',t:'single',q:'Con qué frecuencia?',opts:()=>D.FRECUENCIA},
      {k:'metodo',t:'single',q:'De qué forma?',p:'No transfieras a cuentas personales. Esperá a que el equipo te confirme el canal oficial.',opts:()=>D.METODO},
      {k:'recibo',t:'single',q:'Querés un recibo?',p:'Sale con el nombre y el RUC que ya pusiste.',opts:()=>SINO,when:tieneRuc},
      {k:'publico',t:'single',q:'Querés figurar como donante?',opts:()=>[['si','Sí, con mi nombre'],['no','No, prefiero el anonimato']]}]),
    ...soloSi(F=>!(F.dinero==='si'&&F.publico==='no'),[
      {k:'aliado',t:'single',q:'Querés aparecer públicamente como aliado?',p:'Tu nombre se publica sólo cuando el equipo confirma que la ayuda se entregó. Ser aliado no da prioridad ni acceso a datos de nadie.',opts:()=>SINO},
      {k:'aliNombre',t:'text',q:'Con qué nombre querés aparecer?',max:80,when:F=>F.aliado==='si',check:v=>v.trim().length<2?'Escribí el nombre.':/\d{5,}/.test(v.replace(/[\s.-]/g,''))?'Escribí sólo el nombre, sin teléfono ni RUC.':''}]),
    {k:'review',t:'review',q:'Revisá tu registro'}
  ]
};
FLOWS.registro=[
  {k:'nombre',t:'text',q:'Cómo te llamás?',p:'Nombre y apellido.',ac:'name',check:nameOk},
  ...ID_STEPS,
  {k:'tel',t:'tel',q:'Cuál es tu WhatsApp?',p:'Lo usamos para que el organismo o la persona puedan responderte.',check:telOk},
  {k:'dir',t:'text',q:'Cuál es tu dirección?',p:'Calle, barrio y ciudad. La ve sólo el equipo.',ac:'street-address',optional:true,when:()=>S.gateNext!=='pedido'},
  {k:'review',t:'review',q:'Revisá tu registro'}
];
const ID_KEYS=['nombre','nac','pais','doctipo','ci','tel'];
const profileOk=p=>!!(p&&p.nombre&&p.ci&&p.telIn&&p.nac&&(p.nac==='PY'||p.doctipo));
const steps=()=>FLOWS[S.flow].filter(s=>(!s.when||s.when(S.F))&&!(S.F.known&&ID_KEYS.includes(s.k)));
function startFlow(flow,pre){ S.flow=flow; S.F=Object.assign(blankF(),pre||{}); S.F.known=flow!=='ayudar'&&profileOk(store.get('me',null));   // quien ayuda confirma su identidad siempre
  S.qi=0; S.dir=1; if(flow==='reporte') S.segView='flow'; else S.view='flow';
 }
const startPedido=pre=>startFlow('pedido',pre);

/* ---------- pedido sin terminar ----------
   Si el teléfono se apaga o se cierra la página, lo escrito queda en este teléfono hasta 24 horas y se dice que todavía no se envió.
   Se borra al enviar, al volver atrás hasta el inicio, con la salida rápida y al cerrar la sesión. En modo discreto no se guarda.
   Las confirmaciones no se guardan: se marcan de nuevo. La ubicación vale media hora. */
function borrador(){ const b=store.get('borr',null); if(!b) return null;
  if(!b.F||!(Date.now()-b.ts<864e5)||discreto()){ store.set('borr',null); return null; } return b; }
function guardaBorr(){
  if(S.flow!=='pedido'||S.view!=='flow'||!S.F||S.qi<1||discreto()) return;
  const F=Object.assign({},S.F); ['agree','verdad','c1','c2','known'].forEach(k=>delete F[k]); store.set('borr',{F,qi:S.qi,ts:Date.now()});
}
function seguirBorr(){
  const b=borrador(); if(!b) return renderAyuda(); if(pedidoAbierto()){ store.set('borr',null); avisoAbierto(); return; }
  if(API.on()&&navigator.onLine) API.call('entrar_anonimo').catch(()=>{});
  startFlow('pedido',b.F); const F=S.F;
  if(F.coords&&!(Date.now()-Date.parse((F.coords.at||0))<18e5)){ F.coords=null; F.depGps=false; } if(!F.coords&&F.gps) F.gps='';
  const f=faltante(); S.qi=f<0?Math.min(b.qi,steps().length-1):Math.min(f,b.qi); renderAyuda(); window.scrollTo(0,0);
}
const tarjBorr=()=>{ const b=pedidoAbierto()?null:borrador(); return b?`<div class="card borr"><b>${t('Pedido sin terminar')}</b><p class="small">${t('Todavía no enviado. Nadie lo recibió.')}</p><div class="vact"><button class="btn sm" id="bseg" type="button">${t('Seguir')}</button><button class="btn sm ghost" id="bbor" type="button">${t('Borrar')}</button></div></div>`:''; };

/* ---------- salida rápida y modo discreto ----------
   El botón está en las pantallas con datos sensibles. Borra lo que se estaba escribiendo y sale del sitio.
   Un pedido ya confirmado que espera señal NO se borra: la persona lo mandó y tiene que salir. */
const SENSIBLES=['flow','confirm','cuenta','mis','codigo','buscar'], discreto=()=>store.get('discreto',false);
function salidaRapida(){
  calla(); S.F=null; S.contactos={}; S.pf=null; S.flow=''; S.view='home'; store.set('borr',null); try{ sessionStorage.clear(); }catch(_){}
  document.documentElement.style.visibility='hidden'; try{ history.replaceState(null,'','#alertas'); }catch(_){} location.replace(C.salida||'https://www.google.com/');
}
function ponSalida(){
  let b=$('#salida'); const ver=(S.tab==='ayuda'&&SENSIBLES.includes(S.view)&&!(S.view==='flow'&&S.flow==='ayudar'))||S.tab==='seguridad';
  if(!b){ b=document.createElement('button'); b.id='salida'; b.type='button'; b.onclick=salidaRapida; document.body.appendChild(b); }
  b.textContent=t('Salida rápida'); b.hidden=!ver; document.documentElement.classList.toggle('sens',ver);
  document.documentElement.classList.toggle('sens-alto',ver&&S.tab==='ayuda'&&!$('#t-ayuda .back'));   // sin fila de volver, el botón taparía la tarjeta
  document.title=discreto()?t('Clima'):TITULO;
}
const TITULO=document.title;
/* ---------- accesibilidad ----------
   Letra grande: se elige en el menú y queda en este teléfono. Modo liviano: solo, en teléfonos simples o con poca señal. */
const grande=()=>store.get('grande',false);
function ponVista(){ const c=document.documentElement.classList, n=navigator.connection||{};
  c.toggle('grande',!!grande()); c.toggle('contraste',matchMedia('(prefers-contrast:more)').matches);
  c.toggle('liviano',(navigator.deviceMemory||8)<=2||!!n.saveData||/2g/.test(n.effectiveType||'')); }
ponVista();
/* Escuchar: lee en voz alta con la voz que ya trae el teléfono. Lee las preguntas y opciones, nunca lo que la persona escribió.
   Sin una voz en el idioma elegido, el botón no aparece. */
const habla=window.speechSynthesis;
function vozDe(){ if(!habla) return null; const l=I.lang(), k=v=>(v.localService?0:10)+(/PY|AR|BR|US|419/i.test(v.lang)?0:1);
  return habla.getVoices().filter(v=>v.lang.slice(0,2).toLowerCase()===l&&(v.localService||navigator.onLine)).sort((a,b)=>k(a)-k(b))[0]||null; }
const ponVoz=()=>document.documentElement.classList.toggle('voz',!!vozDe());
if(habla){ ponVoz(); if(habla.addEventListener) habla.addEventListener('voiceschanged',ponVoz); else habla.onvoiceschanged=ponVoz; ['online','offline'].forEach(e=>addEventListener(e,ponVoz)); }
let _oye=0;
function calla(){ _oye++; if(habla) habla.cancel(); $$('.oir.on').forEach(b=>{ b.classList.remove('on'); b.lastChild.textContent=t('Escuchar'); }); }
const oir=()=>discreto()?'':`<button class="oir" type="button">${icon('oir')}<span>${t('Escuchar')}</span></button>`;
function lee(b){
  if(b.classList.contains('on')) return calla(); calla();
  const v=vozDe(), z=b.closest('.tab'), ops=$$('.opt',z), n=_oye; if(!v||!z) return;
  const L=[...$$('.say h1,.say p.small,.ahp h2,.ahp h2+p',z),...($('.ahl',z)?[$('.head h1',z),...$$('.ahl .nm',z)]:[]),...(ops.length<=20?ops.map(o=>$('.tx',o)||$('b',o)):[]),...$$('.priv li,.agree span',z)].map(x=>x&&x.textContent.trim()).filter(Boolean);
  if(!L.length) return;
  b.classList.add('on'); b.lastChild.textContent=t('Detener');
  L.forEach((x,i)=>{ const u=new SpeechSynthesisUtterance(x); u.voice=v; u.lang=v.lang; u.rate=.95; if(i===L.length-1) u.onend=()=>{ if(n===_oye) calla(); }; u.onerror=()=>{ if(n===_oye) calla(); }; habla.speak(u); });
}
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.oir'); if(b) lee(b); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden) calla(); }); addEventListener('hashchange',calla); addEventListener('pagehide',calla);
/* al cambiar de pregunta, el lector de pantalla empieza por el título */
const alTitulo=el=>{ const h=$('h1,h2',el); if(h){ h.tabIndex=-1; h.style.outline='none'; h.focus({preventScroll:true}); } };
function renderAyuda(){
  setTimeout(ponSalida); setTimeout(net); const el=$('#t-ayuda');
  if(S.vista!==S.view){ if(S.vista&&S.view!=='flow') entrar(el); S.vista=S.view; }
  el.dataset.v=S.view;
  if(S.view==='flow') return renderStep(el);
  if(S.view==='confirm') return renderConfirm(el);
  if(S.view==='buscar') return renderBuscar(el);
  if(S.view==='ayudar') return renderVoluntario(el);
  if(S.view==='cuenta') return renderCuenta(el);
  if(S.view==='codigo') return renderCodigo(el);
  if(S.view==='mis') return renderMis(el);
  if(S.view==='perfil') return renderPerfil(el);
  if(S.view==='login') return renderLogin(el);
  el.innerHTML=
    `<div class="hero"><h1>${t('Qué necesitás?')}</h1></div>`+
    `<div class="pc2 inicio"><div>`+sessionCard()+tarjBorr()+
    `<div class="duo">`+
      `<button class="big pedir" data-f="pedido"><b>${t('Pedir ayuda')}</b><span>${t('Inundación, casa dañada, sin luz o agua')}</span></button>`+
      `<button class="big ayudar" data-f="ayudar"><b>${t('Ayudar a alguien')}</b><span>${t('Pedidos de ayuda en tu región')}</span></button>`+
    `</div></div><div>`+
    `<a class="card act ahora" href="#ahora"><span class="tx"><b>${t('Qué hago ahora?')}</b><span>${t('Elegí lo que está pasando y seguí un paso por vez')}</span></span>${icon('chevron','chev')}</a>`+
    `<a class="card act ahora" href="#red"><span class="tx"><b>${t('Red de ayuda')}</b><span>${t('Teléfonos, hospitales y organizaciones')}</span></span>${icon('chevron','chev')}</a>`+
    `<div class="card list minor">`+
      `<button class="li" data-v="mis"><span class="tx"><span class="nm">${t('Mis pedidos')}</span></span>${icon('chevron','chev')}</button>`+
      `<button class="li" data-v="codigo"><span class="tx"><span class="nm">${t('Entrar a mi pedido con código')}</span></span>${icon('chevron','chev')}</button>`+
      `<button class="li" data-f="buscar"><span class="tx"><span class="nm">${t('Localizar a un conocido')}</span></span>${icon('chevron','chev')}</button>`+
      `<a class="li" href="#seguridad"><span class="tx"><span class="nm">${t('Reportar un robo, abuso o accidente')}</span></span>${icon('chevron','chev')}</a>`+
      `<a class="li" href="#guia"><span class="tx"><span class="nm">${t('Guía para emergencias')}</span></span>${icon('chevron','chev')}</a>`+
      (standalone()?'':`<button class="li" data-install><span class="tx"><span class="nm">${t('Descargar la app')}</span></span>${icon('chevron','chev')}</button>`)+
    `</div>`+
    `<div class="sos">${t('Peligro de vida ahora?')} <a href="#911">${t('Llamá al')} ${esc(C.emergencyTel)}</a></div></div></div>`+footer();
  bindFooter(el); bindInstall(el);
  if($('#bseg',el)){ $('#bseg',el).onclick=seguirBorr; $('#bbor',el).onclick=()=>{ store.set('borr',null); renderAyuda(); }; }
  $$('button[data-v]',el).forEach(b=>b.onclick=()=>{ S.view=b.dataset.v; renderAyuda(); window.scrollTo(0,0); });
  $$('[data-f]',el).forEach(b=>b.onclick=()=>{ const f=b.dataset.f;
    if(f==='cuenta'){ S.view='cuenta'; renderAyuda(); window.scrollTo(0,0); return; }
    gate(f);
  });
  refrescarMio();
}

/* ---------- ayudar con dinero: sólo muestra la colecta configurada, no pide cuenta ni datos ---------- */
const https=u=>/^https:\/\/[^\s]+$/i.test(u||'');
const colecta=()=>{ const d=C.donacion||{}; return Object.assign({},d,{enlaces:(d.enlaces||[]).filter(x=>https(x.url)),cuentas:(d.cuentas||[]).filter(x=>x.titular&&x.copiar)}); };
const hayColecta=()=>{ const d=colecta(); return !!(d.enlaces.length||d.cuentas.length); };
/* mientras no haya cuentas, los botones se ven pero están bloqueados: al tocarlos dicen "Próximamente" */
const VIAS=['Donar con tarjeta','Transferencia en Paraguay','Pix desde Brasil'];
function renderDonar(el){
  const d=colecta(), pronto=!hayColecta(), cs=d.cuentas;
  const nec=[['gota','Agua potable'],['bag','Alimentos y artículos de higiene'],['casa','Ropa seca, frazadas y colchones']];
  el.innerHTML=`<div class="head"><h1>${t('Ayudar con dinero')}</h1></div>`+
    `<div class="pc2 vdonar"><div>`+(d.foto?`<figure class="cfoto"><img src="${esc(d.foto)}" width="1200" height="675" alt="${t('Personas en un bote en una calle inundada')}"></figure>`:'')+`</div><div>`+
    `<div class="dona"><h2>${esc(t(d.titulo||'Ayudar con dinero'))}</h2>${d.destino?`<p>${esc(t(d.destino))}</p>`:''}</div>`+
    (pronto?VIAS.map((v,i)=>`<button class="btn pronto${i?' ghost':''}" type="button" aria-disabled="true" data-pronto>${t(v)}</button>`).join('')+`<p class="small center" id="pronto" role="status"></p>`:'')+
    d.enlaces.map(x=>`<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(t(x.nombre||'Donar'))}</a><p class="small center" style="margin:6px 0 4px">${t('Se abre')} ${esc(new URL(x.url).hostname)}</p>`).join('')+
    (cs.length?`<div class="card list vias">`+cs.map((c,i)=>`<details><summary><span class="tx"><span class="nm">${esc(t(c.nombre))}</span><span class="sb">${t('Ver los datos de la cuenta')}</span></span>${icon('chevron','chev')}</summary>`+
      `<div class="rv">${(c.datos||[]).map(([k,v])=>row(t(k),v)).join('')}${row(t('A nombre de'),c.titular)}</div>`+
      `<button class="btn ghost" type="button" data-copia="${i}">${t('Copiar')}</button></details>`).join('')+`</div>`:'')+
    `<p class="small center" style="margin:0 0 6px">${t('No hace falta crear una cuenta. Esta app no te pide ni guarda datos de tu tarjeta o de tu banco.')}</p></div></div><div class="pc2 igual"><div>`+
    `<h2 class="sub">${t('Qué hace falta en una inundación')}</h2>`+
    `<div class="card list nec">${nec.map(([k,x])=>`<div class="li">${icon(k)}<span class="tx"><span class="nm">${t(x)}</span></span></div>`).join('')}</div></div><div>`+
    `<h2 class="sub">${t('En qué se usa el dinero')}</h2>`+
    (d.responsable||https(d.rendicion)?`<div class="card rv">${d.responsable?row(t('Administra el dinero'),d.responsable):''}${https(d.rendicion)?`<div><span>${t('Cuentas')}</span><span><a href="${esc(d.rendicion)}" target="_blank" rel="noopener noreferrer">${t('Ver en qué se usó')}</a></span></div>`:''}</div>`
      :`<div class="card"><p class="small">${t('Acá se publica quién administra el dinero, cuánto se juntó y en qué se gastó.')}</p></div>`)+`<div id="cuentas"></div><div class="card list minor" style="margin-top:14px"><a class="li" href="#aliados"><span class="tx"><span class="nm">${t('Aliados')}</span><span class="sb">${t('Quiénes ya entregaron ayuda')}</span></span>${icon('chevron','chev')}</a></div>`+
    `<div class="gpsno" style="margin-top:14px"><b>${t('Cuidado con las estafas')}</b><br>${t('Rescate Paraguay nunca te pide dinero por WhatsApp ni por teléfono. Pedir ayuda es siempre gratis.')}</div></div></div>`+
    (d.foto?`<p class="small center">${t('La foto es ilustrativa.')}</p>`:'')+footer();
  bindFooter(el);
  // resumen publicado por el administrador: sólo totales por mes y categoría, un documento
  if(API.on()&&navigator.onLine) API.call('resumen_dinero').then(d=>{ const box=$('#cuentas',el); if(!box||!d||!(d.rows||[]).length) return; const n=(x,m)=>`${Number(x||0).toLocaleString('es-PY')} ${m==='USD'?'USD':'Gs.'}`;
    box.innerHTML=`<h2 class="sub">${t('Dinero recibido y entregado')}</h2><div class="card rv">${d.rows.map(x=>row(`${x.month} · ${lbl(D.RUBROS,x.category)}`,`${t('Recibido')} ${n(x.received,x.currency)} · ${t('Entregado')} ${n(x.delivered,x.currency)}`)).join('')}</div><p class="small center">${t('Publicado')} ${esc(cuandoFue(d.publishedAt))}</p>`; }).catch(()=>{});
  $$('[data-pronto]',el).forEach(b=>{ const txt=b.textContent; let k=0;
    b.onclick=()=>{ clearTimeout(k); b.textContent=t('Próximamente'); $('#pronto',el).textContent=t('Las donaciones todavía no están abiertas.'); k=setTimeout(()=>{ b.textContent=txt; },2400); }; });
  $$('[data-copia]',el).forEach(b=>b.onclick=()=>{ const v=cs[+b.dataset.copia].copiar, mal=()=>{ b.textContent=v; };
    navigator.clipboard?navigator.clipboard.writeText(v).then(()=>{ b.textContent=t('Copiado'); },mal):mal(); });
}

/* ---------- aliados: quiénes ya entregaron ayuda y quisieron aparecer. Es un reconocimiento, no publicidad ----------
   Lista por orden alfabético, sin posiciones pagas. Se guarda una hora en el teléfono para no gastar lecturas. */
function renderAliados(el){
  const g=store.get('aliados',null), viva=l=>(l||[]).filter(x=>Date.parse(x.hasta)>Date.now()).sort((a,b)=>String(a.nombre).localeCompare(String(b.nombre),'es',{sensitivity:'base'}));
  const pinta=(l,mal)=>{ const box=$('#aliados',el); if(!box) return;
    box.innerHTML=l.length?`<div class="card list">${l.map(x=>`<div class="li"><span class="tx"><span class="nm">${esc(x.nombre)}</span><span class="sb">${esc([lbl(D.ALIADOS,x.cat),[x.ciu,x.dep].filter(Boolean).join(', ')].filter(Boolean).join(' · '))}</span><span class="sb">${esc(x.ayuda)}</span></span>${https(x.web)?`<a class="lnk" href="${esc(x.web)}" target="_blank" rel="sponsored noopener noreferrer">${t('Sitio web')}</a>`:''}</div>`).join('')}</div>`
      :`<div class="card"><p class="small">${t(mal?(navigator.onLine?'No pudimos cargar la lista. Probá más tarde.':'Necesitás conexión para ver la lista.'):'Todavía no hay aliados publicados.')}</p></div>`; };
  el.innerHTML=`<div class="head"><a class="back" href="#donar">${icon('back')}<span>${t('Volver')}</span></a><h1>${t('Aliados')}</h1></div>`+
    `<p class="small" style="margin:0 2px 16px">${t('Empresas y personas que ya entregaron ayuda y quisieron aparecer. Están por orden alfabético.')}</p>`+
    `<div id="aliados"><p class="small center">${t('Cargando…')}</p></div>`+
    `<div class="gpsno" style="margin-top:16px"><b>${t('El apoyo de los aliados no influye en la atención ni en la prioridad de los pedidos.')}</b><br>${t('Los aliados no reciben datos de quienes piden ayuda ni eligen a quién se atiende.')}</div>`+
    `<button class="btn ghost" id="quiero" type="button" style="margin-top:16px">${t('Quiero ayudar')}</button>`+footer();
  bindFooter(el); $('#quiero',el).onclick=()=>{ go('ayuda'); runAction('ayudar'); };
  if(g) pinta(viva(g.l)); if(g&&Date.now()-g.ts<36e5) return;
  if(!API.on()||!navigator.onLine){ if(!g) pinta([],true); return; }
  API.call('aliados').then(l=>{ store.set('aliados',{ts:Date.now(),l}); pinta(viva(l)); },()=>{ if(!g) pinta([],true); });
}

/* ---------- Red de ayuda: teléfonos oficiales, puntos y organizaciones verificadas ----------
   Los teléfonos van dentro del sitio y andan sin conexión. El resto se guarda seis horas en el teléfono. */
const EMERGENCIA=['911','132','141','137','147','155','SEN'];
const CERCA={'San Lorenzo':[-25.340,-57.509],'Luque':[-25.267,-57.487],'Capiatá':[-25.355,-57.445],'Itauguá':[-25.392,-57.354],'Limpio':[-25.166,-57.486],'Villa Elisa':[-25.368,-57.592]};   // sólo para ordenar por cercanía
const lejos=(x,yo)=>{ const c=SOSMap.CIUDADES.find(c=>c[0]===x.ciu), p=x.lat!=null?[x.lat,x.lng]:CERCA[x.ciu]||(c?[c[2],c[1]]:null); return p?Math.hypot(p[0]-yo[0],(p[1]-yo[1])*.9):99; };
/* hora de Paraguay: UTC-3 todo el año */
function abierto(h){
  if(!h) return null; const d=new Date(Date.now()-3*36e5), dia=d.getUTCDay()||7, m=d.getUTCHours()*60+d.getUTCMinutes(), n=s=>+s.slice(0,2)*60+ +s.slice(3), a=n(h.from), b=n(h.to), va=k=>h.days.includes(String(k));
  return b>a?va(dia)&&m>=a&&m<b:(va(dia)&&m>=a)||(va(dia===1?7:dia-1)&&m<b);
}
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const DIAS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const horario=h=>{ if(h.days==='1234567') return `${t('Todos los días')}, ${h.from} ${t('a')} ${h.to}`; const l=[...h.days].sort().map(Number), seg=l.length>2&&l[l.length-1]-l[0]===l.length-1; return `${seg?`${t(DIAS[l[0]-1])} ${t('a')} ${t(DIAS[l[l.length-1]-1])}`:l.map(k=>t(DIAS[k-1])).join(', ')}, ${h.from} ${t('a')} ${h.to}`; };
const telRed=n=>/^0\d{8,9}$/.test(n)?n.replace(/^0(21|61|71)/.test(n)?/^(\d{3})(\d{3})(\d+)$/:/^(\d{4})(\d{3})(\d+)$/,'$1 $2 $3'):n;
function renderRed(el){
  const R=S.red=S.red||{q:'',dep:'',ciu:'',cat:'',ab:false,gr:false,yo:null,n:{puntos:12,orgs:12}}; let g=store.get('red',null), mal=false;
  const vivos=k=>((g&&g[k])||[]).filter(x=>Date.parse(x.hasta)>Date.now());
  const op=(l,v,todo)=>`<option value="">${t(todo)}</option>`+l.map(([k,n])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(n)}</option>`).join('');
  const emer=EMERGENCIA.map(k=>D.CONTACTS.find(c=>c.ab===k)).filter(Boolean).map(c=>c.ab==='SEN'?Object.assign({},c,{d:'Inundaciones, temporales y denuncias si te cobran la ayuda'}):c);
  el.innerHTML=`<div class="head"><a class="back" href="#ayuda">${icon('back')}<span>${t('Volver')}</span></a><h1>${t('Red de ayuda')}</h1></div>`+
    `<div class="pc2 vred"><div><h2 class="sub">${t('Emergencia ahora')}</h2>`+contactsHtml(emer)+`<p class="small" style="margin:12px 2px 0">${t('Rescate Paraguay no reemplaza al 911. Estos teléfonos funcionan aunque no tengas internet.')}</p></div>`+
    `<div><h2 class="sub">${t('Buscar ayuda cerca')}</h2><div class="card" id="rfil">`+
      `<label class="fl"><span>${t('Nombre')}</span><input class="field" id="rq" maxlength="60" autocomplete="off" value="${esc(R.q)}" placeholder="${t('Hospital, organización')}"></label>`+
      `<div class="two"><label class="fl"><span>${t('Departamento')}</span><select class="field" id="rdep">${op(D.DEPS.map(d=>[d.n,d.n]).sort((a,b)=>a[1].localeCompare(b[1])),R.dep,'Todos')}</select></label><label class="fl"><span>${t('Ciudad')}</span><select class="field" id="rciu"></select></label></div>`+
      `<label class="fl"><span>${t('Tipo')}</span><select class="field" id="rcat"><option value="">${t('Todos')}</option>${D.PUNTOS.map(([k,n])=>`<option value="p:${k}">${t(n)}</option>`).join('')}${D.TEMAS.map(([k,n])=>`<option value="o:${k}">${t('Organización')}: ${t(n)}</option>`).join('')}</select></label>`+
      `<div class="chips sel"><button type="button" class="chip${R.ab?' on':''}" id="rab" aria-pressed="${R.ab}">${t('Abierto ahora')}</button><button type="button" class="chip${R.gr?' on':''}" id="rgr" aria-pressed="${R.gr}">${t('Gratis')}</button><button type="button" class="chip${R.yo?' on':''}" id="ryo" aria-pressed="${!!R.yo}">${t('Más cerca de mí')}</button></div><p class="small" id="rmsg" role="status" hidden></p></div>`+
    `<div id="rlista"></div><button class="btn ghost" id="rsug" type="button" style="margin-top:16px">${t('Sugerir un lugar u organización')}</button></div></div>`+footer();
  bindFooter(el); $('#rcat',el).value=R.cat;
  const todos=()=>vivos('puntos').concat(vivos('orgs'));
  const ciudades=()=>{ const l=[...new Set(todos().filter(x=>!R.dep||x.dep===R.dep).map(x=>x.ciu))].sort((a,b)=>a.localeCompare(b)); if(R.ciu&&!l.includes(R.ciu)&&g) R.ciu=''; $('#rciu',el).innerHTML=op(l.map(x=>[x,x]),R.ciu,'Todas'); };
  const tarj=x=>{ const a=abierto(x.hora), cat=lbl(x.col==='help_points'?D.PUNTOS:D.TEMAS,x.cat), mapa='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.lat!=null?`${x.lat},${x.lng}`:[x.nombre,x.dir,x.ciu,'Paraguay'].filter(Boolean).join(', '));
    return `<article class="card rcard"><h3>${esc(x.nombre)}</h3><p class="sb">${esc([cat,[x.ciu,x.dep!==x.ciu?x.dep:''].filter(Boolean).join(', ')].filter(Boolean).join(' · '))}</p>`+
      [x.serv,x.dir,x.quien].filter(Boolean).map(v=>`<p>${esc(t(v))}</p>`).join('')+
      `<p class="sb">${x.hora?`${esc(horario(x.hora))} · ${t(a?'Abierto ahora':'Cerrado ahora')}`:t('Horario sin confirmar. Llamá antes de ir.')}${x.gratis?` · ${t('Gratis')}`:''}</p>`+
      `<div class="vact">${x.tel?`<a class="btn sm" href="tel:${esc(x.tel)}">${t('Llamar')} ${esc(telRed(x.tel))}</a>`:''}${x.wa?`<a class="btn sm ghost" href="https://wa.me/${esc(x.wa)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`:''}<a class="btn sm ghost" href="${esc(mapa)}" target="_blank" rel="noopener noreferrer">${t('Cómo llegar')}</a></div>`+
      `<p class="sb pie">${t('Verificado el')} ${esc(new Date(x.visto).toLocaleDateString('es-PY'))}${https(x.fuente)?` · <a class="lnk" href="${esc(x.fuente)}" target="_blank" rel="noopener noreferrer">${t('Ver la fuente')}</a>`:''} · <button class="lnk" type="button" data-mal="${esc(x.col+'/'+x.id)}">${t('Informar dato incorrecto')}</button></p></article>`; };
  const pinta=()=>{ const box=$('#rlista',el); if(!box) return; const q=norm(R.q), [tp,ct]=R.cat.split(':');
    const f=l=>{ const r=l.filter(x=>(!R.dep||x.dep===R.dep)&&(!R.ciu||x.ciu===R.ciu)&&(!R.cat||((x.col==='help_points'?'p':'o')===tp&&x.cat===ct))&&(!R.gr||x.gratis)&&(!R.ab||abierto(x.hora))&&(!q||norm(x.nombre+' '+(x.serv||'')).includes(q)));
      return r.sort((a,b)=>(R.yo?lejos(a,R.yo)-lejos(b,R.yo):0)||a.nombre.localeCompare(b.nombre,'es')); };
    if(!g){ box.innerHTML=`<p class="small center" style="margin-top:16px">${t(mal?(navigator.onLine?'No pudimos cargar la lista. Probá más tarde.':'Necesitás conexión para ver la lista.'):'Cargando…')}</p>`; return; }
    const sec=(k,n)=>{ const l=f(vivos(k)), m=l.slice(0,R.n[k]); return `<h2 class="sub">${t(n)}</h2>`+(m.length?m.map(tarj).join('')+(l.length>m.length?`<button class="btn ghost" type="button" data-mas="${k}">${t('Ver más')}</button>`:''):`<div class="card"><p class="small">${t(vivos(k).length?'Nada coincide con tu búsqueda.':'Todavía no hay lugares verificados.')}</p></div>`); };
    box.innerHTML=sec('puntos','Puntos de ayuda')+sec('orgs','Organizaciones y beneficencia')+`<p class="small" style="margin-top:12px">${t('Las organizaciones entran por verificación. Nadie paga por aparecer acá.')}</p>`;
    $$('[data-mas]',box).forEach(b=>b.onclick=()=>{ R.n[b.dataset.mas]+=12; pinta(); });
    $$('[data-mal]',box).forEach(b=>b.onclick=()=>sugerir(todos().find(x=>x.col+'/'+x.id===b.dataset.mal))); };
  const trae=dep=>API.call('red',{dep}).then(r=>{ if(dep){ const j=(a,b)=>a.filter(x=>x.dep!==dep).concat(b); g=Object.assign({},g,{puntos:j(g.puntos,r.puntos),orgs:j(g.orgs,r.orgs)}); }else{ g=Object.assign({ts:Date.now()},r); store.set('red',g); } if(el.contains($('#rlista'))){ ciudades(); pinta(); } });
  $('#rq',el).oninput=e=>{ R.q=e.target.value; pinta(); };
  $('#rdep',el).onchange=e=>{ R.dep=e.target.value; R.ciu=''; ciudades(); pinta(); if(R.dep&&g&&g.llena&&navigator.onLine) trae(R.dep).catch(()=>{}); };
  $('#rciu',el).onchange=e=>{ R.ciu=e.target.value; pinta(); }; $('#rcat',el).onchange=e=>{ R.cat=e.target.value; pinta(); };
  const alt=(b,k)=>{ b.onclick=()=>{ R[k]=!R[k]; b.classList.toggle('on',R[k]); b.setAttribute('aria-pressed',R[k]); pinta(); }; }; alt($('#rab',el),'ab'); alt($('#rgr',el),'gr');
  const by=$('#ryo',el), ms=$('#rmsg',el), pon=v=>{ R.yo=v; by.classList.toggle('on',!!v); by.setAttribute('aria-pressed',!!v); pinta(); };
  by.onclick=()=>{ ms.hidden=true; if(R.yo) return pon(null); const no=()=>{ ms.hidden=false; ms.textContent=t('No pudimos ver tu ubicación. Elegí tu departamento o ciudad.'); };
    if(!navigator.geolocation) return no(); navigator.geolocation.getCurrentPosition(p=>pon([p.coords.latitude,p.coords.longitude]),no,{timeout:10000,maximumAge:3e5}); };
  $('#rsug',el).onclick=()=>sugerir(null);
  ciudades(); pinta(); if(g&&Date.now()-g.ts<216e5) return;
  if(!API.on()||!navigator.onLine){ mal=true; if(!g) pinta(); return; }
  trae('').catch(()=>{ mal=true; if(!g) pinta(); });
}
/* sugerencia o dato incorrecto: queda pendiente y la revisa el equipo */
function sugerir(x){
  const close=openSheet(`<form id="fsug" novalidate><h2>${t(x?'Informar dato incorrecto':'Sugerir un lugar u organización')}</h2><p class="small">${x?esc(x.nombre):t('El equipo lo verifica antes de publicarlo.')}</p>`+
    (x?'':`<label class="fl"><span>${t('Nombre del lugar u organización')}</span><input class="field" id="sn" maxlength="120" autocomplete="off"></label><label class="fl"><span>${t('Ciudad')}</span><input class="field" id="sc" maxlength="80" autocomplete="off"></label>`)+
    `<label class="fl"><span>${t(x?'Qué está mal y cuál es el dato correcto?':'Qué ofrece, dirección y teléfono')}</span><textarea class="field" id="sx" rows="4" maxlength="500"></textarea></label>`+
    `<label class="fl"><span>${t('Dónde se puede comprobar (opcional)')}</span><input class="field" id="sf" maxlength="300" autocomplete="off" placeholder="https://"></label><p class="small" id="serr" role="alert" hidden></p><button class="btn" type="submit">${t('Enviar')}</button></form>`);
  $('#fsug').onsubmit=async e=>{ e.preventDefault(); const v=i=>($('#'+i)?$('#'+i).value.trim():''), er=$('#serr'), mal=m=>{ er.hidden=false; er.textContent=t(m); }, b=$('#fsug button[type=submit]'); er.hidden=true;
    if(!x&&v('sn').length<3) return mal('Escribí el nombre.'); if(v('sx').length<5) return mal('Contanos un poco más.');
    if(!API.on()||!navigator.onLine) return mal('Necesitás conexión para enviar.'); b.disabled=true;
    try{ await API.call('red_sugerir',x?{tipo:'incorrecto',col:x.col,id:x.id,nombre:x.nombre,ciudad:x.ciu,texto:v('sx'),fuente:v('sf')}:{tipo:'nuevo',nombre:v('sn'),ciudad:v('sc'),texto:v('sx'),fuente:v('sf')});
      $('#fsug').innerHTML=`<h2>${t('Gracias')}</h2><p class="small">${t('El equipo lo va a revisar antes de cambiar la lista.')}</p><button class="btn" type="button" id="sok">${t('Listo')}</button>`; $('#sok').onclick=close; }
    catch(e){ b.disabled=false; mal(e.message==='LIMITE'?'Ya enviaste tres avisos hoy. Probá mañana.':'No pudimos enviarlo. Probá de nuevo.'); } };
}

/* ------------------------------------------------------------
   PORTÓN DE ENTRADA
   Mirar el app no pide cuenta: mapa, clima, guía, teléfonos y
   reportes se ven sin entrar. Cualquier acción que deje un dato
   (pedir ayuda, ayudar, reportar, buscar a alguien) pide entrar
   una sola vez, después de elegir qué querés hacer.
   ------------------------------------------------------------ */
const logged=()=>!!(store.get('auth',null)||profileOk(store.get('me',null)));
/* Quien ayuda ve el teléfono de otras personas: tiene que entrar con Google. */
const conGoogle=()=>{ const a=store.get('auth',null); if(!a||a.provider==='correo') return false; const u=API.on()&&API.user(); return !u||!u.prov||u.prov==='google.com'; };
function runAction(f){
  if(f==='pedido'){
    if(pedidoAbierto()){ S.gatePre=null; avisoAbierto(); return; }
    buscarAbierto().then(ss=>{ if(ss&&S.view==='flow'&&S.flow==='pedido') avisoAbierto(); }); }
  if(f==='pedido'&&S.gatePre){ const pre=S.gatePre; S.gatePre=null; startFlow('pedido',pre); S.view='flow'; renderAyuda(); window.scrollTo(0,0); return; }
  if(f==='buscar') S.view='buscar';
  else if(f==='ayudar'){ S.ayLeido=false; S.view='ayudar'; }
  else if(f==='reporte'){ startFlow('reporte',S.gatePre||null); S.segView='flow'; if(S.gatePre&&S.gatePre.tipo) S.qi=1; S.gatePre=null; rerender(); window.scrollTo(0,0); return; }
  else startFlow(f);
  S.tab==='seguridad'?rerender():renderAyuda();
  window.scrollTo(0,0);
}
function gate(f,pre){
  if(f==='buscar'){ go('ayuda'); runAction(f); return; }   // la búsqueda la hace el equipo: no pide cuenta
  if(f==='pedido'){ if(API.on()&&navigator.onLine) API.call('entrar_anonimo').catch(()=>{}); go('ayuda'); S.gatePre=pre||null; runAction(f); return; }   // sin cuenta ni formulario previo
  if(f==='ayudar'?conGoogle():logged()){ S.gatePre=pre||null; runAction(f); return; }
  S.gateNext=f; S.gatePre=pre||null; S.view='login'; go('ayuda'); renderAyuda(); window.scrollTo(0,0);
}
function afterLogin(){
  const f=S.gateNext; S.gateNext=null;
  if(f) runAction(f); else { S.view='home'; renderAyuda(); }
}
const avisoTerminos=k=>`<p class="small" style="margin:10px 0 14px">${t(k)} ${t('aceptás los')} <button type="button" class="tl" data-terms>${t('términos de uso y privacidad')}</button>.</p>`;
function renderLogin(el){
  const ayuda=S.gateNext==='ayudar';
  el.innerHTML=`<div class="bot"><div class="bot-top"><button class="back">${icon('back')}<span>${t('Volver')}</span></button></div>`+
    `<div class="q"><div class="say"><div><h1>${t('Entrá para continuar')}</h1>`+
    `<p class="small">${t(ayuda?'Quien ayuda ve el teléfono de otras personas. Por eso hay que entrar con una cuenta de Google.':'Necesitamos saber quién sos. Es una sola vez.')}</p></div></div>`+
    (ayuda?`<div class="card glog" style="margin-top:4px"><div id="gbtn">`+gButton()+`</div><p class="small" id="gmsg"></p>${avisoTerminos('Al entrar')}</div>`
    :`<button class="btn" id="lreg">${t('Continuar')}</button><button class="btn ghost" data-entrar style="margin-top:10px">${t('Entrar a mi cuenta')}</button>`+
    `<button class="lnk" id="lcode" style="margin:10px auto 0;display:flex">${t('Entrar a mi pedido')}</button>`)+
    `<div class="sos" style="margin-top:18px">${t('Si hay peligro de vida, no esperes: llamá al')} <a href="tel:${esc(C.emergencyTel)}">${esc(C.emergencyTel)}</a></div>`+
    `</div></div>`;
  $('.back',el).onclick=()=>{ S.gateNext=null; S.view='home'; renderAyuda(); };
  if(!ayuda) $('#lreg').onclick=()=>{ startFlow('registro'); renderAyuda(); window.scrollTo(0,0); };
  if(!ayuda) $('#lcode').onclick=()=>{ S.view='codigo'; renderAyuda(); window.scrollTo(0,0); };
  bindFooter(el); bindCuenta(el); if(ayuda) bindGoogle(el);
}

/* primera pregunta sin responder o mal respondida; también revisa la identidad que ya estaba guardada */
function faltante(){
  const F=S.F, mal=s=>s.t==='gps'?!(F.gps==='ok'||F.manual):['text','doc','tel'].includes(s.t)?!!((!s.optional||F[s.k])&&s.check&&s.check(F[s.k],s.t==='tel'?{cc:F[s.cc||'cc']}:F)):s.optional?false:s.t==='single'?!F[s.k]:s.t==='multi'||s.t==='grid'?!F[s.k].length:false;
  if(F.known&&FLOWS[S.flow].filter(s=>ID_KEYS.includes(s.k)&&(!s.when||s.when(F))).some(mal)) F.known=false;
  return steps().findIndex(mal);
}
function next(){ const st=steps(); if(S.qi<st.length-1){ S.qi++; S.dir=1; rerender(); window.scrollTo(0,0); } }
function back(){ if(S.qi>0){ S.qi--; S.dir=-1; rerender(); window.scrollTo(0,0); } else if(S.flow==='reporte'){ S.segView='home'; renderSeguridad(); } else if(S.flow==='registro'){ S.view='login'; renderAyuda(); } else { if(S.flow==='pedido'){ S.F=null; store.set('borr',null); } S.view='home'; renderAyuda(); } }

function renderStep(el){
  const $=(q,r)=>(r||el).querySelector(q), $$=(q,r)=>[...(r||el).querySelectorAll(q)];   // dos pestañas pueden tener un funil abierto
  const st=steps(); if(S.qi>=st.length) S.qi=st.length-1; guardaBorr(); calla();
  const s=st[S.qi], F=S.F, q=s.t==='gps'&&F.gps==='ok'&&depAt(F.coords.lon,F.coords.lat)?'Estás acá?':typeof s.q==='function'?s.q(F):s.q;
  const pct=Math.round((S.qi+1)/st.length*100);
  const ck=s.cc||'cc';
  let body='', foot='';
  const opt=(v,lb,sub,on,multi,cls)=>`<button type="button" class="opt${on?' on':''}${cls?' '+cls:''}" data-v="${esc(v)}" aria-pressed="${on}">`+
    `<span class="tx">${esc(t(lb))}${sub?`<small>${esc(t(sub))}</small>`:''}</span>`+
    (multi?`<span class="ck">${icon('check')}</span>`:'')+`</button>`;

  if(s.t==='gps'){
    // obligatoria: sin permiso no se sigue; la lista aparece sólo si el teléfono no logra ubicarse
    const M={denegada:['Falta tu permiso para la ubicación','Permitila en el navegador y probá de nuevo. Si no podés, seguí y escribí la dirección completa.'],
      falla:['Tu teléfono no logró ubicarse','Probá de nuevo cerca de una ventana o afuera. Si no funciona, seguí y escribí la dirección completa.']}[F.gps];
    if(F.gps==='ok'){
      const enPy=!!depAt(F.coords.lon,F.coords.lat), pobre=enPy&&gpsPobre(F.coords);
      body=`<div class="card pymap">${mapaPy(F.coords,enPy)}<p><b>${enPy?esc(depName(F.dep)):t('Tu ubicación aparece fuera de Paraguay')}</b><br>`+
          `<span class="small">${enPy?(F.coords.ajustada?t('Punto marcado por vos en el mapa'):`${t('Precisión:')} ${F.coords.acc} m`):t('Si pedís ayuda para alguien que está en Paraguay, seguí y elegí el lugar de la lista.')}</span></p></div>`+
        (pobre?`<div class="gpsno" style="margin-top:12px"><b>${t('La señal del GPS es débil')}</b><br>${t('Marcá el punto exacto en el mapa, actualizá tu ubicación o seguí y escribí la dirección completa.')}</div>`:'')+`<div id="calle"></div>`+(enPy?`<button class="lnk" id="verCalle" type="button" style="margin:10px auto 0;display:flex">${t('Ver la calle y marcar el punto exacto')}</button>`:'');
      foot=`<button class="btn" id="go">${t(pobre?'Seguir y escribir la dirección':enPy?'Sí, estoy acá':'Seguir')}</button>`+
        (enPy?`<button class="btn ghost" id="noaca" style="margin-top:10px">${t('No, elegir de la lista')}</button>`:'')+
        `<button class="lnk" id="otra" type="button" style="margin:10px auto 0;display:flex">${t('Actualizar mi ubicación')}</button>`;
    }else body=(M?`<div class="gpsno" role="alert"><b>${t(M[0])}</b><br>${t(M[1])}</div>`:'')+
      `<div class="opts">`+opt('gps',M?'Probar de nuevo':'Compartir mi ubicación','Así te encuentran más rápido',false,false)+
      (['falla','denegada'].includes(F.gps)?opt('manual','Seguir y escribir la dirección','',false,false):'')+`</div>`+
      `<div class="card pymap" style="margin-top:14px">${mapaPy(null)}</div>`+
      `<div class="sos" style="margin-top:18px">${t('Peligro de vida ahora?')} <a href="tel:${esc(C.emergencyTel)}">${t('Llamá al')} ${esc(C.emergencyTel)}</a></div>`;
  }else if(s.t==='single'){
    const os=s.opts(F); let lastSub=null;
    body=(s.google?`<div class="card rv" style="margin-bottom:14px">${row('Google',API.user()&&API.user().name)}${row(t('Correo'),API.user()&&API.user().email)}</div>`:'')+`<div class="opts">`+os.map(o=>{ const sub=o[2]&&o[2]!==lastSub?o[2]:''; lastSub=o[2]||lastSub;
      return (sub?`<div class="eyebrow" style="padding:6px 4px 0">${esc(sub)}</div>`:'')+opt(o[0],o[1],'',F[s.k]===o[0],false); }).join('')+`</div>`;
    if(s.optional) foot=`<button class="btn ghost" id="skip">${t('Prefiero no decir')}</button>`;
  }else if(s.t==='multi'){
    body=`<div class="opts">`+s.opts(F).map(o=>opt(o[0],o[1],'',F[s.k].includes(o[0]),true)).join('')+`</div>`;
    foot=`<button class="btn" id="go"></button>`;
  }else if(s.t==='grid'){
    body=`<div class="opts grid">`+D.SITS.map(x=>{ const on=F.sits.includes(x.k);
      return `<button type="button" class="opt${on?' on':''}${x.p===1?' p1':''}" data-v="${x.k}" aria-pressed="${on}">`+
        `<span class="ck">${icon('check')}</span><b>${esc(t(x.t))}</b>`+
        `<span class="to">${x.p===1?esc(t('Prioridad máxima · ')):''}${esc(D.SECTORS[x.s].ab)}</span></button>`; }).join('')+`</div>`;
    foot=`<div class="sos" id="sos911"${F.sits.some(k=>D.SITS.find(x=>x.k===k).p===1)?'':' hidden'}>${t('Peligro de vida ahora?')} <a href="tel:${esc(C.emergencyTel)}">${t('Llamá al')} ${esc(C.emergencyTel)}</a></div><button class="btn" id="go">${t('Siguiente')}</button>`;
  }else if(s.t==='tel'){
    const ccs=D.COUNTRIES.filter(c=>c.cc).map(c=>`<option value="${c.cc}"${F[ck]===c.cc?' selected':''}>+${c.cc} ${esc(cname(c))}</option>`).join('')+
      `<option value=""${F[ck]===''?' selected':''}>${t('Otro país (escribí el código)')}</option>`;
    body=`<div class="telrow"><select class="field cc" id="cc" aria-label="${t('Código de país')}">${ccs}</select>`+
      `<input class="field" id="in" type="tel" inputmode="tel" autocomplete="tel" placeholder="${F[ck]==='595'?'0981 123 456':F[ck]===''?esc(t('+código y número')):esc(t('Número'))}" value="${esc(F[s.k])}"></div><div class="err" id="err"></div>`;
    foot=`<button class="btn" id="go">${t('Siguiente')}</button>`;
  }else if(s.t==='text'||s.t==='doc'){
    const num=s.t==='doc'&&NUMERIC_DOCS.includes(F.doctipo||'ci');
    const attr=s.t==='doc'?(num?`inputmode="numeric" maxlength="${F.doctipo==='cpf'?14:9}"`:'autocapitalize="characters" maxlength="20" autocomplete="off"')
      :`autocapitalize="${s.max?'sentences':'words'}" autocomplete="${s.ac||'off'}" maxlength="${s.max||120}"${s.num?' inputmode="text"':''}`;
    body=`<input class="field" id="in" ${attr} value="${esc(F[s.k])}"><div class="err" id="err"></div>`;
    foot=`<button class="btn" id="go">${t(s.optional&&!F[s.k]?'Saltar':'Siguiente')}</button>`;
  }else if(s.t==='stepper'){
    body=`<div class="stepper"><button type="button" id="pm" aria-label="${t('Una persona menos')}">${icon('minus')}</button><output id="ppl">${F[s.k]=Math.min(F[s.k]||1,s.max(F))}</output><button type="button" id="pp" aria-label="${t('Una persona más')}">${icon('plus')}</button></div>`;
    foot=`<button class="btn" id="go">${t('Siguiente')}</button>`;
  }else if(s.t==='review'){
    body=`<div class="card rv">${reviewRows(F)}</div>`+
      `<label class="agree"><input type="checkbox" id="agree"${F.agree?' checked':''}><span>${t(S.flow==='pedido'?'Confirmo que los datos son verdaderos. Entiendo que un pedido falso perjudica a personas que necesitan ayuda y puede ser informado a las autoridades competentes. Acepto los':'Declaro que la información es verdadera y acepto los')} <button type="button" class="tl" data-terms>${t('términos de uso y privacidad')}</button>.</span></label>`+
      (S.flow==='pedido'?[['c1','Acepto que el equipo me llame o me escriba por WhatsApp para confirmar el pedido.'],['c2','Acepto que mi teléfono y mi dirección se compartan sólo con el equipo asignado.']].map(([k,x])=>`<label class="agree"><input type="checkbox" id="${k}"${F[k]?' checked':''}><span>${t(x)}</span></label>`).join('')+`<p class="small" style="margin:10px 4px 0">${t('Antes de mandar a alguien, el equipo te llama o te escribe para confirmar. Si hay peligro ahora, llamá al 911.')}</p>`:'')+
      (S.flow==='ayudar'&&S.F.antes==='approved'?`<p class="small" style="margin:8px 4px 0">${t('Si cambiaste tu identidad, el RUC o lo del dinero, tu registro vuelve a revisión y dejás de ver contactos hasta que te aprueben.')}</p>`:'')+
      (S.flow==='pedido'?`<p class="small" style="margin:8px 4px 0">${t('Al enviar también guardamos tu dirección IP y la zona aproximada, para detectar pedidos falsos.')}</p>`:'');
    if(S.flow==='pedido') body=body.replace('<label class="agree">',`<div class="card priv"><b>${t('Qué guardamos y quién lo ve')}</b><ul><li>${t('Tu nombre, WhatsApp, documento, dirección, ubicación y lo que necesitás.')}</li><li>${t(F.visible==='si'?'Lo ve el equipo. La persona aprobada que te asignen ve tu contacto, nunca tu documento.':'Lo ve sólo el equipo y el organismo que te atiende.')}</li><li>${t('Cada vez que alguien abre tu contacto queda registrado.')}</li><li>${t('Tu contacto se borra')} ${C.retencionDias||90} ${t('días después de cerrar el pedido.')}</li></ul></div><label class="agree">`);
    foot=`<button class="btn" id="send">${t(S.flow==='pedido'?'Enviar pedido':S.flow==='reporte'?'Enviar reporte':S.flow==='registro'?'Guardar':'Enviar mi registro')}</button>`;
  }

  el.innerHTML=`<div class="bot"><div class="bot-top"><button class="back">${icon('back')}<span>${t('Volver')}</span></button>`+
    `<div class="prog" role="progressbar" aria-label="${t('Avance')}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div>`+
    `<div class="q${S.dir<0?' rev':''}"><div class="say"><div><h1>${esc(t(q))}</h1>${s.p?`<p class="small">${esc(t(s.p))}</p>`:''}</div></div>`+oir()+
    body+`<div class="bot-foot">${foot}</div></div></div>`;
  $('.back',el).onclick=back; if(el.dataset.q&&el.dataset.q!==q) alTitulo(el); el.dataset.q=q;

  if(S.flow==='pedido'&&s.t!=='gps') $('.bot-foot',el).insertAdjacentHTML('beforeend',`<p class="small center" style="margin-top:14px">${t('Peligro de vida ahora?')} <a href="tel:${esc(C.emergencyTel)}" style="color:var(--red);font-weight:600">${t('Llamá al')} ${esc(C.emergencyTel)}</a> · <a href="#911" style="color:var(--blue)">${t('Otros números')}</a></p>`);
  if(S.falta){ S.falta=false; const e=$('#err'); if(e) e.textContent=t(s.check(F[s.k],s.t==='tel'?{cc:F[ck]}:F)); else $('.say>div',el).insertAdjacentHTML('beforeend',`<p class="err" role="alert">${t('Falta responder esta pregunta.')}</p>`); }
  const opts=$$('.opt',el);
  if(s.t==='gps'){
    if(opts[0]) opts[0].onclick=()=>locate(opts[0]);
    if(opts[1]) opts[1].onclick=()=>{ F.depGps=false; F.manual=true; next(); };
    if(F.gps==='ok'){
      const dep=depAt(F.coords.lon,F.coords.lat);
      $('#go').onclick=()=>{ F.manual=!dep||!!gpsPobre(F.coords); if(dep) F.coords.confirmada=true; else F.coords.fuera=true; F.depGps=!!dep; next(); };
      const no=$('#noaca'); if(no) no.onclick=()=>{ F.coords.confirmada=false; F.coords.fuera=true; F.manual=true; F.depGps=false; F.dep=''; F.ciu=''; next(); };
      const o=$('#otra'); o.onclick=()=>locate(o);
      const v=$('#verCalle'); if(v) v.onclick=()=>{ v.remove(); calle($('#calle'),F); };
    }
  }else if(s.t==='single'){
    opts.forEach(b=>b.onclick=()=>{ const v=b.dataset.v;
      if(s.k==='dep'&&F.dep!==v) F.ciu='';
      F[s.k]=v; if(s.on) s.on(F,v); opts.forEach(o=>o.classList.toggle('on',o===b)); setTimeout(next,200); });
    const sk=$('#skip'); if(sk) sk.onclick=()=>{ F[s.k]=''; next(); };
  }else if(s.t==='multi'||s.t==='grid'){
    const go=$('#go');
    const upd=()=>{ const n=F[s.k].length;
      if(s.t==='multi'){ go.textContent=t(n?'Siguiente':(s.optional?s.none:'Marcá al menos una')); go.disabled=!n&&!s.optional; }
      else go.disabled=!n;
      const sos=$('#sos911'); if(sos) sos.hidden=!F.sits.some(k=>D.SITS.find(x=>x.k===k).p===1); };
    opts.forEach(b=>b.onclick=()=>{ const v=b.dataset.v, a=F[s.k], i=a.indexOf(v);
      if(i>=0) a.splice(i,1); else{ if(v==='no_aplica') a.length=0; else if(a.includes('no_aplica')) a.splice(a.indexOf('no_aplica'),1); a.push(v); }   // "Ninguna de estas" no se combina
      opts.forEach(o=>{ const on=a.includes(o.dataset.v); o.classList.toggle('on',on); o.setAttribute('aria-pressed',on); }); upd(); });
    go.onclick=()=>{ if(s.k==='sits'){
      if(!has(F,'desaparecido')){ F.dnombre=''; F.dedad=''; F.dvisto=''; } } next(); };
    upd();
  }else if(s.t==='text'||s.t==='doc'||s.t==='tel'){
    const inp=$('#in'), go=$('#go'), err=$('#err'), cc=$('#cc');
    if(cc) cc.onchange=()=>{ F[ck]=cc.value; inp.placeholder=F[ck]==='595'?'0981 123 456':F[ck]===''?t('+código y número'):t('Número'); err.textContent=''; };
    inp.oninput=()=>{ if(s.t==='doc'&&NUMERIC_DOCS.includes(F.doctipo||'ci')) inp.value=F.doctipo==='cpf'?fmtCPF(inp.value):digits(inp.value);
      F[s.k]=inp.value; err.textContent='';
      if(s.optional) go.textContent=t(inp.value?'Siguiente':'Saltar'); };
    const submit=()=>{ const m=s.check?s.check(F[s.k],s.t==='tel'?{cc:F[ck]}:F):''; if(m){ err.textContent=t(m); inp.focus(); return; } next(); };
    go.onclick=submit; inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); submit(); } };
    setTimeout(()=>inp.focus({preventScroll:true}),320);
  }else if(s.t==='stepper'){
    const out=$('#ppl');
    $('#pm').onclick=()=>{ F[s.k]=Math.max(1,F[s.k]-1); out.textContent=F[s.k]; };
    $('#pp').onclick=()=>{ F[s.k]=Math.min(s.max(F),F[s.k]+1); out.textContent=F[s.k]; };
    $('#go').onclick=next;
  }else if(s.t==='review'){
    const send=$('#send'), ag=$('#agree');
    const c=S.flow==='pedido'?[ag,$('#c1'),$('#c2')]:[ag], hora=(k,x)=>{ F[k]=x.checked?F[k]||new Date().toISOString():''; };
    const upd=()=>{ F.agree=ag.checked; if(c[1]){ hora('verdad',ag); hora('c1',c[1]); hora('c2',c[2]); } send.disabled=!c.every(x=>x.checked); if(ag.checked&&S.flow==='pedido') API.red(); }; c.forEach(x=>x.onchange=upd); upd();
    bindFooter(el);
    send.onclick=()=>{ if(!F.agree) return; const f=S.flow==='pedido'||S.flow==='ayudar'?faltante():-1; if(f>=0){ S.qi=f; S.dir=-1; S.falta=true; rerender(); window.scrollTo(0,0); return; } ({pedido:submitPedido,ayudar:submitAyudar,reporte:submitReporte,registro:submitRegistro})[S.flow](); };
  }
}
function reviewRows(F){
  const r=[];
  if(S.flow==='pedido'){
    r.push([t('Situación'),D.SITS.filter(s=>F.sits.includes(s.k)).map(s=>t(s.t)).join(', ')]);
    r.push([t('Servicio'),t(D.SECTORS[primarySit(F).s].n)]);
    r.push([t('Lugar'),[F.ciu,depName(F.dep)].filter(Boolean).join(', ')]);
    r.push([t('Personas'),String(F.ppl)]);
    if(F.vuln.length) r.push([t('Hay'),F.vuln.map(v=>lbl(D.VULN,v)).join(', ')]);
    r.push([t('Dirección'),[F.dir,F.ref].join('. ')]); r.push([t('Ubicación'),t(lugarDe(F)==='gps'?'Con el GPS del teléfono':'Escrita, sin GPS')]); r.push([t('Detalle'),F.detalle]);
    if(F.agua) r.push([t('Agua'),lbl(D.AGUA,F.agua)]); r.push([t('Desde'),lbl(D.DESDE,F.desde)]);
    if(F.dnombre) r.push([t('Persona que falta'),F.dnombre]);
    r.push([t('Necesitás'),F.needs.map(v=>lbl(D.NEEDS,v)).join(', ')]);
    r.push([t('Voluntarios'),t(F.visible==='si'?'Pueden contactarte':'Sólo organismos')]);
    r.push([t('Nombre'),F.nombre]); r.push([docName(F),F.ci]); r.push(['WhatsApp',fmtLocal(normTel(F.tel,F.cc).local)]);
  }else if(S.flow==='reporte'){
    r.push([t('Hecho'),lbl(SEG,F.tipo)]); r.push([t('Cuándo'),lbl(CUANDO,F.cuando)]);
    r.push([t('Lugar'),[F.ciu,depName(F.dep)].filter(Boolean).join(', ')]); if(F.texto) r.push([t('Detalle'),F.texto]);
  }else if(S.flow==='ayudar'){
    const emp=F.tipoP==='con_ruc', p=(k,v)=>{ if(v) r.push([t(k),v]); };
    if(emp){ p('Razón social',F.razon); p('Nombre de fantasía',F.fantasia); p('Tipo',lbl(D.ORGS,F.orgTipo)); p('Rubro',F.rubro); p('Representante',[F.repNombre,F.repCargo].filter(Boolean).join(', ')); p('Cédula',F.repCi);
      p('Teléfono',fmtLocal(normTel(F.telCorp,F.ccCorp).local)); p('Dirección',F.dir); }
    else{ p('Nombre',F.nombre); r.push([docName(F),F.ci]); p('Profesión',F.oficio); }
    p('RUC',tieneRuc(F)?rucDe(F.ruc):t('No tengo'));
    p('WhatsApp',fmtLocal(normTel(F.tel,F.cc).local)); p('Lugar',[F.ciu,depName(F.dep)].filter(Boolean).join(', '));
    p('Ofrecés',F.ayudas.map(v=>lbl(D.AYUDAS,v)).join(', ')); p('Cuándo',lbl(D.DISPO,F.dispo)); p('Contás con',F.recursos.map(v=>lbl(D.RECURSOS,v)).join(', ')); p('Detalle',F.desc);
    if(F.dinero==='si'){ p('Dinero',lbl(D.MONTOS[F.moneda],F.monto)); p('Frecuencia',lbl(D.FRECUENCIA,F.frec)); p('Forma',lbl(D.METODO,F.metodo)); p('Recibo',t(tieneRuc(F)&&F.recibo==='si'?'Sí':'No')); p('Figurar como donante',t(F.publico==='si'?'Sí':'No')); }
    else{ p('Bienes o servicios',F.ofQue); p('Cantidad',F.ofCant); p('Entrega',lbl(D.ENTREGA,F.ofEntrega)); p('Zona',F.ofZona); }
    p('Aparecer como aliado',esAliado(F)?F.aliNombre.trim():t('No'));
  }else{
    r.push([t('Nombre'),F.nombre]); r.push([docName(F),F.ci]); r.push(['WhatsApp',fmtLocal(normTel(F.tel,F.cc).local)]);
    if(F.dir.trim()) r.push([t('Dirección'),F.dir.trim()]);
  }
  return r.map(([k,v])=>row(k,v)).join('');
}
function locate(btn){
  const F=S.F, fin=g=>{ if(S.F!==F) return; F.gps=g; if(g!=='ok'){ F.coords=null; F.depGps=false; } S.dir=1; rerender(); };
  if(!('geolocation' in navigator)){ fin('falla'); return; }
  btn.disabled=true; if(btn.classList.contains('opt')) btn.classList.add('on'); (btn.querySelector('small')||btn).textContent=t('Buscando…');
  const ok=p=>{
    F.coords={lat:+p.coords.latitude.toFixed(6),lon:+p.coords.longitude.toFixed(6),acc:Math.round(p.coords.accuracy),at:new Date(p.timestamp||Date.now()).toISOString()}; F.manual=false;
    const k=depAt(F.coords.lon,F.coords.lat); if(k&&k!==F.dep){ F.dep=k; F.ciu=''; }
    fin('ok'); };
  const pos=(mal,o)=>navigator.geolocation.getCurrentPosition(ok,e=>e.code===1?fin('denegada'):mal(),o);
  // primero GPS; si no responde, la red (menos precisa)
  pos(()=>pos(()=>fin('falla'),{enableHighAccuracy:false,timeout:12000,maximumAge:300000}),{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
}
/* dibujo de Paraguay por departamentos (sin red): resalta dónde cayó el punto */
function mapaPy(c,dentro){
  const [x0,y0,x1,y1]=[-62.65,-27.6,-54.24,-19.28], k=Math.cos(23.4*Math.PI/180), W=(x1-x0)*k, H=y1-y0, e=100;
  const X=l=>((l-x0)*k*e).toFixed(1), Y=l=>((y1-l)*e).toFixed(1), act=c&&dentro?depAt(c.lon,c.lat):null;
  const d=self.GEO.deps.map(o=>{ const ps=o.g.type==='Polygon'?[o.g.coordinates]:o.g.coordinates;
    return `<path class="${D.slug(o.n)===act?'on':''}" d="${ps.map(p=>'M'+p[0].map(q=>X(q[0])+' '+Y(q[1])).join('L')+'Z').join('')}"/>`; }).join('');
  const pin=act?`<circle class="ha" cx="${X(c.lon)}" cy="${Y(c.lat)}" r="34"/><circle class="pt" cx="${X(c.lon)}" cy="${Y(c.lat)}" r="13"/>`:'';
  return `<svg viewBox="-6 -6 ${(W*e+12).toFixed(0)} ${(H*e+12).toFixed(0)}" role="img" aria-label="${esc(act?t('Mapa de Paraguay, tu ubicación:')+' '+depName(act):t('Mapa de Paraguay'))}">${d}${pin}</svg>`;
}
/* calles de OpenStreetMap, sólo si la persona lo pide. Tocar el mapa mueve el punto. */
function calle(box,F){
  const z=17, T=256, n=2**z, w=Math.round(box.clientWidth), h=260, c=F.coords, r=c.lat*Math.PI/180;
  const px=(c.lon+180)/360*n*T, py=(1-Math.asinh(Math.tan(r))/Math.PI)/2*n*T, L=px-w/2, A=py-h/2;
  let img=''; for(let x=Math.floor(L/T);x*T<L+w;x++) for(let y=Math.floor(A/T);y*T<A+h;y++)
    img+=`<img alt="" src="https://tile.openstreetmap.org/${z}/${x}/${y}.png" style="left:${Math.round(x*T-L)}px;top:${Math.round(y*T-A)}px">`;
  box.innerHTML=`<p class="small" style="margin:14px 4px 8px">${t('Si el punto no está bien, tocá el lugar exacto en el mapa.')}</p><div class="calle" style="height:${h}px">${img}<i></i><small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></small></div>`;
  const m=box.querySelector('.calle'), im=[...m.querySelectorAll('img')]; let mal=0;
  im.forEach(i=>i.onerror=()=>{ i.remove(); if(++mal===im.length) box.innerHTML=`<p class="small center" style="margin-top:12px">${t('No pudimos cargar las calles. Podés seguir igual.')}</p>`; });
  m.onclick=e=>{ if(e.target.closest('a')) return; const b=m.getBoundingClientRect(), gx=L+e.clientX-b.left, gy=A+e.clientY-b.top;
    const nu={lat:+(Math.atan(Math.sinh(Math.PI*(1-2*gy/T/n)))*180/Math.PI).toFixed(6),lon:+(gx/T/n*360-180).toFixed(6)}, k=depAt(nu.lon,nu.lat); if(!k) return;
    if(k!==F.dep){ F.dep=k; F.ciu=''; }
    F.coords=Object.assign({},c,nu,{ajustada:true,fuera:false,gps:c.gps||{lat:c.lat,lon:c.lon}});
    S.dir=1; rerender(); const v=document.querySelector('#t-ayuda #verCalle'); if(v){ v.click(); document.querySelector('#t-ayuda #calle').scrollIntoView({block:'center'}); } };
}
function depAt(lon,lat){
  const pip=(r)=>{ let o=false; for(let i=0,j=r.length-1;i<r.length;j=i++){ const a=r[i],b=r[j];
    if(((a[1]>lat)!==(b[1]>lat))&&(lon<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])) o=!o; } return o; };
  for(const d of self.GEO.deps){ const polys=d.g.type==='Polygon'?[d.g.coordinates]:d.g.coordinates;
    for(const p of polys) if(pip(p[0])) return D.slug(d.n); }
  return null;
}
const ALFA='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
async function submitPedido(){
  const F=S.F, bt=$('#t-ayuda #send');
  /* la lectura del GPS se renueva al enviar si ya tiene más de 2 minutos; si no responde vale la anterior, con su hora */
  if(lugarDe(F)==='gps'&&!F.coords.ajustada&&Date.now()-Date.parse(F.coords.at)>120000){
    if(bt){ bt.disabled=true; bt.textContent=t('Enviando…'); }
    const p=await new Promise(r=>navigator.geolocation.getCurrentPosition(r,()=>r(null),{enableHighAccuracy:true,timeout:6000,maximumAge:0})); if(S.F!==F) return;
    if(p&&p.coords.accuracy<=(C.gpsMargen||200)&&depAt(p.coords.longitude,p.coords.latitude)===F.dep) Object.assign(F.coords,{lat:+p.coords.latitude.toFixed(6),lon:+p.coords.longitude.toFixed(6),acc:Math.round(p.coords.accuracy),at:new Date(p.timestamp||Date.now()).toISOString()});
  }
  const sit=primarySit(F), sec=D.SECTORS[sit.s], t=normTel(F.tel,F.cc), chosen=D.SITS.filter(s=>F.sits.includes(s.k));
  finish({ id:'RP-'+azar(6,CLARAS), rid:azar(20,ALFA), codigo:codigoNuevo(), type:'pedido', ts:new Date().toISOString(),
    sit:sit.k, sitLabel:sit.t, sits:chosen.map(s=>s.k), sitLabels:chosen.map(s=>s.t),
    prio:priority(F), sector:sit.s, sectorNombre:sec.n,
    needs:F.needs.slice(), agua:F.agua||null, desde:F.desde||null,
    desaparecido:has(F,'desaparecido')?{nombre:F.dnombre.trim(),edad:F.dedad||null,visto:F.dvisto||null}:null,
    dep:depName(F.dep), ciu:F.ciu, ref:F.ref.trim(), coords:F.coords, fuente:lugarDe(F), detalle:F.detalle.trim(), aceptos:{verdad:F.verdad,contacto:F.c1,compartir:F.c2},
    sectores:[...new Set(chosen.map(s=>s.s))],
    nombre:F.nombre.trim(), dir:F.dir.trim(), ...idPayload(F), tel:t.tel, telLocal:t.local,
    ppl:F.ppl, vuln:F.vuln.slice(), nvuln:F.vuln.some(x=>!['no_aplica','animales'].includes(x))?Math.min(F.nvuln||1,F.ppl):0, donde:F.donde||null, visibleVoluntarios:F.visible==='si'&&priority(F)>1,
    consentimiento:true, terminos:D.TERMS_DATE, sent:false },chosen.map(s=>s.t).join(', '));
}
function idPayload(F){ const t=F.doctipo||'ci';
  return { nacionalidad:F.nac==='EX'?'extranjera':'paraguaya', pais:F.pais||'PY', docTipo:t,
    doc:NUMERIC_DOCS.includes(t)?digits(F.ci):String(F.ci).trim().toUpperCase(), ci:t==='ci'||t==='ci_py'?digits(F.ci):null }; }
const esAliado=F=>F.aliado==='si'&&!(F.dinero==='si'&&F.publico==='no');
async function submitAyudar(){
  const F=S.F, emp=F.tipoP==='con_ruc', con=tieneRuc(F), din=F.dinero==='si', btn=$('#t-ayuda #send'), tx=v=>String(v||'').trim()||null;
  const h={ personType:F.tipoP, hasRuc:con, ruc:con?rucDe(F.ruc):null, displayName:(emp?F.razon:F.nombre).trim(), tradeName:emp?tx(F.fantasia):null, orgType:emp?F.orgTipo:null, activity:emp?tx(F.rubro):null,
    whatsapp:normTel(F.tel,F.cc).tel, city:F.ciu||'', department:depName(F.dep), helpTypes:F.ayudas.slice(), availability:F.dispo, resources:F.recursos.slice(), description:tx(F.desc),
    willDonateMoney:din, donation:din?{amountRange:F.monto,currency:F.moneda,frequency:F.frec,methodIntent:F.metodo,wantsReceipt:con&&F.recibo==='si',publicRecognition:F.publico==='si'}:null,
    offer:din?null:{what:F.ofQue.trim(),quantity:F.ofCant.trim(),delivery:F.ofEntrega,coverage:F.ofZona.trim()}, wantsPublicAlly:esAliado(F), allyName:esAliado(F)?F.aliNombre.trim():null, consent:D.TERMS_DATE };
  const d=idPayload(F), i=emp?{fullName:F.repNombre.trim(),nationality:null,country:null,docType:'ci',docNumber:digits(F.repCi),profession:null,representativeRole:tx(F.repCargo),corporatePhone:normTel(F.telCorp,F.ccCorp).tel,address:tx(F.dir)}
    :{fullName:F.nombre.trim(),nationality:d.nacionalidad,country:d.pais,docType:d.docTipo,docNumber:d.doc,profession:tx(F.oficio),representativeRole:null,corporatePhone:null,address:null};
  btn.disabled=true; btn.textContent=t('Enviando…'); const er=$('#t-ayuda .bot-foot .err'); if(er) er.remove();
  try{ if(!navigator.onLine) throw 0; guardarAyudante(await API.call('ayudante_enviar',{h,i})); }
  catch(_){ btn.disabled=false; btn.textContent=t('Enviar mi registro'); btn.insertAdjacentHTML('beforebegin',`<div class="err" role="alert">${t(navigator.onLine?'No pudimos enviar tu registro. Probá de nuevo.':'Necesitás conexión para enviar tu registro.')}</div>`); return; }
  store.set('volDep',F.dep); S.view='ayudar'; S.F=null; S.flow=''; renderAyuda(); window.scrollTo(0,0);
}
function submitRegistro(){
  const F=S.F, tl=normTel(F.tel,F.cc);
  saveMe(F,tl); guardarPerfil();
  renderAcct(); S.F=null; S.flow='';
  afterLogin();
}
function saveMe(F,t){ store.set('me',Object.assign(store.get('me',{}),{nombre:F.nombre.trim(),telIn:F.tel,cc:F.cc,telLocal:t.local,nac:F.nac,pais:F.pais,doctipo:F.doctipo,ci:F.ci},F.dir.trim()?{dir:F.dir.trim()}:{},{terminos:D.TERMS_DATE})); }
/* lo que se guarda en el servidor: el teléfono completo y el nombre del departamento */
const guardarPerfil=()=>{ if(!API.on()) return; const m=store.get('me',{});
  API.call('save_profile',{p:Object.assign({},m,{tel:m.telIn?normTel(m.telIn,m.cc).tel:null,depNombre:depName(m.dep)||null})}).catch(()=>{}); };

/* ---------- registro, fila y confirmación ---------- */
async function finish(p,label){
  const btn=$('#t-ayuda #send'); if(btn){ btn.disabled=true; btn.textContent=t('Enviando…'); }
  if(S.F) saveMe(S.F,{local:p.telLocal});
  if(p.type==='pedido') store.set('session',{id:p.id,rid:p.rid,codigo:p.codigo,tel:p.tel,token:null,mine:true,label,ts:p.ts,sector:p.sector,sits:p.sits,lugar:[p.ciu,p.dep].filter(Boolean).join(', '),ref:p.ref,ppl:p.ppl});
  renderAcct();
  const hist=store.get('hist',[]); hist.unshift({id:p.id,type:p.type,ts:p.ts,label,sent:false}); store.set('hist',hist.slice(0,30));
  await qPut(p);                        // siempre se graba local primero
  if(p.type==='pedido'){ S.flow=''; store.set('borr',null); }
  const state=await flush(p.id);
  if(state==='activo'){ avisoAbierto(); return; }
  S.last={p,state}; S.view='confirm'; renderAyuda(); window.scrollTo(0,0);
}
/* código de acceso: copiar y compartir con lo que ya tiene el teléfono; la app no manda ningún mensaje */
const cajaCodigo=c=>`<div class="code largo" data-codigo="${esc(c)}">${esc(c)}</div><div class="cods"><button class="btn sm ghost" data-copiar>${t('Copiar código')}</button><button class="btn sm ghost" data-compartir>${t('Compartir')}</button></div><p class="small" role="status" data-cmsg></p>`;
function bindCodigo(el){
  const c=$('[data-codigo]',el); if(!c) return; const cod=c.dataset.codigo, msg=$('[data-cmsg]',el);
  const copiar=async()=>{ try{ await navigator.clipboard.writeText(cod); msg.textContent=t('Código copiado.'); }catch(_){ msg.textContent=t('No pudimos copiarlo. Anotalo o sacá una captura de pantalla.'); } };
  $('[data-copiar]',el).onclick=copiar;
  $('[data-compartir]',el).onclick=async()=>{
    const text=`${t('Mi pedido de rescate en Rescate Paraguay:')} ${cod}\n${t('Para ver cómo va, tocá "Entrar a mi pedido" y poné mi número de WhatsApp y ese código.')}`, url=location.origin+location.pathname;
    if(!navigator.share){ copiar(); return; }
    try{ await navigator.share({text,url}); }catch(e){ if(e.name!=='AbortError') copiar(); } };
}
/* ---------- guardar la cuenta con correo y contraseña: el uid no cambia, los pedidos siguen ----------
   Ni el correo ni el número se verifican. La contraseña sólo viaja a Firebase Auth: nunca se guarda ni se anota. */
const guardada=()=>{ const u=API.on()&&API.user(); return !!(u&&!u.anon&&((store.get('auth',null)||{}).provider==='correo'||store.get('correoOk','')===u.uid)); };
const ofertaCuenta=()=>API.on()&&!guardada()?`<button class="btn ghost" data-guardar style="margin-top:8px">${t('Guardar mi cuenta')}</button>`:'';
function bindCuenta(el){ const b=$('[data-guardar]',el); if(b) b.onclick=()=>hojaGuardar(); const e=$('[data-entrar]',el); if(e) e.onclick=()=>hojaEntrar(); }
const ERR_CORREO=[[/WEAK_PASSWORD|PASSWORD_DOES_NOT/,'Elegí otra contraseña, más larga.'],[/INVALID_EMAIL|MISSING_EMAIL/,'Revisá el correo: tiene que ser como nombre@ejemplo.com.'],
  [/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|USER_DISABLED/,'El correo o la contraseña no coinciden.'],[/TOO_MANY/,'Demasiados intentos. Esperá unos minutos.'],[/OOB_CODE/,'Ese enlace ya se usó o venció. Pedí uno nuevo.']];
const errCorreo=e=>t((ERR_CORREO.find(([r])=>r.test(e&&e.code||''))||[0,'No pudimos conectarnos ahora. Probá de nuevo.'])[1]);
const limpiaCorreo=v=>String(v||'').trim().toLowerCase(), correoOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)&&v.length<=254;
const campo=(id,lab,attr)=>`<label class="fl"><span>${t(lab)}</span><input class="field" id="${id}" ${attr}></label><p class="err" id="e-${id}" role="alert"></p>`;
const clave=(id,lab,ac)=>campo(id,lab,`type="password" autocomplete="${ac}" autocapitalize="none" spellcheck="false"`);
const CORREO='type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false"';
const verClave=`<button type="button" class="lnk" data-ver aria-pressed="false">${'{ver}'}</button>`;
function bindVer(sh){ const b=$('[data-ver]',sh); b.onclick=()=>{ const on=b.getAttribute('aria-pressed')!=='true'; b.setAttribute('aria-pressed',on); b.textContent=t(on?'Ocultar contraseña':'Mostrar contraseña');
  $$('input[autocomplete$="-password"]',sh).forEach(i=>i.type=on?'text':'password'); }; }
const btnVer=()=>verClave.replace('{ver}',t('Mostrar contraseña'));
/* valida campo a campo, sin borrar nada de lo escrito; f sólo corre si todo está bien */
function enviarForm(sh,sel,revisar,f){
  const fm=$(sel,sh), b=$('button[type=submit]',fm), gen=$('#e-gen',sh);
  fm.onsubmit=async e=>{ e.preventDefault(); $$('.err',sh).forEach(x=>x.textContent=''); if(gen) gen.textContent='';
    const m=revisar(), k=Object.keys(m).filter(x=>m[x]); k.forEach(x=>{ const y=$('#e-'+x,sh); if(y) y.textContent=t(m[x]); }); if(k.length){ const c=$('#'+k[0],sh); if(c) c.focus(); return; }
    if(!navigator.onLine||!API.on()){ gen.textContent=t('Necesitás conexión para esto.'); return; }
    b.disabled=true; try{ await f(); }catch(x){ if(gen&&gen.isConnected) gen.textContent=errCorreo(x); } if(b.isConnected) b.disabled=false; };
}
function claveMal(c,correo,tel){ const d=digits(c); if(c.length<8) return 'La contraseña tiene que tener al menos 8 caracteres.';
  if(c.toLowerCase()===correo) return 'La contraseña no puede ser igual a tu correo.'; if(tel&&d&&/^[\d\s+()-]+$/.test(c)&&(d===tel.tel||d===digits(tel.local))) return 'La contraseña no puede ser tu número de celular.'; return ''; }
function hojaGuardar(){
  const me=store.get('me',{}), cc0=me.cc!=null?me.cc:'595';
  const cerrar=openSheet(`<div class="cf911 cuenta"><h2>${t('Guardar tu cuenta')}</h2><p class="small">${t('Creá una contraseña para ver tus pedidos desde otro celular. No te vamos a enviar un correo de confirmación.')}</p><form id="fgu" class="form" novalidate>`+
    `<label class="fl"><span>WhatsApp</span></label><div class="telrow"><select class="field cc" id="gcc" aria-label="${t('Código de país')}">${D.COUNTRIES.filter(c=>c.cc).map(c=>`<option value="${c.cc}"${c.cc===cc0?' selected':''}>+${c.cc} ${esc(cname(c))}</option>`).join('')}<option value=""${cc0===''?' selected':''}>${t('Otro país')}</option></select>`+
      `<input class="field" id="gtel" type="tel" inputmode="tel" autocomplete="tel" aria-label="WhatsApp" value="${esc(me.telIn||'')}"></div><p class="err" id="e-gtel" role="alert"></p>`+
    campo('co','Correo electrónico',CORREO)+`<p class="small">${t('Revisá bien tu correo: lo vas a usar para entrar.')}</p>`+
    clave('cl','Crear contraseña','new-password')+clave('cl2','Repetir contraseña','new-password')+btnVer()+
    `<p class="small err" id="e-gen" role="alert"></p><button class="btn" type="submit">${t('Crear mi cuenta')}</button></form><div id="yahay"></div><button class="btn ghost" id="gno" style="margin-top:10px">${t('Ahora no')}</button>`+
    `<button class="lnk" id="cya" style="margin:12px auto 0;display:flex">${t('Ya tengo cuenta')}</button></div>`);
  const sh=$('#sheet'), v=id=>$('#'+id,sh).value; bindVer(sh); $('#gno').onclick=cerrar; $('#cya').onclick=()=>{ cerrar(); hojaEntrar(); };
  const datos=()=>({cc:v('gcc'),correo:limpiaCorreo(v('co')),tel:normTel(v('gtel'),v('gcc'))});
  enviarForm(sh,'#fgu',()=>{ const d=datos(); return { gtel:telOk(v('gtel'),{cc:d.cc}), co:correoOk(d.correo)?'':'Revisá el correo: tiene que ser como nombre@ejemplo.com.', cl:claveMal(v('cl'),d.correo,d.tel), cl2:v('cl')===v('cl2')?'':'Las dos contraseñas no son iguales.' }; },
    async()=>{ const d=datos(); $('#yahay').innerHTML='';
      try{ await API.call('cuenta_correo',{correo:d.correo,clave:v('cl'),tel:d.tel.tel}); }
      catch(e){ if(!/EMAIL_EXISTS/.test(e.code||'')) throw e;
        $('#e-co').textContent=t('Ya existe una cuenta con ese correo.');
        $('#yahay').innerHTML=`<button class="btn ghost" id="yaE" type="button">${t('Entrar con mi contraseña')}</button><button class="lnk" id="yaO" type="button" style="margin:8px auto 0;display:flex">${t('Usar otro correo')}</button>`;
        $('#yaE').onclick=()=>{ cerrar(); hojaEntrar(d.correo); }; $('#yaO').onclick=()=>{ $('#yahay').innerHTML=''; $('#e-co').textContent=''; $('#co').value=''; $('#co').focus(); }; return; }
      if(!store.get('auth',null)) store.set('auth',{provider:'correo',uid:API.user().uid,email:d.correo,at:new Date().toISOString()});
      store.set('correoOk',API.user().uid); store.set('me',Object.assign(store.get('me',{}),{email:d.correo,telIn:v('gtel'),cc:d.cc,telLocal:d.tel.local})); S.pf=null; renderAcct(); cerrar();
      avisoCuenta('Tu cuenta quedó guardada','Desde otro celular entrá con este correo y tu contraseña.'); });
}
function hojaEntrar(correo){
  const cerrar=openSheet(`<div class="cf911 cuenta"><h2>${t('Entrar a mi cuenta')}</h2><form id="fen" class="form" novalidate>`+campo('co','Correo electrónico',CORREO+` value="${esc(correo||'')}"`)+clave('cl','Contraseña','current-password')+btnVer()+
    `<p class="small err" id="e-gen" role="alert"></p><button class="btn" type="submit">${t('Entrar')}</button></form><button class="lnk" id="colv" style="margin:12px auto 0;display:flex">${t('Olvidé mi contraseña')}</button></div>`);
  const sh=$('#sheet'); bindVer(sh); $('#colv').onclick=()=>{ const c=limpiaCorreo($('#co').value); cerrar(); hojaOlvide(c); };
  enviarForm(sh,'#fen',()=>({co:correoOk(limpiaCorreo($('#co').value))?'':'Revisá el correo: tiene que ser como nombre@ejemplo.com.',cl:$('#cl').value?'':'Escribí tu contraseña.'}),async()=>{
    const c=limpiaCorreo($('#co').value); await API.call('entrar_correo',{correo:c,clave:$('#cl').value});
    store.set('auth',{provider:'correo',uid:API.user().uid,email:c,at:new Date().toISOString()}); store.set('session',null); store.set('ayudante',null);
    const p=await API.call('load_profile').catch(()=>null); store.set('me',Object.assign({},p||{},{email:c}));
    await buscarAbierto(); S.pf=null; renderAcct(); cerrar(); S.gateNext=null; S.view='mis'; go('ayuda'); renderAyuda(); window.scrollTo(0,0); });
}
const ESPERA_MAIL=60e3;
function hojaOlvide(correo){
  const cerrar=openSheet(`<div class="cf911 cuenta"><h2>${t('Olvidé mi contraseña')}</h2><form id="fol" class="form" novalidate>`+campo('co','Correo electrónico',CORREO+` value="${esc(correo||'')}"`)+
    `<p class="small" id="e-gen" role="status"></p><button class="btn" type="submit">${t('Enviar enlace')}</button></form><button class="btn ghost" id="osin" style="margin-top:10px">${t('No tengo acceso a mi correo')}</button><button class="lnk" id="ovol" style="margin:12px auto 0;display:flex">${t('Entrar a mi cuenta')}</button></div>`);
  const sh=$('#sheet'), b=$('#fol button'), gen=$('#e-gen'); $('#osin').onclick=()=>{ cerrar(); hojaSinCorreo(); }; $('#ovol').onclick=()=>{ cerrar(); hojaEntrar(limpiaCorreo(correo)); };
  const espera=()=>{ if(!b.isConnected) return; const f=Math.ceil((ESPERA_MAIL-(Date.now()-store.get('mailT',0)))/1000); b.disabled=f>0; b.textContent=t('Enviar enlace')+(f>0?` (${f} s)`:''); if(f>0) setTimeout(espera,1000); }; espera();
  enviarForm(sh,'#fol',()=>({co:correoOk(limpiaCorreo($('#co').value))?'':'Revisá el correo: tiene que ser como nombre@ejemplo.com.'}),async()=>{
    try{ await API.call('olvide_clave',{correo:limpiaCorreo($('#co').value),volver:location.origin+location.pathname+'?cuenta=entrar'}); }
    catch(_){ gen.textContent=t('No pudimos enviar el enlace ahora. Podés ver el estado con tu WhatsApp y tu código, o tocar "No tengo acceso a mi correo".'); return; }
    store.set('mailT',Date.now()); gen.textContent=t('Si el correo está registrado, te enviamos un enlace para crear una contraseña nueva. Revisá también la carpeta de spam.'); setTimeout(espera,0); });
}
function hojaSinCorreo(){
  const cerrar=openSheet(`<div class="cf911 cuenta"><h2>${t('No tengo acceso a mi correo')}</h2><p class="small">${t('Para ver cómo va tu pedido usá tu WhatsApp y el código que te dimos.')}</p><button class="btn" id="sco">${t('Entrar a mi pedido con código')}</button>`+
    `<p class="small" style="margin-top:16px">${t('Para recuperar la cuenta, el equipo te llama al WhatsApp que registraste y te hace preguntas sobre tu pedido. Nunca te va a pedir la contraseña ni el código de acceso.')}</p>${C.correoEquipo?`<a class="btn ghost" href="mailto:${esc(C.correoEquipo)}">${t('Escribirle al equipo')}</a>`:''}</div>`);
  $('#sco').onclick=()=>{ cerrar(); S.view='codigo'; go('ayuda'); renderAyuda(); window.scrollTo(0,0); };
}
function avisoCuenta(h,p,f){ const c=openSheet(`<div class="cf911"><h2>${t(h)}</h2><p class="small">${t(p)}</p><button class="btn" id="okC">${t('Entendido')}</button></div>`); $('#okC').onclick=()=>{ c(); if(f) f(); else renderAyuda(); }; }
/* vuelta del correo de contraseña: la pantalla de Firebase termina en ?cuenta=entrar; si en la consola se elige
   esta página para los correos, llega acá con mode=resetPassword y la contraseña nueva se escribe dos veces */
function volverCorreo(){
  const q=new URLSearchParams(location.search), oobCode=q.get('oobCode'), nueva=q.get('mode')==='resetPassword'&&oobCode; if(!nueva&&q.get('cuenta')!=='entrar') return;
  history.replaceState(null,'',location.pathname+location.hash); if(!nueva){ hojaEntrar(); return; }
  const cerrar=openSheet(`<div class="cf911 cuenta"><h2>${t('Crear una contraseña nueva')}</h2><form id="fnu" class="form" novalidate>`+clave('cl','Contraseña nueva','new-password')+clave('cl2','Repetir contraseña','new-password')+btnVer()+`<p class="small err" id="e-gen" role="alert"></p><button class="btn" type="submit">${t('Guardar')}</button></form></div>`);
  const sh=$('#sheet'); bindVer(sh);
  enviarForm(sh,'#fnu',()=>({cl:claveMal($('#cl').value,'',null),cl2:$('#cl').value===$('#cl2').value?'':'Las dos contraseñas no son iguales.'}),async()=>{ const r=await API.call('clave_nueva',{oobCode,clave:$('#cl').value}); cerrar(); avisoCuenta('Tu contraseña cambió','Ahora entrá con la contraseña nueva.',()=>hojaEntrar(r.email)); });
}
/* Abre WhatsApp con el código ya escrito; la persona elige a quién mandarlo. */
function waCodigo(id){
  const x=`${t('Mi pedido de rescate en Rescate Paraguay:')} ${id}\n${t('Para ver cómo va, tocá "Entrar a un pedido con código" y poné mi número de WhatsApp y ese código.')}\n${location.origin+location.pathname}`;
  return `<a class="btn ghost" style="margin-top:12px" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(x)}">${t('Guardar mi código en WhatsApp')}</a>`;
}
function renderConfirm(el){
  const {p,state}=S.last;
  if(state==='cupo'||state==='rechazado'){   // no se registró: se dice claro y se muestra a quién llamar
    el.innerHTML=`<div class="card done" style="margin-top:12px"><div class="gpsno" role="alert"><b>${t('Este pedido no se registró')}</b><br>${t(state==='cupo'?'Ya hiciste 6 pedidos en 24 horas. Los que enviaste siguen activos.':'No pudimos registrarlo por la app.')}</div><p class="small" style="margin:14px 0">${t('Si necesitás ayuda, llamá ahora.')}</p>${callButtons(p.sector)}</div>`+
      `<h2 class="sub">${t('Contacto directo')}</h2>`+contactsHtml()+`<button class="btn ghost" id="home" style="margin-top:6px">${t('Volver al inicio')}</button>`+footer();
    bindFooter(el); $('#home').onclick=()=>{ S.view='home'; S.F=null; renderAyuda(); window.scrollTo(0,0); }; return; }
  // Nunca decimos que un organismo ya lo tiene: eso sólo lo confirma el equipo al cambiar el estado.
  const st=state==='sent'
    ? `<div class="state ok">${icon('check-circle')}<span>${t(p.type==='pedido'?'Tu pedido quedó registrado en Rescate Paraguay.':'Enviado.')}</span></div>`
    : state==='queued'
    ? `<div class="state q">${icon('hourglass')}<span>${t(navigator.onLine?'Todavía no enviado. Quedó guardado en este teléfono y seguimos intentando.':'Todavía no enviado. Sin conexión: quedó guardado en este teléfono y sale solo cuando vuelva la señal, con la app abierta.')}</span></div>`
    : `<div class="state q">${icon('info')}<span>${t('Quedó guardado sólo en este teléfono.')}</span></div>`;
  let main='';
  if(p.type==='pedido'){
    main=`<div class="eyebrow">${t('Tu código de acceso')}</div>${cajaCodigo(p.codigo)}<p class="small">${t('Guardalo. Con este código y tu WhatsApp ves el estado de tu pedido desde cualquier teléfono. No te enviamos ningún mensaje.')}</p>`+st+
      `<p class="small" style="margin:14px 0">${t('Registrarlo no reemplaza la llamada. Si es urgente, llamá ahora.')}</p>`+callButtons(p.sector)+(state==='sent'?`<div id="ppush"></div>`:'')+
      `<button class="btn ghost" id="seeCase" style="margin-top:12px">${t('Ver mi pedido de rescate')}</button>`+ofertaCuenta()+
      `<p class="small" style="margin-top:8px">${t('Número de pedido')}: ${esc(p.id)}</p>`;
  }else{
    main=`<div class="okc">${icon('check')}</div><h1 style="font-size:28px;margin-bottom:6px">${t('Gracias por ayudar')}</h1>`+
      `<p class="small" style="margin-bottom:16px">${t('Código')} ${esc(p.id)}</p>`+st;
  }
  el.innerHTML=`<div class="card done" style="margin-top:12px">${main}</div>`+
    `<h2 class="sub">${t('Contacto directo')}</h2>`+contactsHtml()+
    `<button class="btn ghost" id="home" style="margin-top:6px">${t('Volver al inicio')}</button>`+footer();
  bindFooter(el);
  avisoPush($('#ppush',el),'pedido'); bindCodigo(el); bindCuenta(el);
  $('#home').onclick=()=>{ S.view='home'; S.F=null; renderAyuda(); window.scrollTo(0,0); };
  const sc=$('#seeCase'); if(sc) sc.onclick=()=>{ S.view='cuenta'; renderAyuda(); window.scrollTo(0,0); };
}
const row=(k,v)=>`<div><span>${esc(k)}</span><span>${esc(v||'—')}</span></div>`;
/* ---------- IndexedDB: fila local ---------- */
let _db=null;
function idb(){
  if(_db) return _db;
  _db=new Promise((res,rej)=>{ if(!('indexedDB' in self)) return rej(new Error('sin IndexedDB'));
    const r=indexedDB.open('sospy',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('queue',{keyPath:'id'});
    r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
  return _db;
}
function tx(mode,fn){ return idb().then(db=>new Promise((res,rej)=>{ const t=db.transaction('queue',mode), s=t.objectStore('queue');
  const out=fn(s); t.oncomplete=()=>res(out&&out.result!==undefined?out.result:undefined); t.onerror=()=>rej(t.error); })); }
async function qPut(p){ try{ await tx('readwrite',s=>s.put(p)); }catch(_){ const q=store.get('q',[]); q.push(p); store.set('q',q); } }
async function qAll(){ let a=[]; try{ a=await tx('readonly',s=>s.getAll()); }catch(_){} return (a||[]).concat(store.get('q',[])); }
async function qDel(id){ try{ await tx('readwrite',s=>s.delete(id)); }catch(_){} store.set('q',store.get('q',[]).filter(x=>x.id!==id)); }

let flushing=null;
async function flush(id){
  if(!API.on()) return 'local';
  if(!navigator.onLine){ bgSync(); return 'queued'; }
  if(!flushing) flushing=(async()=>{
    const sent=[], dup=[], no={};
    for(const p of await qAll()){
      try{ const r=await API.call('submit_record',{p}); await qDel(p.id); sent.push(p.id);
        if(r&&r.token){ const ss=store.get('session',null); if(ss&&ss.id===p.id){ ss.token=r.token; store.set('session',ss); } }
        if(r&&r.hash){ const ss=store.get('session',null); if(ss&&ss.id===p.id){ ss.hash=r.hash; store.set('session',ss); } } }
      catch(e){
        if(e.activo){ // la cuenta ya tiene un pedido abierto: éste no va, y se muestra el otro
          await qDel(p.id); store.set('hist',store.get('hist',[]).filter(h=>h.id!==p.id)); dup.push(p.id);
          const ss=store.get('session',null); if(ss&&ss.id===p.id){ store.set('session',null); await buscarAbierto(); }
          continue; }
        if(e.motivo){ no[p.id]=e.motivo; if(e.motivo==='cupo'){ await qDel(p.id); store.set('hist',store.get('hist',[]).filter(h=>h.id!==p.id)); const ss=store.get('session',null); if(ss&&ss.id===p.id) store.set('session',null); } continue; }
        if(!e.status||e.status>=500) break; }
    }
    markSent(sent); sent.dup=dup; sent.no=no; return sent;
  })().finally(()=>{ flushing=null; });
  const sent=await flushing;
  if(id&&sent.dup.includes(id)) return 'activo';
  if(id&&sent.no[id]) return sent.no[id];
  if(id&&!sent.includes(id)){ bgSync(); return 'queued'; }
  return 'sent';
}
function markSent(ids){
  if(!ids||!ids.length) return;
  store.set('hist',store.get('hist',[]).map(h=>ids.includes(h.id)?Object.assign(h,{sent:true}):h));
  if(S.last&&ids.includes(S.last.p.id)){ S.last.state='sent'; if(S.tab==='ayuda'&&S.view==='confirm') renderAyuda(); }
  else if(S.tab==='ayuda'&&S.view==='home') renderAyuda();
}
async function bgSync(){ try{ const r=await navigator.serviceWorker.ready; if(r.sync) await r.sync.register('sospy-sync'); }catch(_){} }

/* ============================================================
   GUÍA
   ============================================================ */
function renderGuia(){
  const el=$('#t-guia'), done=store.get('kit',[]);
  el.innerHTML=`<div class="head"><a class="back" href="#ayuda">${icon('back')}<span>${t('Volver')}</span></a><h1>${t('Guía')}</h1></div>`+
    `<div class="pc2 vguia"><div><a class="card pdf" href="guia-rescate-paraguay.pdf" download><span class="tx"><b>${t('Descargar la guía en PDF')}</b><span>${t('Kit de emergencia, qué hacer y teléfonos. Para imprimir.')}</span></span>${icon('download')}</a>`+
    `<a class="card pdf" href="#ahora"><span class="tx"><b>${t('Qué hago ahora?')}</b><span>${t('Elegí lo que está pasando y seguí un paso por vez')}</span></span>${icon('chevron')}</a></div><div>`+
    D.GUIDE.map((g,i)=>`<details class="card gd"${i===0?' open':''}><summary>`+
      (g.img?`<img src="${esc(g.img)}" alt="${esc(g.alt||'')}" loading="lazy" decoding="async">`:'')+
      `<span class="hd"><h3>${esc(t(g.t))}</h3>${icon('chevron','chev')}</span></summary>`+
      `<ul>${g.items.map(x=>`<li>${esc(t(x))}</li>`).join('')}</ul>`+(g.credit?`<p class="credit">${esc(g.credit)}</p>`:'')+`</details>`).join('')+
    `<details class="card gd" id="kitcard"><summary>${D.KIT_IMG?`<img src="${esc(D.KIT_IMG.src)}" alt="${esc(D.KIT_IMG.alt)}" loading="lazy">`:''}`+
      `<span class="hd"><h3>${t('Kit de emergencia')} <span class="small" id="kitn"></span></h3>${icon('chevron','chev')}</span></summary>`+
      `<div class="kbar"><i id="kitp"></i></div>`+
      `<div class="kit">${D.KIT.map((k,i)=>`<label><input type="checkbox" data-i="${i}"${done.includes(i)?' checked':''}><span>${esc(t(k))}</span></label>`).join('')}</div>`+
      (D.KIT_IMG&&D.KIT_IMG.credit?`<p class="credit">${esc(D.KIT_IMG.credit)}</p>`:'')+`</details>`+
    installCard()+`<a class="lnk" href="#911" style="padding:4px">${t('Teléfonos de los servicios públicos')}</a></div></div>`+footer();
  bindFooter(el); bindInstall(el);
  const upd=()=>{ const d=store.get('kit',[]); $('#kitn').textContent=`· ${d.length} ${t('de')} ${D.KIT.length}`;
    $('#kitp').style.width=(d.length/D.KIT.length*100)+'%'; };
  $$('.kit input',el).forEach(c=>c.onchange=()=>{ const i=+c.dataset.i; let d=store.get('kit',[]);
    d=c.checked?[...new Set(d.concat(i))]:d.filter(x=>x!==i); store.set('kit',d); upd(); });
  upd();
}
/* ---------- Qué hago ahora?: una situación, un paso por vez. Está en el teléfono: funciona sin conexión ---------- */
function renderAhora(){
  const el=$('#t-ahora'), a=S.ah, X=a&&D.AHORA.find(x=>x.k===a.k), ir=n=>{ S.ah=n; renderAhora(); entrar(el); window.scrollTo(0,0); alTitulo($('.ahp',el)||el); }; calla();
  const head=x=>`<div class="head"><${a?'button':'a href="#ayuda"'} class="back">${icon('back')}<span>${t('Volver')}</span></${a?'button':'a'}><h1>${x}</h1></div>`;
  const llamar=`<a class="btn red" href="tel:${esc(C.emergencyTel)}">${t('Llamar al 911')}</a>`;
  if(!X||(X.ramas&&a.r==null)){
    el.innerHTML=head(t(X?X.pregunta:'Qué está pasando?'))+oir()+
      `<div class="card list ahl">${(X?X.ramas:D.AHORA).map((x,i)=>`<button class="li" data-i="${i}"><span class="tx"><span class="nm">${esc(t(x.t))}</span></span>${icon('chevron','chev')}</button>`).join('')}</div>`+
      llamar+`<p class="small center" style="margin-top:14px">${t('Funciona sin conexión. No reemplaza al 911 ni a lo que te indiquen los rescatistas.')}</p>`;
    $$('[data-i]',el).forEach(b=>b.onclick=()=>{ const i=+b.dataset.i; ir(X?{k:a.k,r:i,i:0}:{k:D.AHORA[i].k,i:0}); });
    if(a) $('.back',el).onclick=()=>ir(null);
    return;
  }
  const P=X.ramas?X.ramas[a.r].pasos:X.pasos, p=P[a.i], ult=a.i===P.length-1, atras=()=>ir(a.i?{...a,i:a.i-1}:X.ramas?{k:a.k,i:0}:null);
  const tel=p.tel&&D.CONTACTS.find(c=>c.tel===p.tel);
  el.innerHTML=head(esc(t(X.t)))+oir()+
    `<div class="card ahp" aria-live="polite"><div class="ahb">${P.map((_,i)=>`<i${i<=a.i?' class="on"':''}></i>`).join('')}</div>`+
      `<p class="small">${t('Paso')} ${a.i+1} ${t('de')} ${P.length}</p><h2>${esc(t(p.h))}</h2><p>${esc(t(p.p))}</p></div>`+
    (tel?`<a class="btn ghost" href="tel:${esc(tel.tel)}" style="margin-bottom:10px">${t('Llamar a')} ${esc(tel.n)} · ${esc(tel.tel)}</a>`:'')+
    (ult?`<button class="btn" id="ahP">${t('Pedir ayuda')}</button><button class="btn ghost" id="ahO" style="margin-top:10px">${t('Elegir otra situación')}</button>`
        :`<button class="btn" id="ahS">${t('Listo, siguiente')}</button>`)+
    `<div style="margin-top:10px">${llamar}</div>`+
    `<p class="fuente">${t('Fuentes:')} ${X.f.map(f=>`<a href="${esc(D.AHORA_F[f][1])}" target="_blank" rel="noopener">${esc(t(D.AHORA_F[f][0]))}</a>`).join(' · ')}</p>`;
  $('.back',el).onclick=atras;
  if(ult){ $('#ahP').onclick=()=>gate('pedido'); $('#ahO').onclick=()=>ir(null); } else $('#ahS').onclick=()=>ir({...a,i:a.i+1});
}
function contactsHtml(list){
  list=list||D.CONTACTS;
  return `<div class="card list">`+list.map(c=>`<a class="li ct" href="tel:${esc(c.tel)}">`+
    (c.logo?`<img class="lg img" src="${esc(c.logo)}" alt="">`:`<span class="lg${c.g==='emerg'?' em':''}">${esc(c.ab)}</span>`)+
    `<span class="tx"><span class="nm">${esc(t(c.n))}</span><span class="sb">${esc(t(c.d))}</span></span>`+
    `<span class="call">${esc(c.show||c.tel)}</span></a>`).join('')+`</div>`;
}

/* ---------- botón de Google (portón y perfil) ---------- */
const gOrigin=()=>(C.googleOrigins||[]).includes(location.origin);
/* Google no deja entrar desde el navegador interno de WhatsApp, Instagram, Facebook, etc. */
const enApp=()=>{ const u=navigator.userAgent; return /FBAN|FBAV|Instagram|WhatsApp|Line\/|TikTok|musical_ly|; wv\)/i.test(u)||(/iPhone|iPad|iPod/.test(u)&&!/Safari\//.test(u)&&!navigator.standalone); };
function gButton(){
  if(enApp()){ const u=location.origin+location.pathname;
    return `<div><p class="small">${t('Google no permite entrar desde esta aplicación. Abrí la página en Chrome o Safari.')}</p>`+
      (/Android/.test(navigator.userAgent)?`<a class="btn sm" href="intent://${esc(u.replace(/^https?:\/\//,''))}#Intent;scheme=https;end">${t('Abrir en el navegador')}</a>`:`<button class="btn sm" id="gcopia" type="button">${t('Copiar el enlace')}</button>`)+`</div>`; }
  if(!gOrigin()) return `<p class="small">${t('El acceso con Google sólo funciona en el sitio oficial.')} <a class="tl" href="${esc((C.googleOrigins||[])[0]||'')}${esc(C.sitio)}">${t('Abrir el sitio oficial')}</a></p>`;
  return `<button class="gbtn" id="gfake" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.7-4.9h-4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.9z"/><path fill="#EA4335" d="M12 4.8c1.7 0 3.3.6 4.5 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>${t('Continuar con Google')}</button>`;
}
function bindGoogle(el){
  const gc=$('#gcopia',el); if(gc) gc.onclick=()=>{ const u=location.origin+location.pathname, ok=()=>{ gc.textContent=t('Enlace copiado'); };
    navigator.clipboard?navigator.clipboard.writeText(u).then(ok,()=>{ gc.textContent=u; }):gc.textContent=u; };
  const gf=$('#gfake',el); if(!gf) return;
  if(S.gReady&&window.google){
    const box=$('#gbtn',el); box.innerHTML='';
    try{ google.accounts.id.renderButton(box,{theme:'outline',size:'large',shape:'pill',text:'continue_with',locale:I.lang(),width:Math.min(320,el.clientWidth-60)}); }
    catch(_){ box.innerHTML=gButton(); }
    return;
  }
  gf.onclick=()=>{ const m=$('#gmsg',el); if(m) m.textContent=t(C.googleClientId?'Cargando Google…':'El acceso con Google se activa cuando el proyecto tenga su cuenta de Google configurada.'); initGoogle(); };
}

/* ---------- términos y privacidad ---------- */
/* la hoja baja antes de cerrarse; si mientras tanto se abrió otra, no se toca */
function bajar(sh,close){
  const hoja=sh.firstElementChild; if(!hoja||sh.classList.contains('sale')) return;
  sh.classList.add('sale'); setTimeout(()=>{ sh.classList.remove('sale'); if(sh.firstElementChild===hoja) close(); },200);
}
function openSheet(html){
  const sh=$('#sheet');
  sh.innerHTML=`<div class="card" role="dialog" aria-modal="true"><div class="grab"></div><button class="x" aria-label="${t('Cerrar')}">${icon('x')}</button>${html}</div>`;
  sh.hidden=false; document.body.style.overflow='hidden';
  const close=()=>{ sh.hidden=true; sh.innerHTML=''; document.body.style.overflow='';
    const bg=$('#burger'); if(bg) bg.setAttribute('aria-expanded','false'); };
  $('.x',sh).onclick=()=>bajar(sh,close); sh.onclick=e=>{ if(e.target===sh) bajar(sh,close); };
  return close;
}
function openTerms(){
  openSheet(`<div class="terms"><div class="eyebrow">Rescate Paraguay</div><h2>${t('Términos de uso y privacidad')}</h2>`+
    D.TERMS.map(([h,x])=>`<h3>${esc(t(h))}</h3><p>${esc(t(x).replace('{dias}',(self.CONFIG||{}).retencionDias||90))}</p>`).join('')+
    `<p class="small" style="margin-top:14px">${t('Última actualización:')} ${esc(D.TERMS_DATE)}</p></div>`);
}
const IG='https://instagram.com/rescate.py', MAIL='resgatepy@opro.ac';
const footer=()=>`<footer class="foot"><div class="fbar"></div>`+
  `<p class="disc">${esc(t(D.DISCLAIMER))}</p>`+
  `<div class="flinks"><button class="lnk" data-terms>${t('Términos y privacidad')}</button>`+
  `<a class="lnk" href="${IG}" target="_blank" rel="noopener">@rescate.py</a>`+
  `<a class="lnk" href="mailto:${MAIL}">${MAIL}</a></div>`+
  `<span>${t('Una iniciativa tecnológica de OPRO')} · ${t('No reemplaza al 911.')}</span></footer>`;
function bindFooter(el){ $$('[data-terms]',el).forEach(b=>b.onclick=openTerms); }

/* ---------- menú (hamburguesa) ---------- */
function openMenu(){
  const me=store.get('me',{}), au=store.get('auth',null), dentro=logged();
  const close=openSheet(
    `<div class="menu">`+
      `<div class="eyebrow">${t('Idioma')}</div>`+
      `<div class="langs">`+I.LANGS.map(([k,n])=>`<button type="button" data-lang="${k}"${k===I.lang()?' class="on"':''}>${esc(n)}</button>`).join('')+`</div>`+
      `<div class="card list minor" style="margin-top:16px">`+
        `<button class="li" data-m="perfil"><span class="tx"><span class="nm">${dentro?t('Mi perfil'):t('Entrar')}</span>`+
          (dentro&&me.nombre?`<span class="sb">${esc(me.nombre)}</span>`:'')+`</span>${icon('chevron','chev')}</button>`+
        `<button class="li" data-m="seguridad"><span class="tx"><span class="nm">${t('Seguridad')}</span></span>${icon('chevron','chev')}</button>`+
        `<button class="li" data-m="guia"><span class="tx"><span class="nm">${t('Guía')}</span></span>${icon('chevron','chev')}</button>`+
        `<button class="li" data-m="red"><span class="tx"><span class="nm">${t('Red de ayuda')}</span></span>${icon('chevron','chev')}</button>`+
        `<button class="li" data-m="aliados"><span class="tx"><span class="nm">${t('Aliados')}</span></span>${icon('chevron','chev')}</button>`+
        `<button class="li" data-m="pedido"><span class="tx"><span class="nm">${t('Mi pedido de rescate')}</span></span>${icon('chevron','chev')}</button>`+
        (standalone()?'':`<button class="li" data-m="install"><span class="tx"><span class="nm">${t('Descargar la app')}</span></span>${icon('chevron','chev')}</button>`)+
        `<button class="li" data-m="terms"><span class="tx"><span class="nm">${t('Términos y privacidad')}</span></span>${icon('chevron','chev')}</button>`+
      `</div>`+
      `<button class="card act" id="mdis" type="button" role="switch" aria-checked="${discreto()}" style="margin-top:12px"><span class="tx"><b>${t('Modo discreto')}: ${t(discreto()?'activado':'desactivado')}</b><span>${t('Oculta tu pedido en la portada y los avisos no dicen de qué se trata.')}</span></span></button>`+
      `<button class="card act" id="mgra" type="button" role="switch" aria-checked="${!!grande()}" style="margin-top:12px"><span class="tx"><b>${t('Letra grande')}: ${t(grande()?'activado':'desactivado')}</b><span>${t('Agranda los textos y los botones, y aumenta el contraste.')}</span></span></button>`+
      `<div class="eyebrow" style="padding-top:18px">${t('Contacto')}</div>`+
      `<div class="card list minor">`+
        `<a class="li" href="${IG}" target="_blank" rel="noopener"><span class="tx"><span class="nm">Instagram</span><span class="sb">@rescate.py</span></span>${icon('chevron','chev')}</a>`+
        `<a class="li" href="mailto:${MAIL}"><span class="tx"><span class="nm">${t('Escribinos')}</span><span class="sb">${MAIL}</span></span>${icon('chevron','chev')}</a>`+
      `</div>`+
      `<p class="disc" style="margin-top:18px">${esc(t(D.DISCLAIMER))}</p>`+
      `<p class="small muted" style="margin-top:8px">${t('Una iniciativa tecnológica de OPRO')} · ${t('No reemplaza al 911.')}</p>`+
    `</div>`);
  const sh=$('#sheet');
  $('#mgra').onclick=()=>{ store.set('grande',!grande()); close(); ponVista(); };
  $('#mdis').onclick=()=>{ store.set('discreto',!discreto()); close(); if(pushOn('pedido')) pushSub('pedido').catch(()=>{}); renderAyuda(); ponSalida(); };
  $$('[data-lang]',sh).forEach(b=>b.onclick=()=>{ I.setLang(b.dataset.lang); close(); relang(); });
  $$('[data-m]',sh).forEach(b=>b.onclick=()=>{ const m=b.dataset.m; close();
    if(m==='perfil'){ S.view='perfil'; S.pf=null; go('ayuda'); renderAyuda(); }
    else if(m==='pedido'){ S.view='cuenta'; go('ayuda'); renderAyuda(); }
    else if(PAGS.includes(m)) go(m);
    else if(m==='install') installApp();
    else if(m==='terms') openTerms();
    window.scrollTo(0,0); });
}
/* cambiar de idioma: se vuelve a dibujar todo, incluida la barra de pestañas */
function relang(){
  if(TB&&TB.relabel) TB.relabel(TABS.map(([id,l])=>t(l)));
  if(S.map&&S.map.relabel) S.map.relabel(t);
  $('#offline').innerHTML=`<span>${t('Sin conexión. Lo que registres se envía después.')}</span>`;
  renderAcct(); route(); renderBadge();
}

/* ---------- localizar a un conocido ---------- */
/* La búsqueda la hace el equipo: acá nunca se ve si alguien pidió ayuda, dónde está ni su número. */
function renderBuscar(el){
  const me=store.get('me',{}), cc0=me.cc!=null?me.cc:'595';
  el.innerHTML=`<div class="bot"><div class="bot-top"><button class="back">${icon('back')}<span>${t('Volver')}</span></button></div>`+
    `<div class="q"><div class="say"><div><h1>${t('Localizar a un conocido')}</h1>`+
    `<p class="small">${t('Contanos a quién buscás. El equipo intenta ubicar a esa persona y le pregunta si quiere que te avisemos. No damos su teléfono ni su ubicación.')}</p></div></div><div id="misb"></div>`+
    `<form id="flo" class="form" novalidate>`+campo('bper','Nombre y apellido de la persona','autocapitalize="words" autocomplete="off" maxlength="120"')+
      campo('btel','Su WhatsApp, si lo sabés','type="tel" inputmode="tel" autocomplete="off" maxlength="20"')+campo('brel','Qué relación tenés con esa persona','maxlength="80" autocomplete="off"')+
      campo('blug','Dónde la viste o hablaste por última vez','maxlength="200" autocomplete="off"')+
      campo('bnom','Tu nombre y apellido',`autocomplete="name" autocapitalize="words" maxlength="120" value="${esc(me.nombre||'')}"`)+
      `<label class="fl"><span>${t('Tu WhatsApp')}</span></label><div class="telrow"><select class="field cc" id="bcc" aria-label="${t('Código de país')}">${D.COUNTRIES.filter(c=>c.cc).map(c=>`<option value="${c.cc}"${c.cc===cc0?' selected':''}>+${c.cc} ${esc(cname(c))}</option>`).join('')}<option value=""${cc0===''?' selected':''}>${t('Otro país')}</option></select>`+
      `<input class="field" id="bmio" type="tel" inputmode="tel" autocomplete="tel" aria-label="${t('Tu WhatsApp')}" value="${esc(me.telIn||'')}"></div><p class="err" id="e-bmio" role="alert"></p>`+
      `<p class="small err" id="e-gen" role="alert"></p><button class="btn" type="submit">${t('Pedir al equipo que la busque')}</button></form>`+
    `<div class="sos" style="margin-top:18px">${t('Si creés que está en peligro, no esperes: llamá al')} <a href="tel:${esc(C.emergencyTel)}">${esc(C.emergencyTel)}</a></div></div></div>`;
  $('.back',el).onclick=()=>{ S.view='home'; renderAyuda(); };
  const v=id=>$('#'+id,el).value.trim(), box=$('#misb');
  $('#flo',el).addEventListener('input',e=>{ const x=$('#e-'+e.target.id,el); if(x) x.textContent=''; });
  const mias=()=>{ if(!API.on()||!API.user()||!navigator.onLine) return; API.call('mis_busquedas').then(l=>{ if(!box.isConnected||!l.length) return;
    box.innerHTML=`<h2 class="sub" style="margin-top:0">${t('Tus búsquedas')}</h2><div class="card list" style="margin-bottom:18px">${l.sort((x,y)=>String(y.createdAt).localeCompare(String(x.createdAt))).map(x=>`<div class="li"><span class="tx"><span class="nm">${esc(x.person)}</span><span class="sb">${t(D.BUSQUEDA[x.status]||D.BUSQUEDA.pending)} · ${esc(cuandoFue(x.updatedAt))}</span>${x.publicNote?`<span class="sb">${esc(x.publicNote)}</span>`:''}</span></div>`).join('')}</div>`; }).catch(()=>{}); };
  enviarForm(el,'#flo',()=>({ bper:v('bper').length>=4?'':'Escribí nombre y apellido.', btel:!v('btel')||digits(v('btel')).length>=8?'':'Poné un número válido.', brel:'', blug:'', bnom:nameOk(v('bnom')), bmio:telOk(v('bmio'),{cc:v('bcc')}) }),
    async()=>{ await API.call('localizar',{id:azar(20,ALFA),persona:v('bper'),personaTel:v('btel')?normTel(v('btel'),'595').tel:null,relacion:v('brel'),lugar:v('blug'),nombre:v('bnom'),tel:normTel(v('bmio'),v('bcc')).tel});
      ['bper','btel','brel','blug'].forEach(k=>{ $('#'+k,el).value=''; }); mias(); window.scrollTo(0,0);
      avisoCuenta('El equipo recibió tu búsqueda','La respuesta aparece en esta misma pantalla. Puede demorar.'); });
  mias();
}
/* El servidor devuelve sólo esto (nunca coordenadas, dirección ni documento):
   { nombre, estado:'recibido'|'derivado'|'en_atencion'|'ayudado', ts, dep, organismo?, situacion? } */
function personRow(p){
  const ok=p.estado==='ayudado', E=ESTADOS[p.estado]||ESTADOS.recibido;
  return `<div class="li"><span class="tx"><span class="nm">${esc(p.nombre)}</span>`+
    `<span class="sb">${t('Pidió ayuda')}${p.situacion?': '+esc(p.situacion):''} · ${esc(ago(p.ts))}${p.dep?' · '+esc(p.dep):''}</span>`+
    (p.organismo?`<span class="sb">${t('Derivado a')} ${esc(p.organismo)}</span>`:'')+`</span>`+
    `<span class="pill" style="background:${ok?'rgba(95,208,138,.15);color:#8ee0ac':'rgba(79,142,247,.14);color:#9dc0ff'}">${esc(t(E.t))}</span></div>`;
}

/* ============================================================
   MI PEDIDO — sesión y estado en tiempo real
   ============================================================ */
const ESTADOS={
  recibido:{t:'Registrado',n:0,h:'Tu pedido está registrado',p:'Todavía no hay nadie asignado. Si es urgente, no esperes: llamá.'},
  derivado:{t:'Avisado a un organismo',n:1,h:'Ya avisamos a un organismo',p:'Mantené el teléfono libre y con batería: te pueden llamar.'},
  en_atencion:{t:'Con alguien a cargo',n:2,h:'Alguien ya se ocupa de tu pedido',p:'Un organismo o un voluntario tomó tu caso y te va a contactar.'},
  ayudado:{t:'Ya recibió ayuda',n:3,h:'Marcado como ayudado',p:'El pedido está cerrado. Si volvés a necesitar ayuda, hacé uno nuevo.'},
  en_revision:{t:'En revisión',n:1,h:'El equipo está revisando tu pedido',p:'Todavía no hay nadie asignado. Si es urgente, no esperes: llamá.'},
  equipo_asignado:{t:'Con un equipo asignado',n:2,h:'Tu pedido tiene un equipo asignado',p:'Mantené el teléfono libre y con batería: te pueden llamar.'},
  en_camino:{t:'En camino',n:2,h:'La ayuda está en camino',p:'Atendé si te llaman. Si la situación empeora, no esperes: llamá al 911.'},
  resuelto:{t:'Resuelto',n:3,h:'Tu pedido figura como resuelto',p:'Si todavía necesitás ayuda, avisanos acá abajo. Si es urgente, llamá al 911.'},
  cerrado:{t:'Cerrado',n:3,h:'Tu pedido está cerrado',p:'Si todavía necesitás ayuda, avisanos acá abajo. Si es urgente, llamá al 911.'}
};
const terminado=e=>['ayudado','resuelto','cerrado'].includes(e);
/* lo que avisó un voluntario. No se promete que llega: si pasan 2 horas sin novedades, el pedido vuelve a la lista */
const VOY_MS=2*3600e3;
const VA={t:'Un voluntario va en camino',n:2,h:'Un voluntario va en camino',p:'Avisó que va a ayudarte y tiene tu número: atendé si te llama. Si la situación empeora, no lo esperes y llamá al 911.'};
const TARDA={t:'Sin novedades del voluntario',n:0,h:'El voluntario todavía no confirmó que llegó',p:'Pasaron más de 2 horas. Otros voluntarios pueden volver a tomar tu pedido. Si es urgente, no esperes: llamá.'};
const VISTO_V={t:'Lo vio un voluntario',n:2,h:'Un voluntario vio tu pedido',p:'Tiene tu número y te puede llamar o escribir. Todavía nadie avisó que va en camino.'};
const vaAlguien=c=>c.estado==='en_atencion'&&c.por==='voy'&&Date.now()-(Date.parse(c.at||c.actualizado)||0)<VOY_MS;
const estadoDe=ss=>porConfirmar(ss)?CONFIRMAR:ss.estado==='en_atencion'&&ss.por==='voy'?(vaAlguien(ss)?VA:TARDA):ss.estado==='en_atencion'&&ss.por==='voluntario'?VISTO_V:ESTADOS[ss.estado]||ESTADOS.recibido;
const CONFIRMAR={t:'Confirmá si ya te ayudaron',n:2,h:'Un voluntario avisó que ya te ayudó',p:'Confirmalo para cerrar el pedido. Si no es así, avisanos y vuelve a la lista.'};
/* pedido hecho desde esta cuenta; con el código también se puede mirar el de otra persona */
const mio=ss=>!!(ss&&(ss.mine||store.get('hist',[]).some(h=>h.id===ss.id)));
const porConfirmar=ss=>mio(ss)&&ss.estado==='ayudado'&&ss.por==='voluntario';
const pedidoAbierto=()=>{ const ss=store.get('session',null); return mio(ss)&&(!terminado(ss.estado)||porConfirmar(ss))?ss:null; };
function sesionDe(p){
  store.set('session',{id:p.id,rid:p.rid,hash:p.hash,estado:p.rid?p.estado:undefined,at:p.rid?p.actualizado:undefined,tel:p.tel,token:null,mine:true,label:(p.sitLabels||[p.sitLabel]).join(', '),ts:p.ts,sector:p.sector,sits:p.sits,
    lugar:[p.ciu,p.dep].filter(Boolean).join(', '),ref:p.ref,ppl:p.ppl});
  renderAcct();
}
function avisoAbierto(){
  S.view='cuenta'; S.F=null; S.flow=''; go('ayuda'); renderAyuda(); window.scrollTo(0,0);
  const close=openSheet(`<div class="cf911"><h2>${t('Ya tenés un pedido abierto')}</h2><p class="small">${t('Mirá primero cómo va. Si la situación empeoró, llamá al 911.')}</p>`+
    `<a class="btn red" href="tel:${esc(C.emergencyTel)}">${t('Llamar al 911')}</a><button class="btn ghost" id="verP" style="margin-top:10px">${t('Ver mi pedido de rescate')}</button>`+
    ((store.get('session',null)||{}).rid?`<button class="lnk" id="otroP" style="margin:12px auto 0;display:flex">${t('Es otra emergencia: hacer otro pedido')}</button>`:'')+`</div>`);
  $('#verP').onclick=close; const o=$('#otroP'); if(o) o.onclick=()=>{ close(); startFlow('pedido'); renderAyuda(); window.scrollTo(0,0); };
}
/* pudo pedir ayuda desde otro teléfono con la misma cuenta */
async function buscarAbierto(){
  if(!API.on()||!API.user()||!navigator.onLine||pedidoAbierto()) return null;
  try{ const p=await API.call('mi_pedido'); if(p&&!pedidoAbierto()&&!(await qAll()).some(x=>x.type==='pedido')) sesionDe(p); return pedidoAbierto(); }catch(_){ return null; }
}
function pedidoCerrado(){
  const nuevo=!!(store.get('session',null)||{}).rid; stopPoll(); store.set('session',null); renderAcct();
  if(S.tab==='ayuda'&&['cuenta','home'].includes(S.view)){ S.view='home'; renderAyuda(); window.scrollTo(0,0); }
  if(discreto()) return;                                     // en modo discreto no aparece solo: se ve en Mis pedidos
  const close=openSheet(`<div class="cf911"><h2>${t('Tu pedido se cerró')}</h2><p class="small">${t('Ya no aparece en las listas. Si volvés a necesitar ayuda, podés hacer uno nuevo.')}</p>${nuevo?`<button class="btn" id="contar">${t('Contar si recibí la ayuda')}</button>`:''}<button class="btn${nuevo?' ghost':''}" id="okC"${nuevo?' style="margin-top:10px"':''}>${t('Entendido')}</button></div>`);
  $('#okC').onclick=close; const c=$('#contar'); if(c) c.onclick=()=>{ close(); S.view='mis'; go('ayuda'); renderAyuda(); window.scrollTo(0,0); };
}
/* guarda el estado que llegó; true si el pedido propio quedó cerrado */
function anotarEstado(cur,r){
  Object.assign(cur,{estado:r.estado,por:r.por||null,at:r.actualizado||new Date().toISOString(),sector:r.sector||cur.sector}); store.set('session',cur);
  if(!mio(cur)||!terminado(r.estado)||r.por==='voluntario') return false;
  API.call('mi_pedido').catch(()=>{});                       // si lo cerró el equipo, libera la cuenta
  pedidoCerrado(); return true;
}
/* pedido hecho en este teléfono que todavía no llegó al servidor */
const unsent=id=>{ const h=store.get('hist',[]).find(x=>x.id===id); return !!(h&&!h.sent); };
/* llamar siempre está primero: 911 y, si corresponde, el organismo del caso */
function callButtons(sector){
  const E=esc(C.emergencyTel), sec=D.SECTORS[sector];
  return `<a class="btn red" href="tel:${E}">${t('Llamar al')} ${E}</a>`+
    (sec&&sec.tel&&sec.tel!==C.emergencyTel?`<a class="btn ghost" href="tel:${esc(sec.tel)}" style="margin-top:10px">${t('Llamar a')} ${esc(sec.ab)} · ${esc(sec.tel)}</a>`:'');
}
const fmtCPF=v=>{ const d=digits(v).slice(0,11);
  return d.replace(/^(\d{3})(\d)/,'$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/,'$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/,'.$1-$2'); };
function stopPoll(){ if(S.poll){ clearInterval(S.poll); S.poll=null; } }
function renderAcct(){
  const b=$('#acct'); if(!b) return; const me=store.get('me',{}), au=store.get('auth',null);
  const logged=!!(au||profileOk(me));
  b.classList.toggle('av',logged);
  b.innerHTML=logged?avatar(me,30):icon('user')+`<span>${t('Entrar')}</span>`;
  b.setAttribute('aria-label',logged?t('Mi perfil'):t('Entrar')); const bm=$('#burger span'); if(bm){ bm.textContent=t('Menú'); $('#burger').setAttribute('aria-label',t('Menú')); } ponVoz();
  b.onclick=()=>{ S.view='perfil'; S.pf=null; go('ayuda'); renderAyuda(); window.scrollTo(0,0); };
}
function avatar(me,size){
  const ini=String(me.nombre||'').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase();
  return me.foto?`<img class="avt" src="${esc(me.foto)}" alt="" style="width:${size}px;height:${size}px">`
    :`<span class="avt ini" style="width:${size}px;height:${size}px;font-size:${Math.round(size*.4)}px">${esc(ini)||icon('user')}</span>`;
}
function sessionCard(){
  const ss=store.get('session',null); if(!ss||discreto()) return '';   // en modo discreto se llega por Mis pedidos
  const E=estadoDe(ss);
  return `<button class="card act mine" data-f="cuenta">`+
    `<span class="tx"><b>${t('Tu pedido de rescate')}</b><span>${esc(ss.id)} · ${esc(t(unsent(ss.id)?'Todavía sin enviar':E.t))}${ss.at?' · '+esc(ago(ss.at)):''}</span></span>${icon('chevron','chev')}</button>`;
}
async function fetchStatus(ss){
  if(!API.on()) return null;
  if(ss.rid||ss.hash) return API.call('estado_por_codigo',{hash:ss.hash,tel:ss.tel,codigo:ss.codigo}).then(r=>{ const c=store.get('session',null); if(c&&c.id===ss.id){ c.nota=r.nota; if(!c.hash) c.hash=r.hash; store.set('session',c); } return r; },e=>{ if(e.status===404) return null; throw e; });
  return API.call('case_status',{id:ss.id,tel:ss.tel,token:ss.token});
}
/* en el inicio, la tarjeta de tu pedido también se pone al día */
async function refrescarMio(){
  const ss=store.get('session',null);
  if(document.hidden||S.tab!=='ayuda'||S.view!=='home'||!ss||!API.on()||!navigator.onLine||unsent(ss.id)||Date.now()-(S.mioT||0)<50e3) return;
  S.mioT=Date.now();
  try{ const antes=estadoDe(ss), r=await fetchStatus(ss), cur=store.get('session',null);
    if(r&&cur&&cur.id===ss.id&&!anotarEstado(cur,r)&&estadoDe(cur)!==antes&&S.tab==='ayuda'&&S.view==='home') renderAyuda(); }catch(_){}
}
setInterval(refrescarMio,60e3); setTimeout(pushRenovar,8e3);
function renderCodigo(el){
  const top=`<div class="bot"><div class="bot-top"><button class="back">${icon('back')}<span>${t('Volver')}</span></button></div><div class="q">`;
    const me=store.get('me',{}), F=S.L||(S.L={id:'',tel:me.telIn||'',cc:me.cc!=null?me.cc:'595'});
    const ccs=D.COUNTRIES.filter(c=>c.cc).map(c=>`<option value="${c.cc}"${F.cc===c.cc?' selected':''}>+${c.cc} ${esc(c.n)}</option>`).join('')+
      `<option value=""${F.cc===''?' selected':''}>${t('Otro país')}</option>`;
    el.innerHTML=top+`<div class="say"><div><h1>${t('Entrar a mi pedido')}</h1>`+
      `<p class="small">${t('Con el WhatsApp que usaste y el código que te dimos al enviar.')}</p></div></div>`+
      `<div class="telrow"><select class="field cc" id="cc" aria-label="${t('Código de país')}">${ccs}</select>`+
      `<input class="field" id="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="WhatsApp" value="${esc(F.tel)}"></div>`+
      `<input class="field" id="code" autocapitalize="characters" autocomplete="off" placeholder="PY-XXXXX-XXXX-XXXX" value="${esc(F.id)}" style="margin-top:10px">`+
      `<div class="err" id="err"></div><button class="btn" id="go" style="margin-top:6px">${t('Ver el estado')}</button>`+
      `<p class="small center" style="margin-top:16px">${t('Si perdiste el código y no guardaste tu cuenta con un correo, no podemos mostrarte el pedido por acá: el nombre o el teléfono no prueban quién sos. Escribile al equipo.')}</p></div></div>`;
    $('.back',el).onclick=()=>{ S.view='home'; renderAyuda(); };
    const err=$('#err');
    $('#cc').onchange=e=>F.cc=e.target.value; $('#tel').oninput=e=>F.tel=e.target.value;
    $('#code').oninput=e=>{ F.id=e.target.value.toUpperCase(); };
    $('#go').onclick=async()=>{
      const m=telOk(F.tel,F), largo=API.codigo(F.id), corto=F.id.trim().replace(/^PY-?/i,'PY-').replace(/\s+/g,'');   // corto: pedidos anteriores a la fase 1
      if(!largo&&!/^PY-[A-Z0-9]{5}$/.test(corto)){ err.textContent=t('Revisá el código: tiene la forma PY-XXXXX-XXXX-XXXX.'); return; }
      if(m){ err.textContent=t(m); return; }
      if(!navigator.onLine||!API.on()){ err.textContent=t('Necesitás conexión para ver el estado.'); return; }
      const nt=normTel(F.tel,F.cc), b=$('#go'); b.disabled=true; b.textContent=t('Buscando…');
      try{
        if(largo){ S.consulta=await API.call('estado_por_codigo',{tel:nt.tel,codigo:largo}); S.L=null; renderConsulta(el); return; }
        const r=await API.call('case_login',{id:corto,tel:nt.tel}); if(!r||!r.token) throw {status:404};
        store.set('session',{id:corto,tel:nt.tel,token:r.token,label:r.situacion||'',ts:r.ts,estado:r.estado,at:r.actualizado});
        S.L=null; renderAcct(); S.view='cuenta'; renderAyuda();
      }catch(e){ b.disabled=false; b.textContent=t('Ver el estado');
        err.textContent=t(e&&e.status===404?'No encontramos un pedido con esos datos. Revisá el número y el código.':'No pudimos entrar ahora. Probá de nuevo.'); }
    };
}
const cuandoFue=d=>new Date(d).toLocaleString({es:'es-PY',pt:'pt-BR',en:'en-GB'}[I.lang()],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
/* con WhatsApp y código se ve sólo número, estado, nota y fecha */
function renderConsulta(el){
  const r=S.consulta, E=ESTADOS[r.estado]||ESTADOS.recibido;
  el.innerHTML=`<div class="bot"><div class="bot-top"><button class="back">${icon('back')}<span>${t('Volver')}</span></button></div><div class="q">`+
    `<div class="resc ${E.n===3?'fin':'n'+E.n}"><div class="rk">${t('Pedido de rescate')} · ${esc(r.protocolo)}</div><h1>${t(E.t)}</h1>${r.nota?`<p>${esc(r.nota)}</p>`:''}<p class="rl">${t('Último cambio:')} ${esc(cuandoFue(r.actualizado))}</p></div>`+
    `<a class="btn red" href="tel:${esc(C.emergencyTel)}" style="margin-top:14px">${t('Si es urgente, llamá al 911')}</a><button class="btn ghost" id="otraC" style="margin-top:10px">${t('Actualizar')}</button></div></div>`;
  $('.back',el).onclick=()=>{ S.consulta=null; S.view='home'; renderAyuda(); };
  const b=$('#otraC'); b.onclick=async()=>{ b.disabled=true; try{ S.consulta=await API.call('estado_por_codigo',{hash:r.hash}); }catch(_){} renderConsulta(el); };
}
/* ---------- Mis pedidos ---------- */
async function renderMis(el){
  el.innerHTML=`<div class="head"><button class="back">${icon('back')}<span>${t('Volver')}</span></button><h1>${t('Mis pedidos')}</h1></div><div id="mlist"><p class="small center">${t('Cargando…')}</p></div>`+
    `<div id="mcta">${ofertaCuenta()}${guardada()?'':`<button class="btn ghost" data-entrar style="margin-top:8px">${t('Entrar a mi cuenta')}</button>`}<button class="btn ghost" id="mcod" style="margin-top:8px">${t('Entrar a mi pedido con código')}</button></div>`+footer();
  bindFooter(el); bindCuenta(el);
  $('.back',el).onclick=()=>{ S.view='home'; renderAyuda(); }; $('#mcod').onclick=()=>{ S.view='codigo'; renderAyuda(); window.scrollTo(0,0); };
  const box=$('#mlist'), info=x=>{ box.innerHTML=`<div class="state q">${icon('info')}<span>${t(x)}</span></div>`; };
  const cola=(await qAll()).filter(x=>x.type==='pedido');
  let l=[]; if(API.on()&&API.user()){ try{ l=await API.call('mis_solicitudes'); }catch(_){ if(box.isConnected&&!cola.length){ info('No pudimos cargar tus pedidos. Probá de nuevo.'); return; } } }
  if(!box.isConnected) return;
  const ss=store.get('session',null); l=cola.filter(x=>!l.some(y=>y.id===x.id)).map(x=>Object.assign({},x,{sin:true})).concat(l);
  if(ss&&!ss.rid&&mio(ss)&&!l.some(x=>x.id===ss.id)) l.unshift({id:ss.id,viejo:true,estado:ss.estado,ts:ss.ts,sitLabels:[ss.label]});
  if(!l.length){ info('Todavía no hiciste ningún pedido con esta cuenta.'); return; }
  box.innerHTML=`<div class="card list">`+l.map((p,i)=>`<button class="li" data-i="${i}"><span class="tx"><span class="nm">${esc((p.sits||[]).map(k=>{ const f=D.SITS.find(x=>x.k===k); return f?t(f.t):''; }).filter(Boolean).join(', ')||(p.sitLabels||[]).join(', ')||p.id)}</span>`+
    `<span class="sb">${esc(p.id)} · ${esc(p.ts?cuandoFue(p.ts):'')}</span></span><span class="pill">${t(p.sin?'Todavía sin enviar':(ESTADOS[p.estado]||ESTADOS.recibido).t)}</span></button>`).join('')+`</div>`;
  $$('[data-i]',box).forEach(b=>b.onclick=()=>{ const p=l[+b.dataset.i]; if(p.sin||p.viejo){ S.view='cuenta'; renderAyuda(); } else { S.detalle=p; renderDetalle(el); } window.scrollTo(0,0); });
}
/* la persona cuenta si recibió la ayuda. El estado lo cambia el equipo, que ve esto primero. */
async function pintarOpinion(box,p){
  if(!box||!p.rid||p.estado==='recibido') return; let o=null; try{ o=await API.call('opinion',{rid:p.rid}); }catch(_){ return; } if(!box.isConnected) return;
  const fin=['resuelto','cerrado'].includes(p.estado), estrellas=n=>`<div class="estr" role="radiogroup" aria-label="${t('Cómo te trataron?')}">${[1,2,3,4,5].map(i=>`<button type="button" role="radio" aria-checked="${i===n}" aria-label="${i} ${t('de 5')}" data-n="${i}" class="${i<=n?'on':''}">${i}</button>`).join('')}</div>`;
  const den=`<button class="lnk" data-den style="margin:12px auto 0;display:flex">${t('Denunciar a quien vino a ayudar')}</button>`;
  if(!o) box.innerHTML=`<h2 class="sub">${t('Recibiste la ayuda?')}</h2><div class="card"><button class="btn green" data-si>${t('Sí, ya me ayudaron')}</button><button class="btn ghost" data-no style="margin-top:10px">${t(fin?'No, quiero que lo reabran':'No, todavía necesito ayuda')}</button></div>`+den;
  else if(o.received) box.innerHTML=`<h2 class="sub">${t('Confirmaste que recibiste la ayuda')}</h2><div class="card form"><p class="small">${t('Cómo te trataron? Del 1 al 5. Es opcional.')}</p>${estrellas(o.rating||0)}<input class="field" id="opc" maxlength="300" placeholder="${t('Comentario, si querés')}" aria-label="${t('Comentario, si querés')}" value="${esc(o.comment||'')}"><button class="btn sm" data-ok style="margin-top:10px">${t('Guardar')}</button><button class="lnk" data-no style="margin-top:12px">${t('Todavía necesito ayuda')}</button></div>`+den;
  else box.innerHTML=`<div class="gpsno" style="margin-top:14px"><b>${t('Avisaste que todavía necesitás ayuda')}</b><br>${t('El equipo lo ve primero en su lista. Si es urgente, llamá al 911.')}</div><button class="btn ghost" data-si style="margin-top:10px">${t('Ya me ayudaron')}</button>`+den;
  box.insertAdjacentHTML('beforeend',`<p class="small center err" role="status" data-msg></p>`);
  let n=o&&o.rating||0; $$('[data-n]',box).forEach(b=>b.onclick=()=>{ n=+b.dataset.n; $$('[data-n]',box).forEach(x=>{ x.classList.toggle('on',+x.dataset.n<=n); x.setAttribute('aria-checked',+x.dataset.n===n); }); });
  const manda=async(b,recibida)=>{ b.disabled=true; const c=$('#opc',box); try{ await API.call('opinar',{rid:p.rid,recibida,nota:recibida?n:null,comentario:recibida&&c?c.value.trim():''}); await pintarOpinion(box,p); }catch(_){ b.disabled=false; $('[data-msg]',box).textContent=t('No pudimos avisar ahora. Probá de nuevo.'); } };
  [['[data-si]',true],['[data-ok]',true],['[data-no]',false]].forEach(([q,v])=>{ const b=$(q,box); if(b) b.onclick=()=>manda(b,v); });
  $('[data-den]',box).onclick=()=>hojaDenuncia('ayudante',p.rid);
}
function hojaDenuncia(tipo,rid){
  const cerrar=openSheet(`<div class="cf911 cuenta"><h2>${t(tipo==='pedido'?'Denunciar este pedido':'Denunciar a quien vino a ayudar')}</h2><p class="small">${t('La denuncia la lee sólo el administrador. Si estás en peligro, llamá al 911.')}</p>`+
    `<div class="opts" style="margin:14px 0">${D.DENUNCIAS[tipo].map(o=>`<button type="button" class="opt" data-v="${o[0]}" aria-pressed="false"><span class="tx">${esc(t(o[1]))}</span></button>`).join('')}</div>`+
    `<input class="field" id="dtx" maxlength="500" placeholder="${t('Contá qué pasó')}" aria-label="${t('Contá qué pasó')}"><p class="err" id="derr" role="alert"></p><button class="btn" id="dgo" disabled>${t('Enviar denuncia')}</button></div>`);
  const sh=$('#sheet'); let m=''; $$('.opt',sh).forEach(b=>b.onclick=()=>{ m=b.dataset.v; $$('.opt',sh).forEach(x=>{ x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',x===b); }); $('#dgo').disabled=false; });
  $('#dgo').onclick=async()=>{ const b=$('#dgo'); b.disabled=true; try{ await API.call('denunciar',{rid,tipo,motivo:m,texto:$('#dtx').value.trim()}); cerrar(); avisoCuenta('Recibimos tu denuncia','El administrador la va a revisar.'); }catch(_){ if(b.isConnected){ b.disabled=false; $('#derr').textContent=t('No pudimos enviarla. Probá de nuevo.'); } } };
}
async function renderDetalle(el){
  const p=S.detalle, E=ESTADOS[p.estado]||ESTADOS.recibido;
  el.innerHTML=`<div class="bot"><div class="bot-top"><button class="back">${icon('back')}<span>${t('Volver')}</span></button></div><div class="q">`+
    `<div class="resc ${E.n===3?'fin':'n'+E.n}"><div class="rk">${t('Pedido de rescate')} · ${esc(p.id)}</div><h1>${t(E.h)}</h1><p>${t(E.p)}</p></div>`+(E.n===3?'':callButtons(p.sector))+`<div id="opi"></div>`+
    `<h2 class="sub">${t('Cómo fue avanzando')}</h2><div class="card list" id="linea"><p class="small center">${t('Cargando…')}</p></div>`+
    `<h2 class="sub">${t('Lo que informaste')}</h2><div class="card rv">${row(t('Situación'),(p.sits||[]).map(k=>{ const f=D.SITS.find(x=>x.k===k); return f?t(f.t):''; }).filter(Boolean).join(', '))}${row(t('Lugar'),[p.ciu,p.dep].filter(Boolean).join(', '))}${row(t('Personas'),String(p.ppl))}</div></div></div>`;
  $('.back',el).onclick=()=>renderMis(el);
  pintarOpinion($('#opi',el),p); await pintarLinea($('#linea'),p.rid,p.ts);
}
async function pintarLinea(box,rid,ts){
  if(!box) return; let h=[]; try{ h=await API.call('linea_de_tiempo',{rid}); }catch(_){ if(box.isConnected) box.innerHTML=`<p class="small center">${t('No pudimos cargar los cambios.')}</p>`; return; }
  if(!box.isConnected) return;
  box.innerHTML=h.concat([{estado:'recibido',nota:'',ts}]).map(x=>`<div class="li"><span class="tx"><span class="nm">${t((ESTADOS[x.estado]||ESTADOS.recibido).t)}</span>${x.nota?`<span class="sb">${esc(x.nota)}</span>`:''}<span class="sb">${esc(x.ts?cuandoFue(x.ts):'')}</span></span></div>`).join('');
}
function renderCuenta(el){
  const ss=store.get('session',null);
  const top=`<div class="bot"><div class="bot-top"><button class="back">${icon('back')}<span>${t('Volver')}</span></button></div><div class="q">`;
  if(!ss){ S.view='codigo'; return renderCodigo(el); }
  const off=unsent(ss.id), conf=porConfirmar(ss), E=estadoDe(ss), fin=E.n===3;
  const sits=(ss.sits||[]).map(k=>{ const f=D.SITS.find(x=>x.k===k); return f?t(f.t):''; }).filter(Boolean).join(', ')||ss.label;
  const agua=(ss.sits||[]).some(k=>k==='inundada');
  const cuando=d=>new Date(d).toLocaleString({es:'es-PY',pt:'pt-BR',en:'en-GB'}[I.lang()],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  el.innerHTML=top+
    `<div class="resc ${fin?'fin':off?'off':'n'+E.n}"><div class="rk">${t('Pedido de rescate')} · ${esc(ss.id)}</div>`+
      `<h1>${t(off?'Tu pedido todavía no se envió':E.h)}</h1><p>${t(off?'Está guardado en este teléfono y se envía solo. Mientras tanto, llamá.':E.p)}</p>`+
      (ss.nota?`<p>${esc(ss.nota)}</p>`:'')+`<p class="rl" id="live" role="status"></p></div>`+
    (conf?`<button class="btn green" id="confY" style="margin-top:12px">${t('Sí, ya me ayudaron')}</button><button class="btn ghost" id="confN" style="margin:10px 0 14px">${t('No, todavía necesito ayuda')}</button>`:'')+
    (fin?'':callButtons(ss.sector))+(fin||off||!mio(ss)?'':`<div id="ppush"></div>`)+
    `<h2 class="sub">${t('Lo que informaste')}</h2><div class="card rv">`+
      (sits?row(t('Situación'),sits):'')+(ss.lugar?row(t('Lugar'),ss.lugar):'')+(ss.ref?row(t('Referencia'),ss.ref):'')+
      (ss.ppl?row(t('Personas'),String(ss.ppl)):'')+(ss.ts?row(t('Registrado'),cuando(ss.ts)):'')+`</div>`+
    (fin||!agua?'':`<h2 class="sub">${t('Mientras esperás')}</h2><div class="card"><ul class="tips">`+
      D.GUIDE.find(g=>g.k==='durante').items.slice(0,4).map(x=>`<li>${esc(t(x))}</li>`).join('')+`</ul></div>`)+
    (ss.rid&&!off?`<div id="opi"></div>`:'')+(ss.rid&&!off?`<h2 class="sub">${t('Cómo fue avanzando')}</h2><div class="card list" id="linea"></div>`:'')+
    (ss.codigo?`<h2 class="sub">${t('Tu código de acceso')}</h2><div class="card done">${cajaCodigo(ss.codigo)}</div>`:ss.rid||fin?'':waCodigo(ss.id))+(ss.rid?ofertaCuenta():'')+
    (fin||conf||(ss.rid&&!off)?'':`<button class="btn green" id="helped" style="margin-top:14px">${t('Ya me ayudaron')}</button>`)+
    `<button class="lnk" id="out" style="margin:12px auto 0;display:flex">${t('Salir de este teléfono')}</button></div></div>`;
  avisoPush($('#ppush',el),'pedido'); bindCodigo(el); bindCuenta(el); if(ss.rid&&!off&&API.user()&&mio(ss)) pintarOpinion($('#opi',el),ss); if(ss.rid&&!off&&API.user()) pintarLinea($('#linea',el),ss.rid,ss.ts);
  $('.back',el).onclick=()=>{ stopPoll(); S.view='home'; renderAyuda(); };
  const live=$('#live');
  const tick=async()=>{
    if(!API.on()){ const h=store.get('hist',[]).find(x=>x.id===ss.id);
      live.textContent=t(h&&!h.sent?'Guardado en este teléfono. Se actualiza cuando la app esté conectada al sistema de los organismos.':'Se actualiza cuando la app esté conectada al sistema de los organismos.'); return; }
    if(!navigator.onLine){ live.textContent=t('Sin conexión. Mostramos el último estado.'); return; }
    if(unsent(ss.id)){ await flush(ss.id); if(!unsent(ss.id)&&el.contains(live)){ renderCuenta(el); return; } if(unsent(ss.id)) return; }
    try{ const r=await fetchStatus(ss);
      if(!r){ live.textContent=t('No encontramos este pedido en el sistema. Si seguís en peligro, llamá al 911.'); return; }
      const cur=store.get('session',null); if(!cur||cur.id!==ss.id) return;
      if(anotarEstado(cur,r)) return;
      if(estadoDe(cur)!==E){ renderCuenta(el); return; }
      live.innerHTML=`<span class="dotlive"></span>${t('Último cambio:')} ${esc(ago(cur.at))}`;
    }catch(_){ live.textContent=t('No pudimos actualizar. Reintentamos en unos segundos.'); }
  };
  stopPoll(); tick(); S.poll=setInterval(tick,20000);
  const h=$('#helped'); if(h) h.onclick=()=>{
    // cerrar un pedido no se puede deshacer: se confirma
    const close=openSheet(`<div class="cf911"><h2>${t('Ya te ayudaron?')}</h2><p class="small">${t('Cerramos el pedido, sale de las listas y dejan de buscarte. Confirmá sólo si todos están bien.')}</p>`+
      `<button class="btn" id="safeY">${t('Sí, ya me ayudaron')}</button><button class="btn ghost" id="safeN" style="margin-top:10px">${t('No, todavía necesito ayuda')}</button></div>`);
    $('#safeN').onclick=close; $('#safeY').onclick=()=>{ close(); safe(); }; };
  const safe=async()=>{
    const cur=store.get('session',null);
    if(unsent(cur.id)&&flushing) await flushing.catch(()=>{});
    if(unsent(cur.id)){ await qDel(cur.id); pedidoCerrado(); return; }      // nunca salió del teléfono
    if(API.on()){ try{ await API.call('mark_helped',{id:cur.id,tel:cur.tel,token:cur.token,por:'persona'}); }catch(_){ live.textContent=t('No pudimos avisar ahora. Probá de nuevo.'); return; } }
    pedidoCerrado(); };
  const cy=$('#confY'); if(cy){ cy.onclick=()=>{ cy.disabled=true; safe().finally(()=>{ cy.disabled=false; }); };
    $('#confN').onclick=async()=>{ const cur=store.get('session',null);
      try{ await API.call('reopen',{id:cur.id,tel:cur.tel}); }catch(_){ live.textContent=t('No pudimos avisar ahora. Probá de nuevo.'); return; }
      Object.assign(cur,{estado:'recibido',por:'persona',at:new Date().toISOString()}); store.set('session',cur); renderCuenta(el); }; }
  $('#out').onclick=()=>{ stopPoll(); store.set('session',null); renderAcct(); S.view='home'; renderAyuda(); };
}

/* ============================================================
   QUIERO AYUDAR — pedidos por región
   Cualquiera con Google ve la versión pública (sin nombre ni contacto). Quien el equipo aprobó ve los pedidos de
   quienes aceptaron que los contacten, y el contacto recién al tocar "Ver contacto", que antes queda registrado.
   La aprobación vive en helpers/{uid} y la controlan las reglas; lo guardado acá es sólo para la pantalla.
   ============================================================ */
const ayudante=()=>{ const a=store.get('ayudante',null), u=API.on()&&API.user(); return a&&u&&a.uid===u.uid?a:null; };
const aprobado=()=>{ const a=ayudante(); return !!a&&a.status==='approved'&&conGoogle(); };
function guardarAyudante(h){ store.set('ayudante',h?{uid:h.uid,status:h.status,money:h.moneyApprovalStatus,nota:h.publicNote||'',nombre:h.displayName,ts:h.updatedAt}:null); S.ayLeido=true; if(!h||h.status!=='approved') S.contactos={}; }
const AY={ incomplete:['Falta completar tu registro','Completá los datos que faltan y volvé a enviarlo.','q'],
  pending_review:['Tu registro está en revisión','El equipo revisa tus datos. Cuando te aprueben, vas a poder ver los contactos desde acá.','q'],
  needs_info:['Necesitamos más información','Corregí tus datos y volvé a enviarlos.','q'],
  approved:['Tu registro está aprobado','Ya podés ver el contacto de quien pidió ayuda. Cada vez que abrís uno queda registrado.','ok'],
  rejected:['Tu registro no fue aprobado','Con esta cuenta no podés ver contactos.','q'],
  suspended:['Tu registro está suspendido','Por ahora no podés ver contactos.','q'] };
const AYD={pending:'Ayuda con dinero: en revisión',approved:'Ayuda con dinero: aprobada',rejected:'Ayuda con dinero: no aprobada'};
function tarjetaAyudante(a){
  const x=AY[a.status]||AY.pending_review, ed=['incomplete','needs_info','pending_review','approved'].includes(a.status), falta=['incomplete','needs_info'].includes(a.status);
  return `<div class="card ayest"><div class="state ${x[2]}">${icon(x[2]==='ok'?'check-circle':'info')}<b>${t(x[0])}</b></div><p class="small">${t(x[1])}</p>`+
    (a.nota?`<p class="small"><b>${t('Mensaje del equipo')}:</b> ${esc(a.nota)}</p>`:'')+
    (AYD[a.money]?`<p class="small"><b>${t(AYD[a.money])}.</b> ${t('No transfieras a cuentas personales. Esperá a que el equipo te confirme el canal oficial.')}</p>`:'')+
    (falta?`<button class="btn sm" data-edit>${t('Corregir y volver a enviar')}</button>`:ed?`<button class="lnk" data-edit>${t('Editar mis datos')}</button>`:'')+`</div>`;
}
/* vuelve a armar el formulario con lo que ya había enviado */
async function editarAyudante(b){
  b.disabled=true; const tx=b.textContent; b.textContent=t('Cargando…');
  try{ const {h,i}=await API.call('ayudante_datos'), d=h.donation||{}, o=h.offer||{}, emp=h.personType==='con_ruc', id=i||{};
    const tel=n=>{ const m=D.COUNTRIES.filter(c=>c.cc&&String(n||'').startsWith(c.cc)).sort((x,y)=>y.cc.length-x.cc.length)[0], cc=m?m.cc:''; return [cc,n?(cc==='595'?'0':'')+String(n).slice(cc.length):'']; };
    const [cc,t1]=tel(h.whatsapp), [cc2,t2]=tel(id.corporatePhone), si=v=>v==null?'':v?'si':'no';
    startFlow('ayudar',Object.assign({antes:h.status,tipoP:h.personType,conRuc:si(h.hasRuc),ruc:h.ruc||'',cc,tel:t1,dep:D.slug(h.department||''),ciu:h.city,ayudas:h.helpTypes||[],dispo:h.availability||'',recursos:h.resources||[],desc:h.description||'',
      dinero:si(h.willDonateMoney),moneda:d.currency||'',monto:d.amountRange||'',frec:d.frequency||'',metodo:d.methodIntent||'',recibo:si(d.wantsReceipt),publico:si(d.publicRecognition),aliado:si(h.wantsPublicAlly),aliNombre:h.allyName||'',
      ofQue:o.what||'',ofCant:o.quantity||'',ofEntrega:o.delivery||'',ofZona:o.coverage||''},
      emp?{razon:h.displayName,fantasia:h.tradeName||'',orgTipo:h.orgType||'',rubro:h.activity||'',repNombre:id.fullName||'',repCi:id.docNumber||'',repCargo:id.representativeRole||'',telCorp:t2,ccCorp:cc2||'595',dir:id.address||''}
        :{nombre:id.fullName||h.displayName,nac:id.nationality==='extranjera'?'EX':'PY',pais:id.country||'PY',doctipo:id.docType||'ci',ci:id.docNumber||'',oficio:id.profession||''}));
    renderAyuda(); window.scrollTo(0,0);
  }catch(_){ if(b.isConnected){ b.disabled=false; b.textContent=tx; } alertBox(t('No pudimos cargar tus datos. Probá de nuevo.')); }
}
function renderVoluntario(el){
  if(!conGoogle()){ gate('ayudar'); return; }
  const a=ayudante(), dep=store.get('volDep','');
  el.innerHTML=`<div class="head"><button class="back">${icon('back')}<span>${t('Volver')}</span></button><h1>${t('Quiero ayudar')}</h1></div>`+
    `<div class="pc2 vvol"><div><div id="vest">${a?tarjetaAyudante(a):''}</div>`+
    `<label class="fl pick" style="margin-top:14px"><span>${t('Región')}</span><select class="field" id="vdep"><option value="">${t('Elegí una región')}</option>${depOpts().map(o=>`<option value="${esc(o[0])}"${o[0]===dep?' selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`+
    `<div id="vpush"></div></div><div><div id="vlist" style="margin-top:14px"></div>`+
    `<p class="small center" style="margin-top:16px">${t('Si hay peligro de vida, llamá al 911. Esos pedidos no aparecen en esta lista.')}</p></div></div>`+footer();
  bindFooter(el);
  $('.back',el).onclick=()=>{ S.view='home'; renderAyuda(); };
  $('#vdep').onchange=e=>{ store.set('volDep',e.target.value); loadCases(); };
  const ed=$('[data-edit]',el); if(ed) ed.onclick=()=>editarAyudante(ed);
  if(S.ayLeido){ loadCases(); return; }
  // el estado se mira en el servidor cada vez que entra: la aprobación pudo cambiar
  const box=$('#vlist'); box.innerHTML=`<p class="small center">${t('Cargando…')}</p>`;
  API.call('ayudante').then(h=>{ if(S.view!=='ayudar') return; guardarAyudante(h); if(!h) startFlow('ayudar'); renderAyuda(); },
    ()=>{ if(S.view!=='ayudar'||!box.isConnected) return; if(a){ S.ayLeido=true; loadCases(); return; }
      box.innerHTML=`<div class="state q">${icon('wifi-off')}<span>${t('No pudimos cargar tu registro. Revisá la conexión.')}</span></div><button class="btn sm ghost" id="vre">${t('Probar de nuevo')}</button>`; $('#vre').onclick=()=>renderAyuda(); });
}
async function loadCases(){
  const box=$('#vlist'), dep=store.get('volDep',''); if(!box) return;
  avisoPush($('#vpush'),dep&&aprobado()?'voluntario':null,dep);
  if(!dep){ box.innerHTML=''; return; }
  if(!API.on()){ box.innerHTML=`<div class="state q">${icon('info')}<span>${t('La lista de pedidos se activa cuando la app esté conectada al sistema de los organismos.')}</span></div>`; return; }
  if(!navigator.onLine){ box.innerHTML=`<div class="state q">${icon('wifi-off')}<span>${t('Necesitás conexión para ver los pedidos.')}</span></div>`; return; }
  box.innerHTML=`<p class="small center">${t('Cargando…')}</p>`;
  try{ const list=(await API.call(aprobado()?'pedidos_ayudante':'pedidos_publicos',{dep:depName(dep)}))||[];
    const orden=c=>esMia(c)||c.mio?0:vaAlguien(c)||(c.estado==='en_atencion'&&c.por==='organismo')?2:1;
    S.cases=list.sort((a,b)=>orden(a)-orden(b));
    box.innerHTML=list.length?list.map(caseCard).join(''):aprobado()?`<div class="state ok">${icon('check-circle')}<span>${t('No hay pedidos abiertos en')} ${esc(depName(dep))}.</span></div>`:`<div class="state q">${icon('info')}<span>${t('Todavía no hay pedidos publicados por el equipo en')} ${esc(depName(dep))}.</span></div>`;
    $$('[data-denp]',box).forEach(b=>b.onclick=()=>hojaDenuncia('pedido',b.dataset.denp));
    $$('[data-ver]',box).forEach(b=>b.onclick=()=>verContacto(b.dataset.ver,b));
    $$('[data-voy]',box).forEach(b=>b.onclick=()=>confirmarVoy(b.dataset.voy));
    $$('[data-novoy]',box).forEach(b=>b.onclick=()=>noVoy(b.dataset.novoy));
    $$('[data-contact]',box).forEach(b=>b.onclick=()=>contactCase(b.dataset.contact));
    $$('[data-helped]',box).forEach(b=>b.onclick=()=>helpedCase(b.dataset.helped));
  }catch(_){ box.innerHTML=`<div class="state q">${icon('info')}<span>${t('No pudimos cargar los pedidos. Probá de nuevo en unos minutos.')}</span></div>`; }
}
function caseCard(c){
  if(c.nuevo||c.publico) return tarjetaPedido(c);
  const k=store.get('contacted',{})[c.id], mia=esMia(c);
  const org=c.estado==='en_atencion'&&c.por==='organismo', otro=!mia&&vaAlguien(c), hace=esc(ago(c.actualizado));
  const nota=mia?`${t('Avisaste que vas')} · ${hace}`:org?t('Un organismo ya se ocupa'):otro?`${t('Un voluntario va en camino')} · ${hace}`:
    c.por==='voy'?t('Un voluntario avisó que iba y no confirmó'):c.estado==='en_atencion'?t('Un voluntario ya la contactó'):'';
  const tomar=mia||org||otro?'':`<button class="btn sm" data-voy="${esc(c.id)}" style="margin-top:10px">${t('Yo voy')}</button>`;
  const sits=(c.sits||[]).map(x=>{ const f=D.SITS.find(s=>s.k===x); return f?t(f.t):''; }).filter(Boolean).join(', ');
  return `<div class="card vc${mia?' voy':otro||org?' otro':''}"><div class="vh"><b>${esc(c.nombre)}</b><span class="small">${esc(ago(c.ts))}</span></div>`+
    (nota?`<p class="vn">${nota}</p>`:'')+
    `<p class="small">${esc([c.ciu,c.dep].filter(Boolean).join(', '))} · ${esc(String(c.ppl||1))} ${t(c.ppl>1?'personas':'persona')}</p>`+
    (sits?`<p class="vs">${esc(sits)}</p>`:'')+
    ((c.needs||[]).length?`<div class="chips">${c.needs.map(n=>`<span>${esc(lbl(D.NEEDS,n)||n)}</span>`).join('')}</div>`:'')+
    tomar+(k?`<div class="vact"><a class="btn sm" href="https://wa.me/${esc(k)}" target="_blank" rel="noopener">WhatsApp</a>`+
        `<a class="btn sm ghost" href="tel:+${esc(k)}">${t('Llamar')}</a></div>`+
        `<button class="btn sm green" data-helped="${esc(c.id)}" style="margin-top:8px">${t('Ya la ayudé')}</button>`+
        (mia?`<button class="lnk" data-novoy="${esc(c.id)}" style="margin:12px auto 0;display:flex">${t('No puedo ir')}</button>`:'')
      :tomar?`<button class="btn sm ghost" data-contact="${esc(c.id)}" style="margin-top:8px">${t('Sólo hablar por ahora')}</button>`:'')+`</div>`;
}
/* pedidos desde la fase 1. El contacto queda sólo en la memoria de la pantalla, nunca en el teléfono. */
function tarjetaPedido(c){
  const k=(S.contactos||{})[c.rid], sits=(c.sits||[]).map(x=>{ const f=D.SITS.find(s=>s.k===x); return f?t(f.t):''; }).filter(Boolean).join(', '), va=!c.mio&&['equipo_asignado','en_camino'].includes(c.estado);
  return `<div class="card vc${va?' otro':''}"><div class="vh"><b>${esc(sits||t('Pedido de ayuda'))}</b><span class="small">${esc(ago(c.ts))}</span></div>`+
    (c.mio?`<p class="vn">${t('El equipo te asignó este pedido')}</p>`:va?`<p class="vn">${t('Ya hay un equipo en camino o asignado')}</p>`:'')+
    `<p class="small">${esc([c.ciu,c.dep].filter(Boolean).join(', '))}${c.publico?'':` · ${esc(String(c.ppl||1))} ${t(c.ppl>1?'personas':'persona')}`}</p>`+
    ((c.vuln||[]).length?`<p class="vs">${esc(c.vuln.map(v=>lbl(D.VULN,v)).filter(Boolean).join(', '))}</p>`:'')+
    ((c.needs||[]).length?`<div class="chips">${c.needs.map(n=>`<span>${esc(lbl(D.NEEDS,n)||n)}</span>`).join('')}</div>`:'')+
    (k?`<div class="ctc"><b>${esc(k.nombre||'')}</b>${c.detalle?`<p class="small">${esc(c.detalle)}</p>`:''}${k.ref?`<p class="small">${esc(k.ref)}</p>`:''}<div class="vact"><a class="btn sm" href="https://wa.me/${esc(k.tel)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn sm ghost" href="tel:+${esc(k.tel)}">${t('Llamar')}</a></div>`+
        (k.coords?`<a class="btn sm ghost" style="margin-top:8px" href="https://www.google.com/maps?q=${esc(k.coords.lat+','+k.coords.lon)}" target="_blank" rel="noopener">${t('Cómo llegar')}</a>`:'')+`<p class="small" style="margin-top:10px">${t('Escribile antes de salir: puede que otra persona ya esté yendo.')}</p><button class="lnk" data-denp="${esc(c.rid)}" style="margin-top:10px">${t('Denunciar este pedido')}</button></div>`
      :c.publico?'':!c.mio?`<p class="small" style="margin-top:10px">${t('El contacto aparece cuando el equipo confirma el pedido y te lo asigna.')}</p>`:`<button class="btn sm" data-ver="${esc(c.rid)}" style="margin-top:12px">${t('Ver contacto')}</button><p class="small" style="margin-top:8px">${t('Queda registrado que lo viste.')}</p>`)+`</div>`;
}
async function verContacto(rid,b){
  b.disabled=true; b.textContent=t('Cargando…');
  try{ const r=await API.call('ver_contacto',{rid}); r.tel=digits(r.tel); (S.contactos=S.contactos||{})[rid]=r;
    const c=(S.cases||[]).find(x=>x.rid===rid), card=b.closest('.vc'); if(c&&card){ card.outerHTML=tarjetaPedido(c); const q=$(`[data-denp="${rid}"]`); if(q) q.onclick=()=>hojaDenuncia('pedido',rid); } }
  catch(e){ if(e&&e.status===403){ S.ayLeido=false; renderAyuda(); setTimeout(()=>alertBox(t('No pudimos mostrar el contacto. Puede que el pedido ya esté cerrado o que tu registro haya cambiado.')),1200); return; }   // se vuelve a mirar el estado del registro
    b.disabled=false; b.textContent=t('Ver contacto'); alertBox(t('No pudimos mostrar el contacto. Revisá la conexión y probá de nuevo.')); }
}
/* mío mientras nadie lo haya tomado después: la hora guardada acá coincide con la del pedido */
function esMia(c){ return c.por==='voy'&&Math.abs((store.get('voy',{})[c.id]||0)-Date.parse(c.actualizado))<60e3; }
/* ---------- notificaciones con la app cerrada (las manda avisos/robot.mjs) ----------
   'pedido': cambios de mi pedido. 'voluntario': pedidos nuevos en un departamento. Cada una se activa aparte. */
const pushOk=()=>'Notification' in window&&'PushManager' in window&&'serviceWorker' in navigator;
const pushOn=(tema,dep)=>{ const x=store.get('push',{})[tema], u=API.user(); return !!(x&&u&&x.uid===u.uid&&x.dep===(dep||null)&&(tema!=='pedido'||x.hash===(store.get('session',null)||{}).hash)&&pushOk()&&Notification.permission==='granted'); };
async function pushSub(tema,dep){
  const reg=await navigator.serviceWorker.ready, sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(C.vapidKey)});
  await API.call('push_subscribe',{sub:sub.toJSON(),tema,dep:dep?depName(dep):null,hash:tema==='pedido'?(store.get('session',null)||{}).hash:undefined,discreto:discreto()});
  const m=store.get('push',{}); m[tema]={uid:API.user().uid,dep:dep||null,ts:Date.now(),hash:tema==='pedido'?(store.get('session',null)||{}).hash:undefined}; store.set('push',m);
}
async function pushOff(temas){
  const m=store.get('push',{}); temas.forEach(k=>delete m[k]); store.set('push',m);
  try{ const reg=pushOk()&&await navigator.serviceWorker.getRegistration(), sub=reg&&await reg.pushManager.getSubscription();
    if(sub) await API.call('push_unsubscribe',{endpoint:sub.endpoint,temas}); }catch(_){}
}
/* el teléfono puede cambiar su dirección de entrega: se vuelve a guardar una vez por día */
function pushRenovar(){ const m=store.get('push',{});
  for(const k in m) if(pushOn(k,m[k].dep)&&Date.now()-m[k].ts>864e5) pushSub(k,m[k].dep).catch(()=>{}); }
function avisoPush(box,tema,dep){
  if(!box) return; if(!C.avisos||!tema||!API.on()){ box.innerHTML=''; return; }
  if(tema==='pedido'&&pushOk()&&Notification.permission==='granted'&&!pushOn(tema)&&!store.get('pushNo',false)&&!box.dataset.auto){
    box.dataset.auto='1'; pushSub(tema).then(()=>avisoPush(box,tema),()=>{}); }
  const on=pushOn(tema,dep), ios=isIOS()&&!standalone(), ped=tema==='pedido';
  const tit=ped?t(on?'Te avisamos cuando cambie tu pedido':'Recibir un aviso cuando alguien vaya'):t(on?'Te avisamos de pedidos nuevos en':'Recibir avisos de pedidos nuevos en')+' '+esc(depName(dep));
  box.innerHTML=`<div class="card avp"><b>${tit}</b><p class="small">${ios?t('En iPhone, los avisos llegan si la app está instalada en la pantalla de inicio.'):
      ped?t('Llega aunque la app esté cerrada. Puede demorar: si es urgente, llamá al 911.'):t('Llega aunque la app esté cerrada, como mucho uno cada 10 minutos.')}</p>`+
    (ios?`<button class="btn sm ghost" data-a="ins">${t('Instalar la app')}</button>`:on?`<button class="lnk" data-a="off">${t('Dejar de recibir')}</button>`:`<button class="btn sm" data-a="on">${t('Activar avisos')}</button>`)+
    `<p class="small" role="status" data-msg></p></div>`;
  const b=$('[data-a]',box), msg=$('[data-msg]',box);
  b.onclick=async()=>{
    if(b.dataset.a==='ins'){ installApp(); return; }
    if(b.dataset.a==='off'){ if(ped) store.set('pushNo',true); await pushOff([tema]); avisoPush(box,tema,dep); return; }
    if(!pushOk()){ msg.textContent=t('Este navegador no permite notificaciones. Probá desde Chrome o instalando la app.'); return; }
    const p=await Notification.requestPermission();
    if(p!=='granted'){ msg.textContent=t('No diste permiso. Podés activarlo en los ajustes del navegador.'); return; }
    b.disabled=true; if(ped) store.set('pushNo',false);
    try{ await pushSub(tema,dep); avisoPush(box,tema,dep); }catch(_){ b.disabled=false; msg.textContent=t('No pudimos activar los avisos. Probá de nuevo.'); }
  };
}
function confirmarVoy(id){
  if(!aprobado()) return;
  const c=(S.cases||[]).find(x=>x.id===id), close=openSheet(`<div class="cf911"><h2>${t('Vas a ir a ayudar?')}</h2>`+
    `<p class="small">${c?esc(c.nombre)+' · '+esc([c.ciu,c.dep].filter(Boolean).join(', '))+'. ':''}${t('Le avisamos en su pantalla que vas en camino y te damos su número. Los demás voluntarios ven que ya vas.')}</p>`+
    `<p class="small" style="margin-top:10px">${t('Andá sólo si podés llegar sin cruzar agua que corre. Si hay peligro de vida, llamá al 911.')}</p>`+
    `<button class="btn" id="voyY">${t('Sí, voy')}</button><button class="btn ghost" id="voyN" style="margin-top:10px">${t('Todavía no')}</button></div>`);
  $('#voyN').onclick=close;
  $('#voyY').onclick=async()=>{ const b=$('#voyY'); b.disabled=true; b.textContent=t('Avisando…'); let msg='';
    try{ const r=await API.call('take_case',{id}); const m=store.get('contacted',{}), v=store.get('voy',{});
      m[id]=digits(r.tel); v[id]=Date.now(); store.set('contacted',m); store.set('voy',v);
    }catch(e){ msg=e&&e.status===409?t('Otra persona ya tomó este pedido. Mirá si hay otro cerca.'):t('No pudimos avisar ahora. Probá de nuevo.'); }
    close(); await loadCases(); if(msg) alertBox(msg); };
}
async function noVoy(id){
  try{ await API.call('release_case',{id,tel:store.get('contacted',{})[id]});
    for(const k of ['contacted','voy']){ const m=store.get(k,{}); delete m[id]; store.set(k,m); }
  }catch(_){ alertBox(t('No pudimos avisar ahora. Probá de nuevo.')); return; }
  await loadCases(); alertBox(t('Listo, el pedido volvió a la lista para que lo tome otra persona.'));
}
async function contactCase(id){
  if(!aprobado()) return;
  if(!API.on()) return;
  try{ const r=await API.call('volunteer_contact',{id});
    if(!r||!r.tel) throw 0;
    const m=store.get('contacted',{}); m[id]=digits(r.tel); store.set('contacted',m);
  }catch(_){ alertBox(t('No pudimos obtener el contacto. Puede que la persona ya haya recibido ayuda.')); }
  loadCases();
}
async function helpedCase(id){
  try{ await API.call('mark_helped',{id,tel:store.get('contacted',{})[id],por:'voluntario'});
    const m=store.get('contacted',{}); delete m[id]; store.set('contacted',m);
  }catch(_){ alertBox(t('No pudimos marcarlo ahora. Probá de nuevo.')); }
  loadCases();
}
/* moderación de reportes (sólo equipo) */
async function loadMod(){
  const box=$('#mod'); if(!box||!API.on()||!navigator.onLine) return;
  try{ if(!(await API.call('is_staff'))) return;
    const list=await API.call('pending_security');
    box.innerHTML=`<h2 class="sub">${t('Para revisar')} · ${list.length}</h2>`+(list.length?list.map(r=>{ const x=SEG.find(s=>s[0]===r.tipo)||SEG[4];
      return `<div class="card vc"><div class="vh"><b>${esc(t(x[1]))}</b><span class="small">${esc(ago(r.ts))}</span></div>`+
        `<p class="small">${esc([r.ciu,r.dep].filter(Boolean).join(', '))} · ${esc(lbl(CUANDO,r.cuando))}</p>`+
        (r.texto?`<p class="vs">${esc(r.texto)}</p>`:'')+
        `<div class="vact"><button class="btn sm green" data-ok="${esc(r._id||r.id)}">${t('Publicar')}</button>`+
        `<button class="btn sm ghost" data-no="${esc(r._id||r.id)}">${t('Descartar')}</button></div></div>`; }).join('')
      :`<div class="state ok">${icon('check-circle')}<span>${t('No hay reportes pendientes.')}</span></div>`);
    const act=async(id,ok)=>{ try{ await API.call('moderate_security',{id,ok}); }catch(_){} loadMod(); loadSeg(); };
    $$('[data-ok]',box).forEach(b=>b.onclick=()=>act(b.dataset.ok,true));
    $$('[data-no]',box).forEach(b=>b.onclick=()=>act(b.dataset.no,false));
  }catch(_){}
}
function alertBox(msg){ const b=$('#vlist'); if(b) b.insertAdjacentHTML('afterbegin',`<div class="state q">${icon('info')}<span>${esc(msg)}</span></div>`); }

/* ============================================================
   911 — botón de llamada con confirmación + servicios públicos
   ============================================================ */
function render911(){
  const el=$('#t-911'), T=esc(C.emergencyTel);
  el.innerHTML=`<div class="pc2 v911"><div><div class="e911"><div class="gpsno av911" role="note"><b>${t('Usalo sólo en una emergencia')}</b><br>${t('Peligro de vida, accidente, incendio o delito. Las llamadas falsas quitan ayuda a quien la necesita.')}</div>`+
    `<button class="big911" id="b911" type="button" aria-label="${t('Llamá al')} ${T}. ${t('Mantené apretado 6 segundos')}" aria-describedby="h911">`+
      `<svg class="aro" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="95"/><circle class="pr" cx="100" cy="100" r="95" pathLength="100"/></svg><em>${T}</em><b>${t('Mantené apretado')}</b></button>`+
    `<p class="small" id="h911" aria-live="polite">${t('Mantené apretado 6 segundos para llamar.')}</p>`+
    `<button class="lnk" id="alt911" type="button">${t('No puedo mantener apretado')}</button>`+
      `<p class="small solopc">${t('Desde una computadora la llamada puede no salir. Marcá el número en un teléfono.')}</p></div></div>`+
    `<div><h2 class="sub">${t('Servicios públicos')}</h2>`+groupedContacts()+`<a class="card act" href="#red" style="margin-top:16px"><span class="tx"><b>${t('Red de ayuda')}</b><span>${t('Hospitales, puntos de ayuda y organizaciones')}</span></span>${icon('chevron','chev')}</a></div></div>`+footer();
  bindFooter(el);
  $('#alt911').onclick=()=>{
    const close=openSheet(`<div class="cf911">`+
      `<h2>${t('Es una emergencia?')}</h2><p class="small">${t('Usá el')} ${T} ${t('sólo si hay peligro de vida o un delito en curso. Las llamadas falsas quitan ayuda a quien la necesita.')}</p>`+
      `<a class="btn red" id="yes911" href="tel:${T}">${t('Sí, es una emergencia. Llamar')}</a>`+
      `<button class="btn ghost" id="no911" style="margin-top:10px">${t('No, volver')}</button></div>`);
    $('#no911').onclick=close; $('#yes911').addEventListener('click',()=>setTimeout(close,400));
  };
  apretar911($('#b911'),$('#h911'),T);
}
/* 6 segundos con el dedo (o con Enter/Espacio) antes de llamar, para evitar llamadas sin querer.
   Algunos teléfonos sólo dejan llamar cuando se levanta el dedo: por eso se intenta a los 6 segundos y,
   si la app sigue adelante, otra vez al soltar. Y queda un enlace para tocar. */
const APRETAR=6000;
function apretar911(b,h,T){
  const em=b.querySelector('em'), tx=b.querySelector('b'), num=em.textContent;
  let ini=0, raf=0, listo=false, tecla=false, ult=0;
  const vibra=p=>{ try{ navigator.vibrate&&navigator.vibrate(p); }catch(_){} };
  const llamar=()=>{ location.href='tel:'+T; };
  const cero=()=>{ cancelAnimationFrame(raf); ini=0; ult=0; b.classList.remove('va'); b.style.setProperty('--p',0); em.textContent=num; tx.textContent=t('Mantené apretado'); };
  const paso=()=>{
    if(!ini) return; if(!b.isConnected){ ini=0; return; }
    const p=Math.min(1,(performance.now()-ini)/APRETAR), q=Math.max(1,Math.ceil((1-p)*APRETAR/1000));
    b.style.setProperty('--p',p*100);
    if(q!==ult&&p<1){ ult=q; em.textContent=q; vibra(25); }
    if(p<1){ raf=requestAnimationFrame(paso); return; }
    listo=true; cero(); b.classList.add('ya'); tx.textContent=t('Llamando…'); vibra([90,60,90]);
    h.innerHTML=`<a class="tl" href="tel:${T}">${t('Si no se abrió la llamada, tocá acá')}</a>`; llamar();
  };
  const empieza=()=>{ if(ini) return; listo=false; b.classList.remove('ya'); ini=performance.now(); b.classList.add('va'); tx.textContent=t('Seguí apretando'); h.textContent=t('Soltá para cancelar.'); paso(); };
  const suelta=()=>{
    if(listo){ listo=false; if(!document.hidden&&document.hasFocus()) llamar(); setTimeout(()=>{ b.classList.remove('ya'); cero(); },1500); return; }
    if(!ini) return; cero(); h.textContent=t('No se llamó. Mantené apretado 6 segundos para llamar.');
  };
  const corta=()=>{ if(ini){ cero(); h.textContent=t('No se llamó. Mantené apretado 6 segundos para llamar.'); } };
  b.addEventListener('pointerdown',e=>{ if(e.button) return; try{ b.setPointerCapture(e.pointerId); }catch(_){} empieza(); });
  b.addEventListener('pointermove',e=>{ if(!ini) return; const r=b.getBoundingClientRect(); if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width/2+30) corta(); });
  b.addEventListener('pointerup',suelta); b.addEventListener('pointercancel',corta);
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('keydown',e=>{ if(e.key!=='Enter'&&e.key!==' ') return; e.preventDefault(); if(!e.repeat&&!tecla){ tecla=true; empieza(); } });
  b.addEventListener('keyup',e=>{ if(tecla&&(e.key==='Enter'||e.key===' ')){ tecla=false; suelta(); } });
  b.addEventListener('blur',()=>{ tecla=false; corta(); });
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) corta(); });
}
function groupedContacts(){
  return D.CGROUPS.map(([g,n])=>{ const l=D.CONTACTS.filter(c=>c.g===g); return l.length?`<div class="grp"><div class="eyebrow cg">${esc(t(n))}</div>`+contactsHtml(l)+`</div>`:''; }).join('');
}

/* ============================================================
   INSTALAR LA APP (Android: aviso del navegador · iPhone: Compartir > Agregar a inicio)
   ============================================================ */
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function installCard(){
  if(standalone()) return '';
  return `<button class="card act inst" data-install>`+
    `<span class="tx"><b>${t('Descargar la app')}</b><span>${t('Funciona sin señal y recibe alertas')}</span></span>${icon('chevron','chev')}</button>`;
}
function bindInstall(el){ $$('[data-install]',el).forEach(b=>b.onclick=installApp); }
async function installApp(){
  if(S.bip){ S.bip.prompt(); try{ await S.bip.userChoice; }catch(_){} S.bip=null; return; }
  hojaInstalar();
}
/* Ningún teléfono deja que una página se instale sola: en Android alcanza un botón, en iPhone hay que hacerlo a mano. */
const IC_PUNTOS='<svg class="ios" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
const IC_COMPARTIR='<svg class="ios" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.5M8.2 7 12 3.2 15.8 7M8 10.5H6v10h12v-10h-2"/></svg>';
const IC_AGREGAR='<svg class="ios" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/></svg>';
/* iPhone: la app queda lista para usar y una sola línea señala el botón del navegador que agrega el ícono */
function globoInstalar(){
  const u=navigator.userAgent, puntos=/Version\/(2[6-9]|[3-9]\d)/.test(u)&&!navigator.brave&&!/CriOS|FxiOS|EdgiOS/.test(u);   // Safari 26 guarda Compartir en los tres puntos
  const g=document.createElement('div'); g.id='globo';
  g.innerHTML=`<button class="tx" type="button"><b>${t('Guardala en tu iPhone')}</b><span>${puntos?IC_PUNTOS+'<i>›</i>':''}${IC_COMPARTIR}<i>›</i>${IC_AGREGAR}${t('Agregar a inicio')}</span></button>`+
    `<button class="x" type="button" aria-label="${t('Cerrar')}">${icon('x')}</button>`;
  document.body.appendChild(g);
  $('.x',g).onclick=()=>g.remove(); $('.tx',g).onclick=hojaInstalar;
}
function hojaInstalar(){
  const ios=isIOS(), paso=(x,ic)=>`<li><span>${x}</span>${ic||''}</li>`;
  openSheet(`<div class="terms"><div class="eyebrow">Rescate Paraguay</div><h2>${t('Instalar la app')}</h2>`+
    (ios
      ?(enApp()?`<p class="small">${t('Desde esta aplicación no se puede instalar. Copiá el enlace y abrilo en Safari.')}</p><button class="btn sm" id="icopia" type="button">${t('Copiar el enlace')}</button>`:'')+
        `<ol class="howto">${paso(t('Tocá los tres puntos, abajo a la derecha. Si no aparecen, pasá al siguiente.'),IC_PUNTOS)}`+
        paso(t('Tocá Compartir.'),IC_COMPARTIR)+paso(t('Bajá y elegí Agregar a pantalla de inicio.'),IC_AGREGAR)+
        paso(t('Tocá Agregar. La app aparece con el logo de Rescate.'))+`</ol>`+
        `<p class="small">${t('Con la app instalada recibís las alertas del tiempo (iOS 16.4 o más nuevo).')}</p>`
      :`<button class="btn" id="ibip" type="button"${S.bip?'':' hidden'}>${t('Instalar ahora')}</button>`+
        `<ol class="howto" id="imano"${S.bip?' hidden':''}>${paso(t('Abrí el menú del navegador (los tres puntos).'))}`+
        paso(t('Tocá Instalar app o Agregar a pantalla principal.'))+paso(t('Confirmá. La app queda en tu pantalla de inicio.'))+`</ol>`)+
    `</div>`);
  const ib=$('#ibip'), ic=$('#icopia');
  if(ib) ib.onclick=()=>{ if(S.bip) installApp(); };
  if(ic) ic.onclick=()=>{ const u=location.origin+location.pathname+'#instalar', mal=()=>{ ic.textContent=u; };
    navigator.clipboard?navigator.clipboard.writeText(u).then(()=>{ ic.textContent=t('Enlace copiado'); },mal):mal(); };
}

/* ============================================================
   PERFIL — Google, foto y datos básicos (quien pide y quien ayuda)
   ============================================================ */
function rerender(){ if(S.tab==='seguridad') renderSeguridad(); else renderAyuda(); }
function renderPerfil(el){
  const me=store.get('me',{}), au=store.get('auth',null), vol=ayudante(), ss=store.get('session',null);
  const dentro=!!(au||ss||vol);   // sin login los datos básicos no se guardan en ninguna cuenta
  const P=S.pf||(S.pf=Object.assign({nombre:'',nac:'PY',pais:'PY',doctipo:'ci',ci:'',telIn:'',cc:'595',dep:'',ciu:''},me));
  const sel=(id,opts,v,lab)=>`<label class="fl"><span>${esc(t(lab))}</span><select class="field" id="${id}">${opts.map(o=>`<option value="${esc(o[0])}"${o[0]===v?' selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`;
  const inp=(id,v,lab,attr)=>`<label class="fl"><span>${esc(t(lab))}</span><input class="field" id="${id}" value="${esc(v||'')}" ${attr||''}></label>`;
  const ccs=D.COUNTRIES.filter(c=>c.cc).map(c=>[c.cc,`+${c.cc} ${cname(c)}`]).concat([['',t('Otro país')]]);
  el.innerHTML=`<div class="head"><button class="back">${icon('back')}<span>${t('Volver')}</span></button><h1>${t('Mi perfil')}</h1></div>`+
    `<div class="card prof"><div class="ph">${avatar(me,96)}${dentro?`<button class="cam" id="cam" aria-label="${t('Cambiar foto')}">${icon('camera')}</button>`:''}`+
      `<input type="file" id="foto" accept="image/*" hidden></div>`+
      `<b class="pn">${esc(me.nombre||t('Tu nombre'))}</b>`+
      (me.email?`<span class="small">${esc(me.email)}</span>`:'')+
      `<div class="roles">${ss?`<span>${t('Pidió ayuda')}</span>`:''}${vol?`<span class="b">${t('Voluntario')}</span>`:''}</div></div>`+
    (au?'':`<div class="card glog"><p class="small">${t(dentro?'Entrá con tu cuenta de Google para no escribir tus datos de nuevo.':'Entrá para guardar tus datos. Así no los escribís de nuevo cada vez que pedís ayuda o ayudás a alguien.')}</p><div id="gbtn">`+
      gButton()+`</div><p class="small" id="gmsg"></p>${avisoTerminos('Al entrar')}</div>`)+
    (dentro?`<h2 class="sub">${t('Datos básicos')}</h2><div class="card form">`+
      inp('pnom',P.nombre,'Nombre y apellido','autocomplete="name" autocapitalize="words"')+
      sel('pnac',[['PY',t('Paraguaya')],['EX',t('Extranjera')]],P.nac||'PY','Nacionalidad')+
      (P.nac==='EX'?sel('ppais',D.COUNTRIES.filter(c=>c.k!=='PY').map(c=>[c.k,cname(c)]),P.pais==='PY'?'BR':P.pais,'País')+
        sel('pdoct',docOpts(P.pais==='PY'?{pais:'BR'}:P),P.doctipo,'Documento'):'')+
      inp('pci',P.ci,P.nac==='EX'?'Número de documento':'Cédula',NUMERIC_DOCS.includes(P.doctipo||'ci')?'inputmode="numeric"':'autocapitalize="characters"')+
      `<label class="fl"><span>WhatsApp</span><div class="telrow"><select class="field cc" id="pcc">${ccs.map(o=>`<option value="${o[0]}"${o[0]===P.cc?' selected':''}>${esc(o[1])}</option>`).join('')}</select>`+
        `<input class="field" id="ptel" type="tel" inputmode="tel" value="${esc(P.telIn||'')}"></div></label>`+
      sel('pdep',[['',t('Elegí')]].concat(depOpts().map(o=>[o[0],o[1]])),P.dep,'Departamento')+
      inp('pciu',P.ciu,'Ciudad o barrio','autocapitalize="words"')+
      inp('pdir',P.dir,'Dirección','autocomplete="street-address" autocapitalize="words"')+
      `<div class="err" id="perr"></div>${avisoTerminos('Al guardar')}<button class="btn" id="psave">${t('Guardar')}</button></div>`+
    `<h2 class="sub">${t('Para ayudar')}</h2>`+
    `<button class="card act" id="vreg"><span class="tx"><b>${t(vol?(AY[vol.status]||AY.pending_review)[0]:'Registrarme para ayudar')}</b><span>${t(vol?'Ver mi registro y los pedidos por región':'Una sola vez, con Google y documento')}</span></span>${icon('chevron','chev')}</button>`:'')+
    `<div class="card list minor" style="margin-top:14px">`+
      `<button class="li" id="mycase"><span class="tx"><span class="nm">${ss?t('Mi pedido de rescate')+' '+esc(ss.id):t('Entrar a un pedido con código')}</span></span>${icon('chevron','chev')}</button>`+
      (dentro?`<button class="li" id="pout"><span class="tx"><span class="nm">${t('Salir y borrar mis datos de este teléfono')}</span></span></button><button class="li" id="pdel"><span class="tx"><span class="nm" style="color:var(--red)">${t('Eliminar mi cuenta')}</span></span></button>`:'')+
    `</div>`+(guardada()?'':ofertaCuenta()+`<button class="btn ghost" data-entrar style="margin-top:8px">${t('Entrar a mi cuenta')}</button>`)+footer();
  bindFooter(el); bindCuenta(el);
  $('.back',el).onclick=()=>{ S.view='home'; S.pf=null; renderAyuda(); };
  // foto
  const fi=$('#foto'), cam=$('#cam'); if(cam) cam.onclick=()=>fi.click();
  fi.onchange=()=>{ const f=fi.files&&fi.files[0]; if(f) resizePhoto(f).then(d=>{ const m=store.get('me',{}); m.foto=d; store.set('me',m); renderAcct(); renderPerfil(el); }).catch(()=>{ $('#perr').textContent=t('No pudimos usar esa foto. Probá con otra.'); }); };
  // form
  const keep=()=>{ P.nombre=$('#pnom').value; P.ci=$('#pci').value; P.telIn=$('#ptel').value; P.cc=$('#pcc').value; P.dep=$('#pdep').value; P.ciu=$('#pciu').value; P.dir=$('#pdir').value;
    const pp=$('#ppais'), pd=$('#pdoct'); if(pp) P.pais=pp.value; if(pd) P.doctipo=pd.value; };
  if($('#pnom')){
  $('#pnac').onchange=e=>{ keep(); P.nac=e.target.value; if(P.nac==='PY'){ P.pais='PY'; P.doctipo='ci'; P.cc='595'; } else { P.pais='BR'; P.doctipo='cpf'; P.cc='55'; } P.ci=''; renderPerfil(el); };
  const pp=$('#ppais'); if(pp) pp.onchange=()=>{ keep(); P.doctipo=docOpts(P)[0][0]; P.cc=country(P.pais).cc; P.ci=''; renderPerfil(el); };
  const pd=$('#pdoct'); if(pd) pd.onchange=()=>{ keep(); P.ci=''; renderPerfil(el); };
  $('#pci').oninput=e=>{ if(P.doctipo==='cpf') e.target.value=fmtCPF(e.target.value); else if(NUMERIC_DOCS.includes(P.doctipo||'ci')) e.target.value=digits(e.target.value); };
  $('#psave').onclick=()=>{ keep(); const err=$('#perr');
    const m=nameOk(P.nombre)||docCheck(P.ci,{doctipo:P.doctipo||'ci'})||telOk(P.telIn,P); if(m){ err.textContent=m; return; }
    const nt=normTel(P.telIn,P.cc);
    store.set('me',Object.assign(store.get('me',{}),{nombre:P.nombre.trim(),nac:P.nac,pais:P.pais,doctipo:P.doctipo||'ci',ci:P.ci,telIn:P.telIn,cc:P.cc,telLocal:nt.local,dep:P.dep,ciu:P.ciu.trim(),dir:(P.dir||'').trim(),terminos:D.TERMS_DATE}));
    guardarPerfil();
    S.pf=null; renderAcct(); renderPerfil(el); const b=$('#psave'); b.textContent=t('Guardado'); setTimeout(()=>{ if(b.isConnected) b.textContent=t('Guardar'); },1600); };
  }
  // voluntario
  const vr=$('#vreg'); if(vr) vr.onclick=()=>gate('ayudar');
  $('#mycase').onclick=()=>{ S.view=ss?'cuenta':'codigo'; renderAyuda(); window.scrollTo(0,0); };
  const pd=$('#pdel'); if(pd) pd.onclick=()=>eliminarCuenta();
  const po=$('#pout'); if(po) po.onclick=()=>{ ['me','auth','vol','ayudante','session','contacted','borr'].forEach(k=>store.set(k,null));
    if(API.on()) pushOff(['pedido','voluntario']).finally(()=>API.call('sign_out').catch(()=>{}));
    try{ window.google&&google.accounts.id.disableAutoSelect(); }catch(_){}
    S.pf=null; renderAcct(); renderPerfil(el); };
  bindGoogle(el);
}
/* Eliminar la cuenta. Con Google hay que confirmar entrando otra vez: lo exige Firebase y evita
   que otra persona con el teléfono en la mano la borre. */
async function eliminarCuenta(){
  const g=conGoogle(), ab=!!store.get('session',null)&&mio(store.get('session',null))||(await qAll()).some(x=>x.type==='pedido');
  const cerrarHoja=openSheet(`<div class="cf911"><h2>${t('Eliminar tu cuenta?')}</h2>`+
    (ab?`<div class="gpsno" role="alert"><b>${t('Tenés un pedido de ayuda abierto')}</b><br>${t('Si eliminás la cuenta, el pedido se cierra y dejan de buscarte.')}</div>`:'')+
    `<p class="small">${t('Se borran tu nombre, número, documento, dirección y ubicación. De tus pedidos queda sólo un registro sin tus datos. No se puede deshacer.')}</p>`+
    `<div id="dz"><button class="btn red" id="delsi">${t('Sí, eliminar mi cuenta')}</button></div><p class="small" id="delmsg" role="status"></p>`+
    `<button class="btn ghost" id="delno">${t('Cancelar')}</button></div>`);
  const sh=$('#sheet'), msg=$('#delmsg'), dz=$('#dz'); $('#delno').onclick=cerrarHoja;
  const hacer=async credential=>{
    dz.hidden=true; $('#delno').hidden=true; msg.textContent=t('Eliminando…');
    await pushOff(['pedido','voluntario','clima','seguridad']);
    let queda=false;
    try{ const nuevos=await API.call('mis_solicitudes'); queda=!!nuevos.length||(g&&!!(await API.call('ayudante')));
      if(queda){ await API.call('pedir_eliminacion'); await API.call('sign_out'); } else await API.call('delete_account',{credential}); }
    catch(e){ if(!msg.isConnected) return; dz.hidden=false; $('#delno').hidden=false;
      msg.textContent=e.code==='OTRA_CUENTA'?t('Esa es otra cuenta de Google. Elegí la misma con la que entraste.'):t('No pudimos eliminar la cuenta. Revisá la conexión y probá de nuevo.'); return; }
    for(const x of await qAll()) await qDel(x.id);
    ['me','auth','vol','ayudante','volDep','session','contacted','voy','push','hist','zona','correoOk','borr'].forEach(k=>store.set(k,null)); stopPoll();
    try{ window.google&&google.accounts.id.disableAutoSelect(); }catch(_){}
    S.pf=null; S.F=null; S.view='home'; renderAcct(); renderAyuda(); window.scrollTo(0,0);
    const c=openSheet(`<div class="cf911"><h2>${t(queda?'Recibimos tu pedido de eliminación':'Tu cuenta fue eliminada')}</h2>${queda?`<p class="small">${t('El equipo borra tus datos y tus pedidos. Ya saliste de este teléfono.')}</p>`:''}<button class="btn" id="okC">${t('Entendido')}</button></div>`); $('#okC').onclick=c;
  };
  $('#delsi').onclick=()=>{
    if(!navigator.onLine||!API.on()){ msg.textContent=t('Necesitás conexión para eliminar la cuenta.'); return; }
    if(!g){ hacer(); return; }
    if(!S.gReady||!window.google){ msg.textContent=t('Google todavía no cargó. Esperá unos segundos y tocá de nuevo.'); return; }
    dz.innerHTML='<div id="gdel"></div>'; msg.textContent=t('Para confirmar, entrá otra vez con la misma cuenta.');
    S.gConfirma=r=>{ if(dz.isConnected) hacer(r.credential); };
    google.accounts.id.renderButton($('#gdel'),{theme:'outline',size:'large',shape:'pill',text:'continue_with',locale:I.lang(),width:Math.min(300,dz.clientWidth)});
  };
}
function resizePhoto(file){
  return new Promise((res,rej)=>{ const r=new FileReader(); r.onerror=rej;
    r.onload=()=>{ const im=new Image(); im.onerror=rej; im.onload=()=>{ const N=256, c=document.createElement('canvas'); c.width=c.height=N;
      const k=Math.min(im.width,im.height), x=(im.width-k)/2, y=(im.height-k)/2;
      c.getContext('2d').drawImage(im,x,y,k,k,0,0,N,N); res(c.toDataURL('image/jpeg',.82)); }; im.src=r.result; };
    r.readAsDataURL(file); });
}
function initGoogle(){
  if(!C.googleClientId||S.gReady||S.gCarga||!gOrigin()||enApp()) return;
  const sc=document.createElement('script'); sc.src='https://accounts.google.com/gsi/client'; sc.async=true; S.gCarga=true;
  const mal=()=>{ S.gCarga=false; sc.remove(); const m=$('#gmsg'); if(m) m.textContent=t('No pudimos cargar Google. Revisá la conexión o el bloqueador de anuncios y tocá de nuevo.'); };
  sc.onerror=mal;
  sc.onload=()=>{ try{ google.accounts.id.initialize({client_id:C.googleClientId,callback:onGoogle,auto_select:false,ux_mode:'popup'}); }catch(_){ mal(); return; }
    S.gReady=true; S.gCarga=false;
    if(S.tab==='ayuda'&&(S.view==='perfil'||S.view==='login')){ const el=$('#t-ayuda'), m=$('#gmsg',el); if(m) m.textContent=''; bindGoogle(el); } };   // sólo el botón: no pisa lo que la persona esté escribiendo
  document.head.appendChild(sc);
}
window.addEventListener('online',initGoogle);
const conTope=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Object.assign(new Error('demora'),{code:'DEMORA'})),ms))]);
async function onGoogle(resp){
  const cf=S.gConfirma; S.gConfirma=null; if(cf&&$('#gdel')){ cf(resp); return; }   // está confirmando que elimina la cuenta
  const msg=$('#gmsg'); let r;
  if(msg) msg.textContent=t('Entrando…');
  try{ r=await conTope(API.call('google_login',{credential:resp.credential}),20000); }   // Firebase verifica la credencial
  catch(e){ if(msg) msg.textContent=t('No pudimos entrar con Google. Probá de nuevo.')+(e.code?` (${String(e.code).split(/[ :]/)[0]})`:''); return; }
  const me=store.get('me',{});
  if(!me.nombre&&r.name) me.nombre=r.name;
  me.email=r.email||me.email||''; if(!me.foto&&r.photo) me.foto=r.photo;
  me.terminos=D.TERMS_DATE; store.set('me',me);
  store.set('auth',{provider:'google',uid:r.uid,email:r.email,at:new Date().toISOString(),token:r.token});
  // lo que ya había guardado en su cuenta; con mala señal entra igual y sigue cargando
  const traer=async()=>{ const perf=await API.call('load_profile');
    if(perf) store.set('me',Object.assign(store.get('me',{}),perf,{foto:perf.foto||store.get('me',{}).foto}));
    store.set('me',Object.assign(store.get('me',{}),{terminos:D.TERMS_DATE})); guardarPerfil(); renderAcct(); };
  await conTope(Promise.all([traer(),buscarAbierto()]),6000).catch(()=>{});
  S.pf=null; renderAcct();
  if(S.gateNext||S.view==='login') afterLogin();
  else if(S.view==='perfil') renderAyuda();
}

/* ============================================================
   SEGURIDAD — robos, abusos, violencia, accidentes
   Separado de las alertas del tiempo y de los pedidos de socorro.
   ============================================================ */
const SEG=[['robo','Robo o asalto','bag'],['violencia','Violencia','fist'],['abuso','Abuso o acoso','eye'],['accidente','Accidente de tránsito','car'],['otro','Otro hecho','alert']];
const CUANDO=[['ahora','Está pasando ahora'],['1h','Hace menos de 1 hora'],['hoy','Hoy'],['ayer','Ayer']];
FLOWS.reporte=[
  {k:'tipo',t:'single',q:'Qué pasó?',opts:()=>SEG.map(x=>[x[0],x[1]])},
  {k:'cuando',t:'single',q:'Cuándo?',opts:()=>CUANDO},
  {k:'dep',t:'single',q:'En qué departamento?',opts:depOpts},
  {k:'ciu',t:'single',q:F=>F.dep==='asuncion'?'En qué barrio?':'En qué ciudad?',opts:F=>(D.CITIES[F.dep]||[]).map(c=>[c,c]),optional:true,when:F=>(D.CITIES[F.dep]||[]).length>0},
  {k:'texto',t:'text',q:'Contá en pocas palabras',p:'Sin nombres, fotos ni datos de personas. Los reportes se revisan antes de publicarse.',optional:true},
  {k:'review',t:'review',q:'Revisá tu reporte'}
];
function renderSeguridad(){
  setTimeout(ponSalida);
  const el=$('#t-seguridad');
  if(S.segView==='flow') return renderStep(el);
  if(S.segView==='done') return renderSegDone(el);
  const on='Notification' in window&&Notification.permission==='granted'&&store.get('segOn',false), dep=store.get('segDep','');
  el.innerHTML=`<div class="head"><a class="back" href="#ayuda">${icon('back')}<span>${t('Volver')}</span></a><h1>${t('Seguridad')}</h1></div>`+
    `<p class="small" style="margin:-6px 4px 16px">${t('Robos, abusos, violencia y accidentes reportados en tu zona. Las emergencias por lluvia y los pedidos de socorro están en Ayuda.')}</p>`+
    `<div class="pc2 vseg"><div><div class="segtypes">${SEG.slice(0,4).map(x=>`<button class="st" data-t="${x[0]}">${esc(t(x[1]))}</button>`).join('')}</div>`+
    `<button class="btn" id="srep" style="margin-top:12px">${t('Reportar un hecho')}</button>`+
    `<button class="btn ghost" id="ssub" style="margin-top:10px"${on?' disabled':''}>${t(on?'Alertas de seguridad activadas':'Activar alertas de seguridad')}</button>`+
    `<p class="small center" id="smsg" style="margin-top:8px">${on?t('Por ahora los reportes nuevos se ven acá: todavía no llegan como notificación.'):''}</p></div><div>`+
    `<h2 class="sub">${t('Reportes recientes')}</h2>`+
    `<label class="fl pick"><span>${t('Región')}</span><select class="field" id="sdep"><option value="">${t('Todo el país')}</option>${depOpts().map(o=>`<option value="${esc(o[0])}"${o[0]===dep?' selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`+
    `<div id="slist" style="margin-top:12px"></div>`+
    `<div id="mod"></div>`+
    `<h2 class="sub">${t('Llamá directo')}</h2>`+contactsHtml(D.CONTACTS.filter(c=>['911','137','147'].includes(c.ab)))+`</div></div>`+footer();
  bindFooter(el); loadMod();
  const start=tp=>{ startFlow('reporte',tp?{tipo:tp}:null); S.segView='flow'; if(tp) S.qi=1; renderSeguridad(); window.scrollTo(0,0); };
  $('#srep').onclick=()=>start(); $$('.st',el).forEach(b=>b.onclick=()=>start(b.dataset.t));
  $('#sdep').onchange=e=>{ store.set('segDep',e.target.value); loadSeg(); };
  $('#ssub').onclick=async()=>{ const msg=$('#smsg');
    if(!('Notification' in window)){ msg.textContent=t('Este navegador no permite notificaciones.'); return; }
    if(isIOS()&&!standalone()){ msg.innerHTML=`${t('En iPhone, primero instalá la app.')} <button class="tl" id="sios">${t('Cómo instalar')}</button>`; $('#sios').onclick=installApp; return; }
    const p=await Notification.requestPermission(); if(p!=='granted'){ msg.textContent=t('No diste permiso. Podés activarlo en los ajustes del navegador.'); return; }
    store.set('segOn',true);
    try{ const reg=await navigator.serviceWorker.ready;
      if(C.vapidKey&&reg.pushManager){ const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(C.vapidKey)});
        if(API.on()) API.call('push_subscribe',{sub:sub.toJSON(),tema:'seguridad',dep:store.get('segDep','')||null}).catch(()=>{}); } }catch(_){}
    renderSeguridad(); };
  loadSeg();
}
async function loadSeg(){
  const box=$('#slist'); if(!box) return; const dep=store.get('segDep','');
  if(!API.on()){ box.innerHTML=`<div class="state q">${icon('info')}<span>${t('Los reportes de la comunidad aparecen cuando la app esté conectada al sistema.')}</span></div>`; return; }
  if(!navigator.onLine){ box.innerHTML=`<div class="state q">${icon('wifi-off')}<span>${t('Necesitás conexión para ver los reportes.')}</span></div>`; return; }
  box.innerHTML=`<p class="small center">${t('Cargando…')}</p>`;
  try{ const list=(await API.call('security_alerts',{dep:dep?depName(dep):null}))||[];
    box.innerHTML=list.length?`<div class="card list">${list.slice(0,30).map(r=>{ const x=SEG.find(s=>s[0]===r.tipo)||SEG[4];
      return `<div class="li sr"><span class="tx"><span class="nm">${esc(t(x[1]))}</span>`+
        `<span class="sb">${esc([r.ciu,r.dep].filter(Boolean).join(', '))} · ${esc(ago(r.ts))}</span>${r.texto?`<span class="sb">${esc(r.texto)}</span>`:''}</span></div>`; }).join('')}</div>`
      :`<div class="state ok">${icon('check-circle')}<span>${t('No hay reportes recientes')}${dep?' '+t('en')+' '+esc(depName(dep)):''}.</span></div>`;
  }catch(_){ box.innerHTML=`<div class="state q">${icon('info')}<span>${t('No pudimos cargar los reportes. Probá de nuevo en unos minutos.')}</span></div>`; }
}
async function submitReporte(){
  const F=S.F, me=store.get('me',{}), x=SEG.find(s=>s[0]===F.tipo);
  const p={ id:caseId().replace('PY-','SG-'), type:'seguridad', ts:new Date().toISOString(), tipo:F.tipo, tipoLabel:x?x[1]:'', cuando:F.cuando,
    dep:depName(F.dep), ciu:F.ciu||null, texto:String(F.texto||'').trim().slice(0,280), coords:null,
    consentimiento:true, sent:false };
  await qPut(p); const state=await flush(p.id);
  S.segLast={p,state}; S.segView='done'; renderSeguridad(); window.scrollTo(0,0);
}
function renderSegDone(el){
  const {p,state}=S.segLast, now=p.cuando==='ahora';
  const nums=p.tipo==='abuso'?['911','137','147']:p.tipo==='violencia'?['911','137']:['911'];
  el.innerHTML=`<div class="card done" style="margin-top:12px"><div class="okc">${icon('check')}</div>`+
    `<h1 style="font-size:26px;margin-bottom:6px">${t('Reporte recibido')}</h1><p class="small" style="margin-bottom:14px">${t('Se revisa antes de publicarse como alerta para la zona.')}</p>`+
    (state==='sent'?`<div class="state ok">${icon('check-circle')}<span>${t('Enviado.')}</span></div>`
      :state==='queued'?`<div class="state q">${icon('hourglass')}<span>${t('Sin conexión. Se envía solo cuando vuelva la señal.')}</span></div>`
      :`<div class="state q">${icon('info')}<span>${t('Quedó guardado en este teléfono hasta que la app esté conectada al sistema.')}</span></div>`)+
    (now?`<a class="btn red" href="#911" style="margin-top:14px">${t('Está pasando ahora: llamá al 911')}</a>`:'')+`</div>`+
    `<h2 class="sub">${t('Llamá directo')}</h2>`+contactsHtml(D.CONTACTS.filter(c=>nums.includes(c.ab)))+
    `<button class="btn ghost" id="sback" style="margin-top:6px">${t('Volver')}</button>`;
  $('#sback').onclick=()=>{ S.segView='home'; renderSeguridad(); };
}

/* ============================================================
   ARRANQUE
   ============================================================ */
/* hamburguesa: el menú vive en el mismo sheet que el resto */
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ const x=$('#sheet:not([hidden]) .x'); if(x) x.click(); } });
const burger=$('#burger');
if(burger) burger.onclick=()=>{
  const sh=$('#sheet');
  if(!sh.hidden&&$('.menu',sh)){ sh.hidden=true; sh.innerHTML=''; document.body.style.overflow=''; burger.setAttribute('aria-expanded','false'); return; }
  burger.setAttribute('aria-expanded','true'); openMenu();
};
function net(){ const o=$('#offline'); o.hidden=navigator.onLine; document.documentElement.classList.toggle('off',!navigator.onLine); o.innerHTML=`<span>${t(S.tab==='ayuda'&&S.view==='flow'&&S.flow==='pedido'?'Sin conexión. Podés seguir: todavía no enviado.':'Sin conexión. Las llamadas y la guía funcionan igual.')}</span>`; }
/* lo que se escribe se guarda enseguida, y otra vez al ocultar la página */
let _bt=0; document.addEventListener('input',()=>{ clearTimeout(_bt); _bt=setTimeout(guardaBorr,400); }); document.addEventListener('click',()=>setTimeout(guardaBorr));
document.addEventListener('visibilitychange',()=>{ if(document.hidden) guardaBorr(); }); window.addEventListener('pagehide',guardaBorr);
/* apertura: logo + RESCATE | PARAGUAY */
const t0=Date.now();
window.addEventListener('load',()=>setTimeout(()=>{ const sp=$('#splash'); sp.classList.add('out'); setTimeout(()=>sp.remove(),600); },
  Math.max(0,1300-(Date.now()-t0))));
window.addEventListener('online',()=>{ net(); flush(); loadAlerts(); loadDMH(); });
window.addEventListener('offline',net);
net();
if('serviceWorker' in navigator){
  navigator.serviceWorker.addEventListener('message',e=>{ if(!e.data) return; if(e.data.type==='synced') markSent(e.data.ids); if(e.data.type==='flush') flush(); });
}
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); S.bip=e; $$('.inst').forEach(x=>x.hidden=false);
  const ib=$('#ibip'); if(ib){ ib.hidden=false; $('#imano').hidden=true; } });
window.addEventListener('appinstalled',()=>{ S.bip=null; $$('.inst').forEach(x=>x.hidden=true); });
{ // si la sesión guardada ya no es la de esa cuenta de Google, hay que volver a entrar
  const u=API.user(), au=store.get('auth',null);
  if(au&&au.uid&&u&&u.uid!==au.uid){ store.set('auth',null); API.call('sign_out').catch(()=>{}); } }
window.addEventListener('sesion-perdida',()=>{
  if(!store.get('auth',null)) return;
  store.set('auth',null); store.set('ayudante',null); renderAcct();
  if(['ayudar','perfil','cuenta'].includes(S.view)){ S.view='home'; if(S.tab==='ayuda') renderAyuda(); }
  const c=openSheet(`<div class="cf911"><h2>${t('Tu sesión se cerró')}</h2><p class="small">${t('Entrá de nuevo para seguir.')}</p><button class="btn" id="okS">${t('Entendido')}</button></div>`); $('#okS').onclick=c;
});
renderAcct();
/* ============================================================
   PUERTA — para usar la app hay que activar ubicación y avisos (decisión del dueño, 28 de dic. de 2026, confirmada el 29).
   El 911 y la guía "Qué hago ahora?" quedan siempre a mano: nadie en peligro se queda sin eso.
   Sólo se deja pasar sin un permiso cuando el teléfono no puede darlo (iPhone sin instalar, navegador
   interno de WhatsApp o Instagram): si no, esas personas no entrarían nunca.
   De este paso sólo se guarda el departamento, junto con la suscripción a los avisos (29 de dic. de 2026).
   ============================================================ */
const PU={loc:'',not:'',msg:'',paso:false};   // '' falta · ok · no (negado) · nd (este teléfono no puede)
async function puertaEstado(){
  let g=''; try{ g=(await navigator.permissions.query({name:'geolocation'})).state; }catch(_){}
  // iPhone responde "prompt" aunque ya se haya permitido: vale lo que se anotó al permitir
  PU.loc=!('geolocation' in navigator)?'nd':g==='denied'?'no':g==='granted'||store.get('puertaLoc',false)?'ok':'';
  const n='Notification' in window?Notification.permission:null;
  PU.not=n==null?'nd':n==='granted'?'ok':n==='denied'?'no':'';
}
const puertaLista=()=>PU.paso||(['ok','nd'].includes(PU.loc)&&(PU.not==='ok'||(PU.not==='nd'&&store.get('puertaNd',false))));
/* sin señal de GPS no es un "no" */
const pedirLoc=()=>new Promise(r=>navigator.geolocation.getCurrentPosition(()=>r('ok'),e=>r(e.code===1?'no':'ok'),{enableHighAccuracy:false,timeout:15000,maximumAge:600000}));
async function pedirNot(){
  const p=await Notification.requestPermission(); if(p!=='granted') return p==='denied'?'no':'';
  activarClima();
  return 'ok';
}
function puerta(){
  let el=$('#puerta'); const raiz=document.documentElement;
  if(puertaLista()||S.tab==='ahora'||location.hash==='#instalar'){ if(el) el.hidden=true; raiz.classList.remove('cerrada'); return; }
  if(!el){ el=document.createElement('div'); el.id='puerta'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); document.body.appendChild(el); }
  el.hidden=false; raiz.classList.add('cerrada');
  const ios=isIOS(), app=enApp(), nd=PU.not==='nd', no=PU.loc==='no'||(PU.loc==='ok'&&PU.not==='no');
  const fila=(ic,h,p,e)=>`<div class="pf${e==='ok'?' ok':''}"><span class="pi">${icon(e==='ok'?'check':ic)}</span><div><b>${h}</b><p>${p}</p></div></div>`;
  const ajuste=!ios?t('Tocá el ícono a la izquierda de la dirección del sitio, entrá en Permisos y permití ubicación y notificaciones. Después volvé acá.')
    :standalone()?t('En el iPhone, abrí Ajustes, buscá la app y permití ubicación y notificaciones. Después volvé acá.')
    :t('En el iPhone, abrí el menú de la barra de direcciones, entrá en los ajustes del sitio y permití la ubicación. Después volvé acá.');
  let act;
  if(app&&(no||nd)) act=`<p class="pm">${t('Estás dentro de otra aplicación y ahí no se puede activar. Abrí el sitio en Chrome o Safari.')}</p>`+
      (/Android/.test(navigator.userAgent)?`<a class="btn" href="intent://${esc(location.host+location.pathname)}#Intent;scheme=https;end">${t('Abrir en el navegador')}</a>`:'')+
      `<button class="btn ghost" data-p="seguir">${t('Seguir acá sin avisos')}</button>`;
  else if(no) act=`<p class="pm">${t('El permiso está bloqueado en este teléfono.')} ${ajuste}</p><button class="btn" data-p="otra">${t('Ya lo permití')}</button><button class="btn ghost" data-p="seguir">${t('Seguir sin activarlo')}</button>`;
  else if(PU.loc==='') act=`<button class="btn" data-p="loc">${t('Activar la ubicación')}</button>`;
  else if(PU.not==='') act=`<button class="btn" data-p="not">${t('Activar las notificaciones')}</button>${PU.msg?`<button class="btn ghost" data-p="seguir">${t('Seguir sin activarlo')}</button>`:''}`;
  else act=ios&&!standalone()?`<button class="btn" data-p="ins">${t('Instalar la app')}</button><button class="btn ghost" data-p="seguir">${t('Seguir sin avisos por ahora')}</button>`:`<button class="btn" data-p="seguir">${t('Continuar')}</button>`;
  el.innerHTML=`<div class="pc"><div class="langs">${I.LANGS.map(([k,n])=>`<button type="button" data-l="${k}"${k===I.lang()?' class="on"':''}>${esc(n)}</button>`).join('')}</div>`+
    `<img src="icons/logo.png" alt="" width="72" height="72"><h1>${t('Antes de entrar')}</h1>`+
    fila('pin',t('Ubicación'),t('Para que puedan encontrarte si pedís ayuda. Guardamos sólo tu departamento, para avisarte de lo que pasa ahí.'),PU.loc)+
    fila('bell',t('Notificaciones'),nd&&ios?t('En iPhone, los avisos llegan si la app está instalada en la pantalla de inicio.'):nd?t('Este navegador no permite notificaciones.'):t('Para avisarte de lluvia fuerte, inundaciones y cortes de luz o agua en tu zona.'),PU.not)+
    `<div class="pa" aria-live="polite">${act}${PU.msg?`<p class="pm">${PU.msg}</p>`:''}</div>`+
    `<div class="pe"><a class="btn red" href="tel:${esc(C.emergencyTel)}">${t('Llamar al 911')}</a><button class="lnk" data-p="ahora">${t('Estoy en peligro: qué hago ahora?')}</button></div></div>`;
  $$('[data-l]',el).forEach(b=>b.onclick=()=>{ I.setLang(b.dataset.l); relang(); });
  $$('[data-p]',el).forEach(b=>b.onclick=async()=>{ const k=b.dataset.p; PU.msg='';
    if(k==='ahora'){ go('ahora'); return; }
    if(k==='ins'){ hojaInstalar(); return; }
    if(k==='seguir'){ if(PU.not==='nd') store.set('puertaNd',true); PU.paso=true; puerta(); return; }
    b.disabled=true;
    if(k==='loc'){ PU.loc=await pedirLoc(); if(PU.loc==='ok') store.set('puertaLoc',true); }
    if(k==='not'){ PU.not=await pedirNot(); if(!PU.not) PU.msg=t('Sin notificaciones no te podemos avisar de tu pedido ni de las alertas.'); }
    if(k==='otra'){ await puertaEstado(); if(PU.loc==='no'||PU.not==='no') PU.msg=t('Todavía figura bloqueado.'); }
    puerta(); });
}
volverCorreo();
initTabs();
puertaEstado().then(()=>{ S.puerta=true; puerta();
  if(PU.not==='ok') setTimeout(activarClima,3000); });   // quien ya había dado el permiso
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&S.puerta&&!puertaLista()) puertaEstado().then(puerta); });
initGoogle();
/* sin zoom: iOS ignora user-scalable=no */
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{ if(e.touches.length>1&&e.cancelable) e.preventDefault(); },{passive:false});
document.addEventListener('wheel',e=>{ if(e.ctrlKey) e.preventDefault(); },{passive:false});
/* sin seleccionar, copiar ni arrastrar textos y fotos; en los campos se sigue pudiendo pegar */
['contextmenu','selectstart','dragstart'].forEach(t=>document.addEventListener(t,e=>{
  const n=e.target.nodeType===1?e.target:e.target.parentElement;
  if(!n||!n.closest('input,textarea,select')) e.preventDefault(); }));
let lastTouch=0; document.addEventListener('touchend',e=>{ const n=Date.now(); if(n-lastTouch<300&&!e.target.closest('#map,input,textarea,select')) e.preventDefault(); lastTouch=n; },{passive:false});
loadAlerts(); loadDMH();
setInterval(loadAlerts,5*60e3); setInterval(loadDMH,10*60e3);
if(navigator.onLine) setTimeout(async()=>{ await flush();
  // si mientras tanto lo cerraron, que no siga apareciendo
  const ss=store.get('session',null); if(!ss){ if(await buscarAbierto()&&S.view==='home') renderAyuda(); return; }
  if(unsent(ss.id)||S.view==='cuenta') return;
  try{ const r=await fetchStatus(ss), cur=store.get('session',null); if(r&&cur&&cur.id===ss.id&&!anotarEstado(cur,r)&&S.view==='home'&&S.tab==='ayuda') renderAyuda(); }catch(_){}
},1500);
})();
