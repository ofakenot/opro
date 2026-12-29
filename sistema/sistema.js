// Estado e painéis do Centro de Comando. Mapa, câmeras e trânsito são reais; ocorrências, unidades e placas são simuladas.
import {criarMapa} from './mapa.js';
import {criarPlataforma} from './plataforma.js';
import * as C from './cameras.js';
import {criarAvioes,temAvioes} from './avioes.js';
import {RELE} from './config.js';
// Os campos de chave só aparecem para o dono, em /sistema/?chaves. Com o servidor ligado, as chaves ficam nele e nem existem aqui.
const dono=new URLSearchParams(location.search).has('chaves'),srv={tomtom:false,windy:false};
const $=s=>document.querySelector(s),ls={get:k=>{try{return localStorage.getItem('opro-'+k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem('opro-'+k,v)}catch{}}};
const IDS=['pt','es','en'];
let lg=IDS.includes(ls.get('idioma'))?ls.get('idioma'):'pt';
const p=(pt,es,en)=>({pt,es,en}),t=o=>typeof o==='string'?o:o[lg];
const nf=(n,d=0)=>n.toLocaleString({pt:'pt-BR',es:'es-PY',en:'en-US'}[lg],{maximumFractionDigits:d,minimumFractionDigits:d});
const TZ='America/Asuncion',hms=(d=new Date(),s=true)=>d.toLocaleTimeString('pt-BR',{timeZone:TZ,hour:'2-digit',minute:'2-digit',...(s?{second:'2-digit'}:{})});
const horaPY=()=>+new Date().toLocaleString('en-US',{timeZone:TZ,hour:'numeric',hourCycle:'h23'});
// sorteio com semente, para os gráficos não mudarem a cada abertura
const semente=n=>()=>(n=(n*16807)%2147483647)/2147483647;

/* ---------- textos ---------- */
const TX={centro:p('Centro de Comando','Centro de Comando','Command Centre'),sim:p('Mapa real, operação simulada','Mapa real, operación simulada','Real map, simulated operation'),
 fuso:p('hora do Paraguai','hora de Paraguay','Paraguay time'),perfil:p('Perfil de acesso','Perfil de acceso','Access role'),carga:p('Abrindo o mapa do mundo','Abriendo el mapa del mundo','Opening the world map'),simu:p('simulado','simulado','simulated'),
 piloto:p('operação de demonstração','operación de demostración','demo operation'),fase1:p('piloto proposto','piloto propuesto','proposed pilot'),fase2:p('próxima etapa','próxima etapa','next stage'),fase3:p('etapa nacional','etapa nacional','national stage'),fase4:p('infraestrutura crítica','infraestructura crítica','critical infrastructure'),
 leitura:p('Leitura de placas','Lectura de placas','Plate reading'),brasil:p('Brasil','Brasil','Brazil'),ponte:p('Ponte da Amizade','Puente de la Amistad','Friendship Bridge'),alvo:p('Alerta de roubo','Alerta de robo','Stolen vehicle alert'),
 cam0:p('Fontes','Fuentes','Sources'),cam1:p('Ingestão','Ingesta','Ingestion'),cam2:p('Base de dados','Base de datos','Database'),cam3:p('Modelos de IA','Modelos de IA','AI models'),cam4:p('Decisão','Decisión','Decision')};
const CENAS=[['mundo',p('Mundo','Mundo','World'),'<circle cx="11" cy="11" r="8.5"/><ellipse cx="11" cy="11" rx="3.8" ry="8.5"/><path d="M2.5 11h17"/>'],
 ['pais',p('País','País','Country'),'<path d="M3 4l6-1 3 4 5 1 2 4-3 1-1 6-5-1-1-5-6-2z"/>'],
 ['cidade',p('Cidade','Ciudad','City'),'<path d="M2 19.500h18M4 19V9h5v10M9 19V3h5v16M14 19v-7h4v7"/>'],
 ['fronteira',p('Fronteira','Frontera','Border'),'<path d="M2 9h18M2 17c3-8 15-8 18 0M6.500 9v3.500M11 9v2M15.500 9v3.500"/>'],
 ['plataforma',p('Plataforma','Plataforma','Platform'),'<path d="M11 2.500l8 4-8 4-8-4zM3 11l8 4 8-4M3 15.500l8 4 8-4"/>']];
const PERFIS={operador:p('Operador','Operador','Operator'),comandante:p('Comandante','Comandante','Commander'),auditor:p('Auditor','Auditor','Auditor')};
const PRI={critica:p('Crítica','Crítica','Critical'),alta:p('Alta','Alta','High'),media:p('Média','Media','Medium')};
const DOM={seguranca:p('Segurança','Seguridad','Safety'),mobilidade:p('Mobilidade','Movilidad','Mobility'),fronteiras:p('Fronteiras','Fronteras','Borders'),cidades:p('Cidade','Ciudad','City'),infra:p('Infraestrutura','Infraestructura','Infrastructure')};
const F={camera:p('Câmera','Cámara','Camera'),placa:p('Leitura de placa','Lectura de placa','Plate reading'),chamada:p('Chamada 911','Llamada 911','911 call'),radar:p('Radar','Radar','Radar'),drone:p('Drone','Dron','Drone'),sensor:p('Sensor','Sensor','Sensor'),satelite:p('Satélite','Satélite','Satellite'),publico:p('Dados públicos','Datos públicos','Public data')};
const ST={novo:p('Aguarda decisão','Espera decisión','Awaiting decision'),rota:p('Unidade a caminho','Unidad en camino','Unit on the way'),local:p('Unidade no local','Unidad en el lugar','Unit on scene')};

/* ---------- modelos de ocorrência ---------- */
const MOD=[
 {t:p('Veículo com alerta de roubo','Vehículo con alerta de robo','Vehicle flagged as stolen'),dom:'seguranca',prio:'critica',f:[['placa',.86],['camera',.62]],a:p('Enviar a unidade mais próxima para interceptar','Enviar la unidad más cercana para interceptar','Send the nearest unit to intercept'),l:p('Avenida de acesso à ponte','Avenida de acceso al puente','Bridge access avenue'),x:-1010,z:15},
 {t:p('Embarcação sem identificação','Embarcación sin identificación','Unidentified vessel'),dom:'fronteiras',prio:'alta',f:[['radar',.71],['drone',.66],['camera',.4]],a:p('Enviar unidade à margem e manter o drone na área','Enviar unidad a la orilla y mantener el dron en la zona','Send a unit to the bank and keep the drone overhead'),l:p('Rio Paraná, margem oeste','Río Paraná, margen oeste','Paraná River, west bank'),x:-150,z:760},
 {t:p('Colisão com faixa bloqueada','Colisión con carril bloqueado','Collision blocking a lane'),dom:'mobilidade',prio:'alta',f:[['camera',.74],['chamada',.7]],a:p('Enviar unidade e abrir desvio pela via paralela','Enviar unidad y abrir desvío por la vía paralela','Send a unit and open a detour on the parallel road'),l:p('Corredor sul','Corredor sur','South corridor'),x:-880,z:1180},
 {t:p('Nível de água acima do limite','Nivel de agua sobre el límite','Water level above limit'),dom:'cidades',prio:'media',f:[['sensor',.81],['publico',.45]],a:p('Enviar unidade para fechar a via baixa','Enviar unidad para cerrar la vía baja','Send a unit to close the low road'),l:p('Zona norte, perto do rio Acaray','Zona norte, cerca del río Acaray','North zone, near the Acaray river'),x:-1500,z:-820},
 {t:p('Queda de tensão em subestação','Caída de tensión en subestación','Substation voltage drop'),dom:'infra',prio:'alta',f:[['sensor',.88],['camera',.35]],a:p('Enviar unidade para isolar a área','Enviar unidad para aislar el área','Send a unit to secure the area'),l:p('Zona oeste','Zona oeste','West zone'),x:-2350,z:240},
 {t:p('Aglomeração fora do padrão','Aglomeración fuera de lo normal','Unusual crowd build-up'),dom:'seguranca',prio:'media',f:[['camera',.68],['chamada',.42]],a:p('Enviar unidade para verificar no local','Enviar unidad para verificar en el lugar','Send a unit to check on site'),l:p('Microcentro','Microcentro','City centre'),x:-690,z:240},
 {t:p('Caminhão parado em área restrita','Camión detenido en área restringida','Truck stopped in restricted area'),dom:'fronteiras',prio:'alta',f:[['camera',.72],['placa',.77]],a:p('Enviar unidade para fiscalizar a carga','Enviar unidad para fiscalizar la carga','Send a unit to inspect the cargo'),l:p('Área de aduana','Área de aduana','Customs area'),x:-520,z:-90},
 {t:p('Semáforos sem resposta','Semáforos sin respuesta','Traffic lights not responding'),dom:'mobilidade',prio:'media',f:[['sensor',.79],['camera',.5]],a:p('Enviar unidade para orientar o cruzamento','Enviar unidad para orientar el cruce','Send a unit to direct the junction'),l:p('Zona oeste','Zona oeste','West zone'),x:-1900,z:-330}];
const juntar=f=>1-f.reduce((a,x)=>a*(1-x[1]),1); // fontes independentes sobre o mesmo ponto
const UNI=[['U-01',-1300,120],['U-02',-620,420],['U-03',-1750,-420],['U-04',-1050,1500],['U-05',-420,900],['U-06',-2300,520]];

/* ---------- estado ---------- */
let api=null,plataforma=null,camSel=null,avSel=null,avioes=null,busca='',vis={cameras:true,transito:true,avioes:true,sim:true},chaves={tomtom:ls.get('tomtom')||'',windy:ls.get('windy')||''},estT='',cena='mundo',perfil=PERFIS[ls.get('perfil')]?ls.get('perfil'):'comandante',filtro='todos',sel=null,seq=0,camada=4,tour=0,tabela={};
const occ=[],aud=[],leit=[],ocup=new Set();let fechadas=0;
const tempos=[]; // tempos de resposta calculados na sessão, em min
const pode={despachar:()=>perfil!=='auditor',auditoria:()=>perfil!=='operador',placa:()=>perfil!=='auditor'};
const registrar=(ac,alvo,quem=PERFIS[perfil],q=new Date())=>{aud.unshift({q,quem,ac,alvo});if(aud.length>40)aud.pop()};
const SIS=p('Sistema','Sistema','System');
const rnd=semente(77),curva24=[.34,.26,.2,.18,.24,.42,.66,.86,.95,.9,.88,.92,.9,.86,.88,.93,1,.98,.86,.72,.62,.55,.47,.4];
const serie=(esc,r=rnd,inv)=>curva24.map(v=>Math.round(esc*(inv?(.55+v*.45):v)*(.93+r()*.14)));
const D={sinais:serie(4200),ida:serie(980),volta:serie(1040),resp:curva24.map(v=>+(4.4+v*3.1+rnd()*.8).toFixed(1))};
const jan=a=>{const h=horaPY();return Array.from({length:12},(_,i)=>{const k=(h-11+i+24)%24;return[String(k).padStart(2,'0')+'h',a[k]]})};
const FONTES=[[p('Sensores','Sensores','Sensors'),412,'sensor'],[p('Câmeras','Cámaras','Cameras'),286,'camera'],[p('Dados públicos','Datos públicos','Public data'),38,'publico'],[p('Drones','Drones','Drones'),14,'drone'],[p('Radares','Radares','Radars'),6,'radar'],[p('Satélites','Satélites','Satellites'),5,'satelite']];
const NOS=[{id:'cde',nome:'Ciudad del Este',lon:-54.61,lat:-25.51,fase:1},{id:'pjc',nome:'Pedro Juan Caballero',lon:-55.73,lat:-22.55,fase:2},{id:'enc',nome:'Encarnación',lon:-55.87,lat:-27.33,fase:2},{id:'asu',nome:'Asunción',lon:-57.6,lat:-25.28,fase:3},{id:'ita',nome:'Itaipú',lon:-54.59,lat:-25.1,fase:4}];
const ZON=[[p('Ponte e aduana','Puente y aduana','Bridge and customs'),o=>o.x>-620&&Math.abs(o.z)<200],[p('Microcentro','Microcentro','City centre'),o=>o.x>-1250&&Math.abs(o.z)<450],[p('Zona sul','Zona sur','South zone'),o=>o.z>=450],[p('Zona norte','Zona norte','North zone'),o=>o.z<=-450],[p('Zona oeste','Zona oeste','West zone'),()=>true]];

/* ---------- componentes ---------- */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),tag=()=>`<em class="tag">${t(TX.simu)}</em>`;
const painel=(tit,corpo,extra='',cls='')=>`<section class="p ${cls}"><h2><span>${t(tit)}</span>${extra}</h2>${corpo}</section>`;
const kpis=a=>`<div class="kp">${a.map(([v,r,id])=>`<div><b${id?` id="${id}"`:''}>${v}</b><span>${t(r)}</span></div>`).join('')}</div>`;
const barras=a=>{const m=Math.max(...a.map(x=>x[1]));return a.map(([r,v])=>`<div class="bar"><span>${t(r)}</span><b>${nf(v)}</b><i><u style="width:${v/m*100}%"></u></i></div>`).join('')};
const vTab=p('Ver tabela','Ver tabla','View table'),vGra=p('Ver gráfico','Ver gráfico','View chart');
function grafico(id,tit,sub,series,uni=''){ // área para uma série, colunas espelhadas para duas
  const tb=tabela[id];
  const corpo=tb?`<table><tr><th>${t(p('Hora','Hora','Hour'))}</th>${series.map(s=>`<th class="n">${t(s.n)}</th>`).join('')}</tr>${series[0].d.map((d,i)=>`<tr><td>${d[0]}</td>${series.map(s=>`<td class="n">${nf(s.d[i][1],uni?1:0)}</td>`).join('')}</tr>`).join('')}</table>`
   :`${series.length>1?`<div class="leg">${series.map(s=>`<span><i style="background:${s.c}"></i>${t(s.n)}</span>`).join('')}</div>`:''}<div class="graf" data-g="${id}"><svg role="img" aria-label="${t(tit)}"></svg></div>`;
  G[id]={series,uni};return painel(tit,(sub||'')+corpo,`<button type="button" data-tab="${id}">${t(tb?vGra:vTab)}</button>`);
}
const G={};
function desenhar(){document.querySelectorAll('.graf').forEach(el=>{
  const {series,uni}=G[el.dataset.g],svg=el.querySelector('svg'),W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
  const n=series[0].d.length,mx=Math.max(...series.flatMap(s=>s.d.map(d=>d[1])))*1.12,b=18,fmt=v=>nf(v,uni?1:0)+uni;let s='';
  const X=i=>series.length>1?(i+.5)*W/n:i*W/(n-1);
  if(series.length===1){const Y=v=>H-b-v/mx*(H-b-4),pt=series[0].d.map((d,i)=>[X(i),Y(d[1])]);
    for(const f of[.5,1])s+=`<line x1="0" x2="${W}" y1="${Y(mx/1.12*f)}" y2="${Y(mx/1.12*f)}" stroke="rgba(242,244,247,.1)"/><text x="0" y="${Y(mx/1.12*f)-4}">${fmt(mx/1.12*f)}</text>`;
    const l=pt.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join('');
    s+=`<path d="${l}L${W} ${H-b}L0 ${H-b}Z" fill="#338CED" opacity=".16"/><path d="${l}" fill="none" stroke="#338CED" stroke-width="2"/><circle cx="${pt[n-1][0]}" cy="${pt[n-1][1]}" r="4" fill="#338CED" stroke="#0b0f15" stroke-width="2"/><g class="cur"></g>`;
  }else{const m=(H-b)/2,k=(m-4)/mx,w=Math.min(14,W/n-4);series.forEach((q,j)=>q.d.forEach((d,i)=>{const h=d[1]*k;s+=`<rect x="${X(i)-w/2}" y="${j?m+1:m-1-h}" width="${w}" height="${h}" rx="3" fill="${q.c}"/>`}));s+=`<line x1="0" x2="${W}" y1="${m}" y2="${m}" stroke="rgba(242,244,247,.35)"/>`}
  series[0].d.forEach((d,i)=>{if((n-1-i)%(W<260?4:3)===0)s+=`<text x="${X(i)}" y="${H-2}" text-anchor="${i===n-1&&series.length<2?'end':i===0&&series.length<2?'start':'middle'}">${d[0]}</text>`});
  svg.innerHTML=s;el.querySelector('.dica')?.remove();
  const mv=e=>{const r=svg.getBoundingClientRect(),x=e.clientX-r.left,i=Math.max(0,Math.min(n-1,series.length>1?Math.floor(x/W*n):Math.round(x/W*(n-1))));let d=el.querySelector('.dica');if(!d){d=document.createElement('div');d.className='dica';el.append(d)}
    d.textContent=series[0].d[i][0]+'  '+series.map(q=>(series.length>1?t(q.n)+' ':'')+fmt(q.d[i][1])).join('  ');d.style.left=Math.max(d.offsetWidth/2,Math.min(W-d.offsetWidth/2,X(i)))+'px';
    const c=svg.querySelector('.cur');if(c)c.innerHTML=`<line x1="${X(i)}" x2="${X(i)}" y1="0" y2="${H-b}" stroke="rgba(242,244,247,.5)"/>`};
  svg.onpointermove=mv;svg.onpointerdown=mv;svg.onpointerleave=()=>{el.querySelector('.dica')?.remove();const c=svg.querySelector('.cur');if(c)c.innerHTML=''};
})}

/* ---------- painéis por cena ---------- */
const abertas=()=>occ.length,novas=()=>occ.filter(o=>o.st==='novo').length;
const media=()=>{const a=[...jan(D.resp).slice(-3).map(x=>x[1]),...tempos];return a.reduce((x,y)=>x+y,0)/a.length};
function listaOcc(){const l=occ.filter(o=>filtro==='todos'||o.m.dom===filtro);const ord={critica:0,alta:1,media:2};
  l.sort((a,b)=>(a.st!=='novo')-(b.st!=='novo')||ord[a.prio]-ord[b.prio]||b.q-a.q);
  const usados=Object.keys(DOM);
  return painel(p('Ocorrências abertas','Incidentes abiertos','Open incidents'),`<div class="filt"><button type="button" data-f="todos" aria-pressed="${filtro==='todos'}">${t(p('Todas','Todos','All'))}</button>${usados.map(d=>`<button type="button" data-f="${d}" aria-pressed="${filtro===d}">${t(DOM[d])}</button>`).join('')}</div>`+
  (l.map(o=>`<button type="button" class="oc-l ${o.prio}" data-o="${o.id}"><b>${t(o.m.t)}</b><em>${hms(o.q,false)}</em><span>${t(PRI[o.prio])}. ${t(ST[o.st])}</span></button>`).join('')||`<p>${t(p('Nada aberto neste domínio agora.','Nada abierto en este dominio ahora.','Nothing open in this domain right now.'))}</p>`))}
function detalhe(o){const c=Math.round(juntar(o.m.f)*100);let fim='';
  if(o.st==='novo'){const u=maisPerto(o);o.sug=u;
    fim=`<div class="acao"><small>${t(p('Ação sugerida pela IA','Acción sugerida por la IA','Action suggested by AI'))}</small>${t(o.m.a)}. ${u?`${u.id}, ${nf(u.l/1000,1)} km, ${nf(minutos(u.l),0)} min`:t(p('Sem unidade livre','Sin unidad libre','No unit free'))}</div>
    <div class="btns"><button type="button" class="ok" data-ac="ok" ${pode.despachar()&&u?'':'disabled'}>${t(p('Autorizar envio','Autorizar envío','Authorise dispatch'))}</button><button type="button" data-ac="nao" ${pode.despachar()?'':'disabled'}>${t(p('Descartar','Descartar','Dismiss'))}</button></div>
    <p class="nota">${pode.despachar()?t(p('Nenhuma unidade sai sem a sua autorização. A decisão fica registrada.','Ninguna unidad sale sin tu autorización. La decisión queda registrada.','No unit leaves without your authorisation. The decision is logged.')):t(p('O perfil Auditor só consulta. Troque o perfil no topo para decidir.','El perfil Auditor solo consulta. Cambia el perfil arriba para decidir.','The Auditor role is read only. Switch role at the top to decide.'))}</p>`}
  else if(o.st==='rota')fim=`<div class="acao"><small>${o.un} ${t(p('a caminho','en camino','on the way'))}</small><span id="falta"></span><div class="prog"><i id="prog"></i></div></div><p class="nota">${t(p('Trajeto calculado sobre as ruas reais e exibido em velocidade acelerada.','Trayecto calculado sobre las calles reales y mostrado a velocidad acelerada.','Route computed on the real street grid and shown sped up.'))}</p>`;
  else fim=`<div class="acao"><small>${o.un}</small>${t(p('No local em','En el lugar en','On scene in'))} ${nf(o.min,1)} min</div><div class="btns"><button type="button" class="ok" data-ac="fim" ${pode.despachar()?'':'disabled'}>${t(p('Encerrar ocorrência','Cerrar incidente','Close incident'))}</button></div>`;
  return painel(p('Ocorrência','Incidente','Incident'),`<div class="det ${o.prio}"><div class="selo">${t(PRI[o.prio])}, ${t(DOM[o.m.dom]).toLowerCase()}</div><h3>${t(o.m.t)}</h3><p>${t(o.m.l)}, ${hms(o.q,false)}</p>
  <div class="conf"><b>${c}%</b><p>${t(p('de confiança, cruzando','de confianza, cruzando','confidence, combining'))} ${o.m.f.length} ${t(p('fontes no mesmo ponto','fuentes en el mismo punto','sources at the same point'))}</p></div>
  ${o.m.f.map(([k,v])=>`<div class="bar"><span>${t(F[k])}</span><b>${Math.round(v*100)}%</b><i><u style="width:${v*100}%"></u></i></div>`).join('')}${fim}</div>`,`<button type="button" data-ac="x">${t(p('Voltar à lista','Volver a la lista','Back to list'))}</button>`)}
const listaAud=n=>pode.auditoria()?`<ul class="aud">${aud.slice(0,n).map(a=>`<li>${t(a.ac)}${a.alvo?`: ${t(a.alvo)}`:''}<small>${hms(a.q)}, ${t(a.quem)}</small></li>`).join('')}</ul>`:`<p>${t(p('A auditoria não aparece para o perfil Operador. Cada pessoa vê apenas o que a sua função permite.','La auditoría no aparece para el perfil Operador. Cada persona ve solo lo que su función permite.','The audit log is hidden from the Operator role. Each person sees only what their role allows.'))}</p>`;
const placa=x=>pode.placa()?x.pl:x.pl.slice(0,2)+'•••'+x.pl.slice(-1);
const credito=()=>`<p class="cred">${t(p('Prédios, ruas e rios reais: OpenStreetMap e Overture Maps. Parte das alturas é estimada.','Edificios, calles y ríos reales: OpenStreetMap y Overture Maps. Parte de las alturas es estimada.','Real buildings, streets and rivers: OpenStreetMap and Overture Maps. Some heights are estimated.'))}</p>`;
const CAMD=[
 [p('De onde vem o sinal: radares, satélites, sensores, câmeras, drones e dados públicos.','De dónde viene la señal: radares, satélites, sensores, cámaras, drones y datos públicos.','Where the signal comes from: radars, satellites, sensors, cameras, drones and public data.'),()=>[[nf(FONTES.reduce((a,x)=>a+x[1],0)),p('fontes ligadas','fuentes conectadas','sources connected')],['6',p('tipos de fonte','tipos de fuente','source types')]]],
 [p('Fluxos em tempo real, limpos e unificados antes de entrar na base.','Flujos en tiempo real, limpios y unificados antes de entrar en la base.','Real-time streams, cleaned and unified before they reach the database.'),()=>[[nf(jan(D.sinais).at(-1)[1]),p('sinais por segundo','señales por segundo','signals per second')],['0,8 s'.replace(',',lg==='en'?'.':','),p('do sinal à tela','de la señal a la pantalla','from signal to screen')]]],
 [p('Cada leitura fica guardada, datada e verificável, no ambiente do próprio cliente.','Cada lectura queda guardada, fechada y verificable, en el entorno del propio cliente.','Every reading is stored, dated and verifiable, in the client’s own environment.'),()=>[[nf(jan(D.sinais).reduce((a,x)=>a+x[1]*3600,0)/1e6,0)+' M',p('leituras em 12 horas','lecturas en 12 horas','readings in 12 hours')],['1',p('cliente por instalação','cliente por instalación','client per installation')]]],
 [p('Os modelos cruzam fontes, detectam padrões e dizem o quanto se pode confiar em cada ponto.','Los modelos cruzan fuentes, detectan patrones y dicen cuánto se puede confiar en cada punto.','Models combine sources, detect patterns and state how far each point can be trusted.'),()=>[[Math.round(MOD.reduce((a,m)=>a+juntar(m.f),0)/MOD.length*100)+'%',p('confiança média dos alertas','confianza media de las alertas','average alert confidence')],[nf(abertas()),p('alertas em análise','alertas en análisis','alerts under review')]]],
 [p('Alertas, mapas e ações para quem está em campo. A IA sugere e uma pessoa autoriza.','Alertas, mapas y acciones para quien está en el campo. La IA sugiere y una persona autoriza.','Alerts, maps and actions for people in the field. AI suggests and a person authorises.'),()=>[[nf(novas()),p('aguardam decisão','esperan decisión','awaiting decision')],[nf(fechadas),p('encerradas na sessão','cerrados en la sesión','closed this session')]]]];
const VISTA={
 mundo:()=>[painel(p('Ir para qualquer cidade','Ir a cualquier ciudad','Go to any city'),`<div class="busca"><input id="busca" type="search" autocomplete="off" placeholder="${t(p('Ex.: Assunção, Tóquio, Lisboa','Ej.: Asunción, Tokio, Lisboa','E.g. Asunción, Tokyo, Lisbon'))}" aria-label="${t(p('Cidade','Ciudad','City'))}" value="${esc(busca)}"><ul id="achados">${achados()}</ul></div>`)+pCams(),pAvs()+pTrans()+pWindy()],
 pais:()=>[painel(p('Rede proposta no Paraguai','Red propuesta en Paraguay','Proposed network in Paraguay'),`<table><tr><th>${t(p('Ponto','Punto','Site'))}</th><th class="n">${t(p('Etapa','Etapa','Stage'))}</th></tr>${NOS.map(n=>`<tr><td>${n.nome}</td><td class="n">${t(TX['fase'+n.fase])}</td></tr>`).join('')}</table>`)+painel(p('Por que começar em Ciudad del Este','Por qué empezar en Ciudad del Este','Why start in Ciudad del Este'),`<p>${t(p('É o encontro de três fronteiras, com fluxo intenso na Ponte da Amizade. Um piloto municipal decide mais rápido que um projeto nacional.','Es el encuentro de tres fronteras, con flujo intenso en el Puente de la Amistad. Un piloto municipal decide más rápido que un proyecto nacional.','It is where three borders meet, with heavy flow on the Friendship Bridge. A city pilot decides faster than a national project.'))}</p>`),
  painel(p('Primeiro produto, 4 módulos','Primer producto, 4 módulos','First product, 4 modules'),`<table>${[[p('Câmeras e leitura de placas','Cámaras y lectura de placas','Cameras and plate reading'),'fronteira'],[p('Mapa de ocorrências e envio','Mapa de incidentes y envío','Incident map and dispatch'),'cidade'],[p('Painel do comandante e auditoria','Panel del comandante y auditoría','Commander panel and audit'),'plataforma'],[p('Interface em espanhol, no servidor do cliente','Interfaz en español, en el servidor del cliente','Spanish interface, on the client’s server'),null]].map(([n,c])=>`<tr><td>${t(n)}</td><td class="n">${c?`<button type="button" data-ir="${c}" style="color:var(--gelo);padding:0">${t(p('Abrir','Abrir','Open'))}</button>`:`<button type="button" data-es style="color:var(--gelo);padding:0">${t(p('Ver','Ver','View'))}</button>`}</td></tr>`).join('')}</table>`)],
 cidade:()=>{const z=ZON.map(([n])=>[n,0,0]);for(const o of occ){const i=ZON.findIndex(q=>q[1](o));z[i][1]++;if(o.st==='novo'&&o.prio==='critica')z[i][2]=1}
  const o=occ.find(x=>x.id===sel);
  return[kP(p('Situação agora','Situación ahora','Situation now'),[[nf(abertas()),p('ocorrências abertas','incidentes abiertos','open incidents')],[nf(novas()),p('aguardam decisão','esperan decisión','awaiting decision')],[nf(media(),1)+' min',p('resposta média','respuesta media','average response')],[(UNI.length-ocup.size)+'/'+UNI.length,p('unidades livres','unidades libres','units free')]],'',tag())
  +grafico('resp',p('Tempo de resposta, últimas 12 horas','Tiempo de respuesta, últimas 12 horas','Response time, last 12 hours'),'',[{n:p('Minutos','Minutos','Minutes'),d:jan(D.resp),c:'#338CED'}],' min')
  +painel(p('Por zona','Por zona','By zone'),`<table><tr><th>${t(p('Zona','Zona','Zone'))}</th><th class="n">${t(p('Abertas','Abiertos','Open'))}</th></tr>${z.map(r=>`<tr class="${r[2]?'crit':''}"><td>${t(r[0])}${r[2]?`, ${t(p('crítica sem decisão','crítico sin decisión','critical, undecided'))}`:''}</td><td class="n">${r[1]}</td></tr>`).join('')}</table>`)+credito(),
  (o?detalhe(o):listaOcc())]},
 fronteira:()=>{const a=jan(D.ida),b=jan(D.volta);return[kP(p('Ponte da Amizade','Puente de la Amistad','Friendship Bridge'),[[nf(a.at(-1)[1]+b.at(-1)[1]),p('veículos por hora','vehículos por hora','vehicles per hour')],[`<span id="nlei">${nf(nLeit)}</span>`,p('placas lidas na sessão','placas leídas en la sesión','plates read this session')]],'',tag())
  +grafico('fluxo',p('Fluxo por sentido, últimas 12 horas','Flujo por sentido, últimas 12 horas','Flow by direction, last 12 hours'),'',[{n:p('Entrada no Paraguai','Entrada a Paraguay','Into Paraguay'),d:a,c:'#338CED'},{n:p('Saída para o Brasil','Salida a Brasil','Out to Brazil'),d:b,c:'#E76624'}])
  +painel(p('Últimas leituras de placa','Últimas lecturas de placa','Latest plate readings'),`<div id="leituras">${tabLeit()}</div>`),
  pPerto()+credito()]},
 plataforma:()=>[kP(TX['cam'+camada],CAMD[camada][1](),`<p style="margin-bottom:14px;color:var(--texto)">${t(CAMD[camada][0])}</p>`)+painel(p('Camadas','Capas','Layers'),`<div class="filt" style="flex-direction:column;margin:0">${[4,3,2,1,0].map(i=>`<button type="button" data-c="${i}" aria-pressed="${i===camada}" style="text-align:left;min-height:40px;font-size:15px">${t(TX['cam'+i])}</button>`).join('')}</div>`)+
   painel(p('O que não muda','Lo que no cambia','What never changes'),`<table>${[p('O humano decide, a IA sustenta','El humano decide, la IA sostiene','People decide, AI supports'),p('Os dados pertencem ao cliente','Los datos pertenecen al cliente','Data belongs to the client'),p('Toda ação é rastreável','Toda acción es rastreable','Every action is traceable')].map(x=>`<tr><td>${t(x)}</td></tr>`).join('')}</table>`),
  painel(p('Auditoria','Auditoría','Audit log'),listaAud(12))]};
function kP(tit,k,antes='',ex=''){return painel(tit,antes+kpis(k),ex)}
const pais=c=>{try{return new Intl.DisplayNames([lg],{type:'region'}).of(c)}catch{return c}};
const plano=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function achados(){if(!api)return'';const q=plano(busca.trim());if(q.length<2)return'';const l=[];for(const c of api.cids){if(plano(c[0]).startsWith(q))l.push(c);if(l.length>5)break}
  return l.map(c=>`<li><button type="button" data-lon="${c[2]}" data-lat="${c[3]}"><span>${esc(c[0])}</span><small>${esc(pais(c[1]))}</small></button></li>`).join('')||`<li><small>${t(p('Nenhuma cidade com esse nome.','Ninguna ciudad con ese nombre.','No city with that name.'))}</small></li>`}
function pCams(){const R=C.redes(),n=C.todas().length;return painel(p('Câmeras públicas','Cámaras públicas','Public cameras'),n?`${kpis([[nf(n),p('câmeras no mapa','cámaras en el mapa','cameras on the map')],[nf(R.length),p('redes oficiais','redes oficiales','official networks')]])}<table>${R.map(r=>`<tr><td>${esc(r.nome)}<br><small>${esc(pais(r.pais))}</small></td><td class="n">${nf(r.n)}</td></tr>`).join('')}</table>`:`<p>${t(p('A lista de câmeras não carregou.','La lista de cámaras no cargó.','The camera list did not load.'))}</p>`)}
const usa=k=>srv[k]?'rele':chaves[k],edita=k=>dono&&!srv[k];
function pTrans(){const on=!!usa('tomtom');if((!on||estT==='erro')&&!dono)return'';return painel(p('Trânsito em tempo real','Tránsito en tiempo real','Live traffic'),on?`<p>${estT==='erro'?t(!edita('tomtom')?p('O trânsito está fora do ar no momento.','El tránsito no está disponible en este momento.','Traffic is unavailable right now.'):p('A TomTom recusou a chave. Confira e salve de novo.','TomTom rechazó la clave. Revísala y guárdala de nuevo.','TomTom rejected the key. Check it and save again.')):t(p('Ligado, atualizado a cada 2 minutos. Aproxime de uma cidade coberta.','Activo, se actualiza cada 2 minutos. Acércate a una ciudad cubierta.','On, refreshed every 2 minutes. Zoom into a covered city.'))}</p><div class="cor-t"><span style="--c:#338CED">${t(p('Livre','Libre','Free'))}</span><span style="--c:#FBB315">${t(p('Lento','Lento','Slow'))}</span><span style="--c:#E76624">${t(p('Denso','Denso','Heavy'))}</span><span style="--c:#DC3C3D">${t(p('Parado','Detenido','Stopped'))}</span></div>${edita('tomtom')?`<p class="nota"><button type="button" data-sk="tomtom" style="color:var(--gelo);padding:0">${t(p('Remover chave','Quitar clave','Remove key'))}</button></p>`:''}`
  :`<p>${t(p('Precisa de uma chave gratuita da TomTom. Cole a sua aqui e o trânsito aparece no mapa. Ela fica só neste navegador.','Necesita una clave gratuita de TomTom. Pega la tuya aquí y el tránsito aparece en el mapa. Queda solo en este navegador.','Needs a free TomTom key. Paste yours here and traffic shows on the map. It stays in this browser only.'))}</p><form class="chave" data-chave="tomtom"><input id="chave-tomtom" type="password" autocomplete="off" aria-label="${t(p('Chave da TomTom','Clave de TomTom','TomTom key'))}"><button>${t(p('Ligar','Activar','Turn on'))}</button></form><p class="nota"><a href="https://developer.tomtom.com/" target="_blank" rel="noopener">developer.tomtom.com</a></p>`)+painel(p('Cobertura','Cobertura','Coverage'),`<p>${t(p('A TomTom cobre Brasil, Argentina, Uruguai, Chile, Peru e Colômbia na América do Sul. O Paraguai não está na lista, então do lado paraguaio não há trânsito ao vivo por essa fonte.','TomTom cubre Brasil, Argentina, Uruguay, Chile, Perú y Colombia en Sudamérica. Paraguay no está en la lista, así que del lado paraguayo no hay tránsito en vivo con esa fuente.','In South America TomTom covers Brazil, Argentina, Uruguay, Chile, Peru and Colombia. Paraguay is not listed, so there is no live traffic on the Paraguayan side from this source.'))}</p>`)}
function pWindy(){if(!dono)return'';return painel(p('Mais câmeras do mundo','Más cámaras del mundo','More cameras worldwide'),usa('windy')?`<p>${t(p('Windy ligada: as câmeras aparecem conforme você aproxima.','Windy activa: las cámaras aparecen al acercarte.','Windy is on: cameras appear as you zoom in.'))}</p>${edita('windy')?`<p class="nota"><button type="button" data-sk="windy" style="color:var(--gelo);padding:0">${t(p('Remover chave','Quitar clave','Remove key'))}</button></p>`:''}`:`<p>${t(p('A Windy reúne webcams públicas de muitos países, inclusive onde não há rede oficial aberta. Também pede uma chave gratuita.','Windy reúne webcams públicas de muchos países, incluso donde no hay red oficial abierta. También pide una clave gratuita.','Windy gathers public webcams from many countries, including places without an open official network. It also needs a free key.'))}</p><form class="chave" data-chave="windy"><input id="chave-windy" type="password" autocomplete="off" aria-label="${t(p('Chave da Windy','Clave de Windy','Windy key'))}"><button>${t(p('Ligar','Activar','Turn on'))}</button></form><p class="nota"><a href="https://api.windy.com/keys" target="_blank" rel="noopener">api.windy.com/keys</a></p>`)}
function pCam(){const c=C.achar(camSel);if(!c)return'';const r=C.rede(c);return painel(p('Câmera pública','Cámara pública','Public camera'),`<div class="det"><h3>${esc(c.nome)}</h3><p>${esc(r.nome)}</p><img class="foto" id="foto" alt="${esc(c.nome)}" referrerpolicy="no-referrer"><p id="fotoT"></p><p class="nota"><a href="${esc(r.url)}" target="_blank" rel="noopener">${t(p('Abrir na fonte','Abrir en la fuente','Open at the source'))}</a>. ${esc(r.credito)}</p></div>`,`<button type="button" data-xc>${t(p('Fechar','Cerrar','Close'))}</button>`)}
/* aviões ao vivo */
function pAvs(){if(!temAvioes)return'';const i=avioes?.info();return painel(p('Aviões ao vivo','Aviones en vivo','Live aircraft'),`<div id="avs">${avs(i)}</div>`)}
function avs(i=avioes?.info()){if(!i?.ligado)return`<p>${t(p('Camada desligada. Ligue em Aviões, no alto do mapa.','Capa apagada. Actívala en Aviones, arriba del mapa.','Layer is off. Turn on Aircraft above the map.'))}</p>`;
  if(i.longe)return`<p>${t(p('Aproxime de uma região para ver os aviões que estão voando nela agora.','Acércate a una región para ver los aviones que vuelan en ella ahora.','Zoom into a region to see the aircraft flying there now.'))}</p>`;
  const e=i.erro==='cota'?p('O limite diário da fonte acabou. A camada volta sozinha.','Se agotó el límite diario de la fuente. La capa vuelve sola.','The source daily limit ran out. The layer resumes on its own.'):i.erro?p('A fonte não respondeu. Nova tentativa em instantes.','La fuente no respondió. Se reintenta en breve.','The source did not respond. Retrying shortly.'):null;
  return(i.quando&&!(e&&!i.n)?kpis([[nf(i.n),p('voando nesta região','volando en esta región','airborne in this region')],[hms(new Date(i.quando)),p('última consulta','última consulta','last update')]]):e?'':`<p>${t(p('Consultando os aviões…','Consultando los aviones…','Loading aircraft…'))}</p>`)+(e?`<p>${t(e)}</p>`:'')}
function pAv(){const a=avioes?.achar(avSel);if(!a)return'';const L=[[p('Matrícula','Matrícula','Registration'),esc(a.mat||'–')],[p('Modelo','Modelo','Type'),esc(a.tipo||'–')],[p('Altitude','Altitud','Altitude'),!isFinite(a.alt)?'–':nf(a.alt)+' m'],[p('Velocidade','Velocidad','Speed'),!isFinite(a.vel)?'–':nf(a.vel*3.6)+' km/h'],[p('Rumo','Rumbo','Heading'),a.rumo==null?'–':nf(a.rumo)+'°'],[p('Código ICAO','Código ICAO','ICAO code'),esc(a.id)]];
  return painel(p('Avião','Avión','Aircraft'),`<div class="det" id="av"><h3>${esc(a.voo||a.id)}</h3><table>${L.map(([k,v])=>`<tr><td>${t(k)}</td><td class="n">${v}</td></tr>`).join('')}</table><p class="nota"><a href="https://adsb.lol" target="_blank" rel="noopener">adsb.lol</a>, ODbL 1.0</p></div>`,`<button type="button" data-xa>${t(p('Fechar','Cerrar','Close'))}</button>`)}
function abrirAv(id){camSel=null;avSel=id;api.cameras(C.todas());const a=avioes.achar(id);if(a)api.ir({center:[a.lon,a.lat],zoom:Math.max(8.5,Math.min(11,api.mapa.getZoom()))});pintar();$('#dir').scrollTop=0;if(mov)$('#dir').scrollIntoView({block:'start',behavior:'smooth'})}
function avEstado(){const e=$('#avs');if(e)e.innerHTML=avs();if(avSel&&!avioes.achar(avSel)&&avioes.info().quando){avSel=null;pintar()}else if($('#av'))pintar()}
async function foto(){const c=C.achar(camSel),e=$('#foto');if(!c||!e)return;let u;try{u=await C.imagem(c)}catch{}if($('#foto')!==e)return;if(!u){e.classList.add('erro');$('#fotoT').textContent=t(p('A fonte não respondeu com imagem agora.','La fuente no respondió con imagen ahora.','The source returned no image right now.'));return}const i=new Image();i.referrerPolicy='no-referrer';
  i.onload=()=>{e.src=i.src;e.classList.remove('erro');const x=$('#fotoT');if(x)x.textContent=t(p('Imagem buscada às ','Imagen obtenida a las ','Image fetched at '))+hms()};i.onerror=()=>{e.classList.add('erro');const x=$('#fotoT');if(x)x.textContent=t(p('A fonte não respondeu com imagem agora.','La fuente no respondió con imagen ahora.','The source returned no image right now.'))};i.src=u}
setInterval(()=>{if(!document.hidden)foto()},30000);
function abrirCam(id){avSel=null;camSel=id;api.cameras(C.todas(),id);const c=C.achar(id);if(c)api.ir({center:[c.lon,c.lat],zoom:Math.max(15.4,api.mapa.getZoom())});pintar();$('#dir').scrollTop=0;if(mov)$('#dir').scrollIntoView({block:'start',behavior:'smooth'})}
function pPerto(){const l=C.perto({lat:-25.5095,lon:-54.6015},40,6);return painel(p('Câmeras públicas perto da ponte','Cámaras públicas cerca del puente','Public cameras near the bridge'),l.length?`<div class="lista-cam">${l.map(({c,d})=>`<button type="button" data-cam="${esc(c.id)}"><span>${esc(c.nome)}</span><small>${nf(d,1)} km</small></button>`).join('')}</div>`:`<p>${t(p('Nenhuma rede oficial aberta cobre este ponto agora.','Ninguna red oficial abierta cubre este punto ahora.','No open official network covers this spot right now.'))}</p><p class="nota"><a href="https://balticlivecam.com/cameras/brazil/foz-do-iguacu/friendship-bridge" target="_blank" rel="noopener">${t(p('Ver a ponte ao vivo na Baltic Live Cam','Ver el puente en vivo en Baltic Live Cam','Watch the bridge live on Baltic Live Cam'))}</a></p>`)}
let nLeit=0;const tabLeit=()=>`<table><tr><th>${t(p('Placa','Placa','Plate'))}</th><th>${t(p('Sentido','Sentido','Direction'))}</th><th class="n">${t(p('Hora','Hora','Time'))}</th></tr>${leit.slice(0,7).map(l=>`<tr class="${l.al?'crit':''}"><td><span class="placa">${placa(l)}</span>${l.al?`<br>${t(TX.alvo)}`:''}</td><td>${t(l.s<0?p('Entrada','Entrada','In'):p('Saída','Salida','Out'))}</td><td class="n">${hms(l.q)}</td></tr>`).join('')}</table>`;

/* ---------- desenho da interface ---------- */
const mov=matchMedia('(max-width:980px)').matches;
function textos(){chips();api?.nomear(lg);document.documentElement.lang=lg==='pt'?'pt-BR':lg;$('#tCentro').textContent=t(TX.centro);$('#tSim').textContent=t(TX.sim);$('#tFuso').textContent=t(TX.fuso);$('#tPerfil').textContent=t(TX.perfil);$('#tCarga').textContent=t(TX.carga);
  $('#perfil').innerHTML=Object.keys(PERFIS).map(k=>`<option value="${k}" ${k===perfil?'selected':''}>${t(PERFIS[k])}</option>`).join('');$('#perfil').setAttribute('aria-label',t(TX.perfil));
  document.querySelectorAll('#idioma button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lg));$('#idioma').setAttribute('aria-label',t(p('Idioma','Idioma','Language')));
  $('#centro').innerHTML='<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="4"/><path d="M10 1v4M10 15v4M1 10h4M15 10h4"/></svg>';$('#centro').setAttribute('aria-label',t(p('Centralizar','Centrar','Recentre')));
  $('#cenas').innerHTML=CENAS.map(([id,n,ic])=>`<button type="button" data-ir="${id}" aria-current="${id===cena}"><svg viewBox="0 0 22 22" aria-hidden="true">${ic}</svg>${t(n)}</button>`).join('')+`<button type="button" class="tour" data-tour aria-pressed="${!!tour}">${tour?t(p('Parar','Parar','Stop')):t(p('Apresentar','Presentar','Present'))}</button>`;
  document.querySelectorAll('[data-tx]').forEach(e=>{e.textContent=t(TX[e.dataset.tx])});occ.forEach(rotP)}
function pintar(novo){document.body.dataset.cena=cena;let[a,b]=VISTA[cena]();if(camSel&&cena!=='plataforma')b=pCam()+b;else if(avSel&&cena!=='plataforma')b=pAv()+b;const e=$('#esq'),d=$('#dir'),se=e.scrollTop,sd=d.scrollTop;document.body.classList.toggle('sem',!novo);e.innerHTML=a;d.innerHTML=b;
  if(novo){e.scrollTop=d.scrollTop=0;const q=$('#paineis');if(q)q.scrollTop=0}else{e.scrollTop=se;d.scrollTop=sd}
  desenhar();foto();andamento()}
const rotP=o=>api?.rotuloPino(o.id,`<span>${mov&&o.id!==sel?t(PRI[o.prio]):t(o.m.t)}${o.st!=='novo'?`<i>${t(ST[o.st])}</i>`:''}</span>`,o.id===sel);
let avT;function avisar(x){const a=$('#aviso');a.textContent=t(x);a.classList.add('on');clearTimeout(avT);avT=setTimeout(()=>a.classList.remove('on'),3400)}
async function irPara(c){if(!CENAS.some(x=>x[0]===c)||(c===cena&&!api))return;cena=c;sel=null;camSel=null;avSel=null;api?.cameras(C.todas());occ.forEach(rotP);history.replaceState(null,'','#'+c);
  document.querySelectorAll('#cenas [data-ir]').forEach(b=>b.setAttribute('aria-current',b.dataset.ir===c));pintar(true);aplicar();if(c!=='plataforma')await api?.vista(c)}
function aplicar(){const f=cena==='plataforma';$('#palco').classList.toggle('na-plat',f);plataforma?.ativar(f)}

/* ---------- ocorrências ---------- */
const VEL=42,minutos=m=>Math.max(1,m/1000/VEL*60+.6); // km/h em rua, mais a partida
function maisPerto(o){let m=null;for(const[id]of UNI)if(!ocup.has(id)){const l=api?.distancia(id,o.no)??1e9;if(l<1e8&&(!m||l<m.l))m={id,l}}return m}
function abrir(i,min=0){const m=MOD[i],o={id:++seq,i,m,prio:m.prio,x:m.x,z:m.z,st:'novo',q:new Date(Date.now()-min*6e4)};o.no=api.noPerto(o.x,o.z);occ.push(o);api.pino(o,escolher);rotP(o);registrar(p('Alerta gerado','Alerta generada','Alert raised'),m.t,SIS,o.q);return o}
function escolher(id){sel=id;const o=occ.find(x=>x.id===id);occ.forEach(rotP);if(o){api.focar(o.x,o.z);registrar(p('Ocorrência consultada','Incidente consultado','Incident viewed'),o.m.t)}pintar();$('#dir').scrollTop=0;if(mov&&o)$('#dir').scrollIntoView({block:'start',behavior:'smooth'})}
function agir(ac){const o=occ.find(x=>x.id===sel);
  if(ac==='x'){sel=null;occ.forEach(rotP);return pintar()}
  if(!o||!pode.despachar())return;
  if(ac==='ok'&&o.st==='novo'){const u=maisPerto(o);if(!u)return;const seg=Math.min(26,Math.max(8,minutos(u.l)*5));
    const l=api.despachar(u.id,o.no,seg,()=>{o.st='local';registrar(p('Unidade no local','Unidad en el lugar','Unit on scene'),o.m.t,u.id);tempos.push(o.min);rotP(o);if(cena!=='mundo')pintar();avisar(p(`${u.id} chegou ao local`,`${u.id} llegó al lugar`,`${u.id} is on scene`))});
    if(l==null)return;ocup.add(u.id);o.un=u.id;o.min=minutos(l);o.st='rota';registrar(p('Envio autorizado','Envío autorizado','Dispatch authorised'),o.m.t);rotP(o);avisar(p(`${u.id} a caminho`,`${u.id} en camino`,`${u.id} on the way`))}
  if(ac==='nao'){registrar(p('Alerta descartado','Alerta descartada','Alert dismissed'),o.m.t);fecharO(o);avisar(p('Alerta descartado e registrado','Alerta descartada y registrada','Alert dismissed and logged'))}
  if(ac==='fim'){registrar(p('Ocorrência encerrada','Incidente cerrado','Incident closed'),o.m.t);ocup.delete(o.un);fechadas++;fecharO(o);avisar(p('Ocorrência encerrada','Incidente cerrado','Incident closed'))}
  pintar()}
function fecharO(o){occ.splice(occ.indexOf(o),1);api.tirarPino(o.id);sel=null;occ.forEach(rotP)}
function andamento(){const o=occ.find(x=>x.id===sel),b=$('#prog');if(!o||!b||o.st!=='rota')return;const r=api.faltaUnidade(o.un)??0;b.style.width=(1-r)*100+'%';$('#falta').textContent=`${t(p('Faltam','Faltan','Remaining'))} ${nf(r*o.min,1)} min`}

/* ---------- placas fictícias ---------- */
const LT='ABCDEFGHJKLMNPRSTUVXYZ',rL=()=>LT[Math.random()*LT.length|0],rN=()=>Math.random()*10|0;let ult=0;
function lerPlaca(s){nLeit++;const ag=Date.now(),al=nLeit>4&&ag-ult>38000;if(al)ult=ag;
  leit.unshift({pl:rL()+rL()+rL()+rL()+' '+rN()+rN()+rN(),s,al,q:new Date()});leit.length=Math.min(leit.length,12);
  if(cena==='fronteira'){const l=$('#leituras');if(l)l.innerHTML=tabLeit();const n=$('#nlei');if(n)n.textContent=nf(nLeit);
    if(al)avisar(p('Placa com alerta de roubo na ponte','Placa con alerta de robo en el puente','Plate flagged as stolen on the bridge'))}
  if(al)registrar(p('Alerta de placa','Alerta de placa','Plate alert'),TX.ponte,SIS);return al}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
  if(!('tour'in d)&&tour&&b.closest('#cenas,aside'))pararTour();
  if(b.matches('.marca')){e.preventDefault();irPara('cidade')}
  else if(d.ir)irPara(d.ir);else if('tour'in d)tour?pararTour():tocarTour();
  else if('es'in d||d.l){lg=d.l||'es';ls.set('idioma',lg);textos();pintar()}
  else if(d.f){filtro=d.f;pintar()}else if(d.o)escolher(+d.o);else if(d.ac)agir(d.ac);
  else if(d.tab){tabela[d.tab]=!tabela[d.tab];pintar()}else if(d.c)verCamada(+d.c);
  else if(d.lon){busca='';api.ir({center:[+d.lon,+d.lat],zoom:14.8,bearing:-20});pintar()}else if(d.cam)abrirCam(d.cam);else if('xa'in d){avSel=null;pintar()}else if('xc'in d){camSel=null;api.cameras(C.todas());pintar()}
  else if(d.v){vis[d.v]=!vis[d.v];api?.camada(d.v,vis[d.v]);if(d.v==='avioes'){avSel=null;avioes?.ligar(vis.avioes);pintar()}chips();if(d.v==='transito'&&vis.transito&&!usa('tomtom')){if(cena!=='mundo')irPara('mundo');avisar(p('Falta a chave da TomTom, no painel ao lado','Falta la clave de TomTom, en el panel','The TomTom key is missing, see the panel'))}}
  else if(d.sk){salvarChave(d.sk,'')}
  else if(b.id==='mais')cena==='plataforma'?plataforma.zoom(.75):api?.zoom(1);else if(b.id==='menos')cena==='plataforma'?plataforma.zoom(1.33):api?.zoom(-1);else if(b.id==='centro')cena==='plataforma'?plataforma.voltar():api?.vista(cena)});
document.addEventListener('input',e=>{if(e.target.id==='busca'){busca=e.target.value;$('#achados').innerHTML=achados()}});
document.addEventListener('submit',e=>{e.preventDefault();const k=e.target.dataset.chave;if(k)salvarChave(k,e.target.querySelector('input').value.trim())});
function salvarChave(k,v){chaves[k]=v;ls.set(k,v);if(k==='tomtom'){estT='';ligarT()}else{C.usarWindy(usa('windy'));api.cameras(C.todas());mover()}chips();pintar()}
const ligarT=()=>{api.transito(usa('tomtom'),()=>{estT='erro';chips();if(dono)avisar(p('A TomTom recusou a chave','TomTom rechazó la clave','TomTom rejected the key'));if(cena==='mundo')pintar()});api.camada('transito',vis.transito)};
async function mover(e){avioes?.mover();const c=api.mapa.getCenter();try{if(await C.buscarWindy(e||{lon:c.lng,lat:c.lat,zoom:api.mapa.getZoom()})){api.cameras(C.todas(),camSel);if(!sel&&!camSel&&!document.activeElement?.matches('input'))pintar()}}catch(x){if(/401|403/.test(x.message)){if(dono)avisar(p('A Windy recusou a chave','Windy rechazó la clave','Windy rejected the key'));C.usarWindy('')}}}
function chips(){$('#camadas').innerHTML=[['cameras',p('Câmeras','Cámaras','Cameras')],...((usa('tomtom')&&estT!=='erro')||dono?[['transito',p('Trânsito','Tránsito','Traffic')]]:[]),...(temAvioes?[['avioes',p('Aviões','Aviones','Aircraft')]]:[]),['sim',p('Ocorrências','Incidentes','Incidents')]].map(([k,n])=>`<button type="button" data-v="${k}" aria-pressed="${vis[k]&&(k!=='transito'||!!usa('tomtom')&&estT!=='erro')}">${t(n)}</button>`).join('')}
$('#perfil').addEventListener('change',e=>{perfil=e.target.value;ls.set('perfil',perfil);registrar(p('Perfil trocado para','Perfil cambiado a','Role switched to'),PERFIS[perfil]);pintar()});
addEventListener('hashchange',()=>irPara(location.hash.slice(1)));
addEventListener('keydown',e=>{if(e.target.matches('select,input'))return;if(e.key==='Escape'){if(tour)pararTour();else if(avSel){avSel=null;pintar()}else if(camSel){camSel=null;api.cameras(C.todas());pintar()}else if(sel)agir('x')}const n=+e.key;if(n>=1&&n<=5&&!e.metaKey&&!e.ctrlKey)irPara(CENAS[n-1][0])});
const verCamada=i=>{camada=i;plataforma?.camada(i);pintar()};
function tocarTour(){let i=0;irPara('mundo');tour=setInterval(()=>{i++;if(i>=5)return pararTour();irPara(CENAS[i][0])},13000);textos()}
function pararTour(){clearInterval(tour);tour=0;textos()}
let rz;new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(desenhar,80)}).observe($('#esq'));
if(mov){const q=document.createElement('div');q.id='paineis';$('#esq').before(q);q.append($('#esq'),$('#dir'))}
matchMedia('(max-width:980px)').addEventListener('change',()=>location.reload());

/* ---------- partida ---------- */
const ini=location.hash.slice(1);if(CENAS.some(x=>x[0]===ini))cena=ini;
textos();setInterval(()=>{$('#hora').textContent=hms();andamento();},1000);$('#hora').textContent=hms();
$('#barra').style.width='35%';
plataforma=criarPlataforma({canvas:$('#tela'),palco:$('#palco'),rotulos:$('#rotulos'),movel:mov,clicar:verCamada});
Promise.all([criarMapa({alvo:$('#mapa'),inicio:cena==='plataforma'?'mundo':cena,movel:mov,idioma:lg,aoCamera:abrirCam,aoAviao:abrirAv,aoMover:mover}),C.carregar(),RELE?fetch(RELE+'/estado',{signal:AbortSignal.timeout(6000)}).then(r=>r.json()).then(e=>{srv.tomtom=!!e.tomtom;srv.windy=!!e.windy}).catch(()=>{}):0]).then(([a])=>{
  api=a;for(const[id,x,z]of UNI)a.unidade(id,x,z);a.porNos(NOS);a.cameras(C.todas());C.usarWindy(usa('windy'));if(usa('tomtom'))ligarT();
  [[4,31],[7,22],[2,14],[1,6],[0,1]].forEach(([i,m])=>abrir(i,m));
  avioes=criarAvioes({area:api.area,mostrar:l=>api.avioes(l),estado:avEstado});avioes.ligar(vis.avioes);
  textos();aplicar();pintar(true);$('#carga').classList.add('fim');mover();
  setInterval(()=>{if(document.hidden||occ.length>=6)return;const l=MOD.map((_,i)=>i).filter(i=>!occ.some(o=>o.i===i));const o=abrir(l[Math.random()*l.length|0]);if(cena==='cidade'&&!sel&&!camSel){pintar();avisar(o.m.t)}},32000);
  setInterval(()=>{if(!document.hidden&&cena==='fronteira')lerPlaca(Math.random()<.5?1:-1)},2200);
}).catch(e=>{console.error(e);$('#tCarga').textContent=t(p('O mapa não abriu. Atualize a página ou tente outro navegador.','El mapa no abrió. Actualiza la página o prueba otro navegador.','The map did not open. Reload or try another browser.'))});
