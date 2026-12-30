// Mapa mundial contínuo: do globo até a rua, com ruas, relevo e prédios reais carregados conforme a aproximação.
import {temAvioes} from './avioes.js';
import {RELE} from './config.js';
import * as ML from './lib/maplibre-gl.mjs';
import {Protocol} from './lib/pmtiles.js';
import {criarRotas,lonlat} from './rotas.js';
const S3='https://overturemaps-extras-us-west-2.s3.amazonaws.com/',RESERVA='2026-12-16.0';
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches,vazio={type:'FeatureCollection',features:[]};
// a Overture guarda só as duas últimas versões: pergunta qual é a mais nova
const versao=()=>fetch(S3+'?list-type=2&prefix=tiles/&delimiter=/',{signal:AbortSignal.timeout(6000)}).then(r=>r.text()).then(x=>[...x.matchAll(/<Prefix>tiles\/([^/<]+)\/<\/Prefix>/g)].map(m=>m[1]).sort().at(-1)||RESERVA).catch(()=>RESERVA);
const CRED='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps</a> · ESA WorldCover · Terrain Tiles (Mapzen) · Natural Earth · GeoNames · NASA';
const z=(...a)=>['interpolate',['linear'],['zoom'],...a],zx=(...a)=>['interpolate',['exponential',1.6],['zoom'],...a];
const inclina=zm=>zm<4?0:zm<12.5?(zm-4)/8.5*32:zm<15.5?32+(zm-12.5)/3*26:58;

export const VISTAS={mundo:{center:[-54.6,-8],zoom:1.9,bearing:0},pais:{center:[-57.3,-23.9],zoom:5.7,bearing:0},cidade:{center:[-54.6085,-25.5125],zoom:15,bearing:-28},fronteira:{center:[-54.6022,-25.5096],zoom:16.1,bearing:62}};

export async function criarMapa({alvo,inicio,movel,idioma,aoCamera,aoAviao,aoMover}){
  const [rel,rotas]=await Promise.all([versao(),criarRotas()]);
  ML.setWorkerUrl(new URL('./lib/maplibre-gl-worker.mjs',import.meta.url).href);
  const pm=new Protocol();ML.addProtocol('pmtiles',pm.tile);
  const fonte=(n,min,max)=>({type:'vector',url:`pmtiles://${S3}tiles/${rel}/${n}.pmtiles`,...(min?{minzoom:min}:{}),...(max?{maxzoom:max}:{})});
  const nome=['coalesce',['get','@name'],''],classe=(...c)=>['match',['get','class'],c,true,false];
  const via=['all',['==',['get','subtype'],'road'],['==',['geometry-type'],'LineString']];
  const rua=(id,cl,cor,larg,min)=>({id,type:'line',source:'vias','source-layer':'segment',minzoom:min,filter:['all',via,classe(...cl)],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':cor,'line-width':larg,'line-opacity':z(min,0,min+.8,1)}});
  const altura=['case',['has','height'],['to-number',['get','height'],5],['has','num_floors'],['*',3.3,['to-number',['get','num_floors'],1]],['match',['get','class'],['apartments','hotel','office','hospital'],16,['commercial','retail','industrial','warehouse','supermarket'],7,['garage','carport','shed','roof','kiosk'],3,5]];
  let auto=true;
  const m=new ML.Map({container:alvo,...VISTAS[inicio],pitch:inclina(VISTAS[inicio].zoom),minZoom:.8,maxZoom:19,maxPitch:75,attributionControl:false,canvasContextAttributes:{antialias:!movel},pixelRatio:Math.min(devicePixelRatio,movel?1.75:2),
    transformCameraUpdate:({zoom})=>auto?{pitch:inclina(zoom)}:{},
    style:{version:8,projection:{type:'globe'},light:{anchor:'map',position:[1.4,215,42],color:'#cfe0f5',intensity:.3},
      sky:{'sky-color':'#0a1626','horizon-color':'#14304f','fog-color':'#05070B','fog-ground-blend':.62,'horizon-fog-blend':.6,'sky-horizon-blend':.7,'atmosphere-blend':z(0,.35,5,.3,8,0)},
      sources:{
        terra:{type:'image',url:'dados/terra-m.jpg',coordinates:[[-180,85.0511],[180,85.0511],[180,-85.0511],[-180,-85.0511]]},
        paises:{type:'geojson',data:'dados/paises.json'},dem3d:{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:12},relevo:{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:13},
        base:fonte('base',8),vias:fonte('transportation',7),predios:fonte('buildings',13),areas:fonte('divisions',9),
        nomes:{type:'geojson',data:vazio},rota:{type:'geojson',data:vazio},cams:{type:'geojson',data:vazio,cluster:true,clusterRadius:46,clusterMaxZoom:13}},
      layers:[{id:'fundo',type:'background',paint:{'background-color':z(5,'#0b121b',9,'#0a0f16')}},
        {id:'terra',type:'raster',source:'terra',maxzoom:9,paint:{'raster-opacity':z(4,1,8.5,0),'raster-fade-duration':0}},
        {id:'mata',type:'fill',source:'base','source-layer':'land_cover',filter:['==',['get','subtype'],'forest'],paint:{'fill-color':'#10201f','fill-opacity':z(8,0,9,.7,15,.35)}},
        {id:'parque',type:'fill',source:'base','source-layer':'land_use',minzoom:11,filter:['match',['get','subtype'],['park','recreation','golf','protected'],true,false],paint:{'fill-color':'#12261f','fill-opacity':.75}},
        {id:'sombra',type:'hillshade',source:'relevo',minzoom:3,paint:{'hillshade-exaggeration':z(3,.45,8,.6,14,.25),'hillshade-shadow-color':'#010306','hillshade-highlight-color':'#86a9d0','hillshade-accent-color':'#0a1420'}},
        {id:'agua',type:'fill',source:'base','source-layer':'water',filter:['match',['geometry-type'],['Polygon','MultiPolygon'],true,false],paint:{'fill-color':'#0d2f55','fill-opacity':z(8,0,9,1)}},
        {id:'rio',type:'line',source:'base','source-layer':'water',minzoom:9,filter:['all',['==',['geometry-type'],'LineString'],['match',['get','subtype'],['river','stream','canal'],true,false]],paint:{'line-color':'#164a80','line-width':z(9,.5,15,2.5)}},
        {id:'py',type:'fill',source:'paises',maxzoom:9,filter:['==',['get','k'],'PRY'],paint:{'fill-color':'#5a9be0','fill-opacity':z(2,.28,8.5,0)}},
        {id:'fronteira-pais',type:'line',source:'paises',maxzoom:9.5,paint:{'line-color':'#9FD0FF','line-opacity':z(0,.35,5,.7,9.5,0),'line-width':z(0,.6,6,1.4)}},
        {id:'divisa',type:'line',source:'areas','source-layer':'division_boundary',filter:['match',['get','subtype'],['country','region'],true,false],paint:{'line-color':'#9FD0FF','line-opacity':['case',['==',['get','subtype'],'country'],.75,.25],'line-dasharray':[4,3],'line-width':1.2}},
        {id:'r-geral',type:'line',source:'vias','source-layer':'segment',minzoom:8,maxzoom:14,filter:['all',['!',['has','class']],['==',['geometry-type'],'LineString']],paint:{'line-color':'#58789f','line-width':z(8,.35,14,1.3),'line-opacity':z(8,.25,11,.45,14,.6)}},
        rua('r4',['service','track','pedestrian','footway','cycleway','path','steps'],'#1d2734',zx(15,.6,19,7),15),
        rua('r3',['residential','unclassified','living_street'],'#2b3a4c',zx(12,.5,15,2.4,19,20),12.5),
        rua('r2',['tertiary','secondary'],'#425a76',zx(10,.6,15,4.5,19,30),10),
        rua('r1',['primary'],'#5d7da3',zx(8,.6,15,6.5,19,38),8.5),
        rua('r0',['motorway','trunk'],'#85a9d4',zx(6,.5,10,1.6,15,8,19,46),6.5),
        {id:'rota',type:'line',source:'rota',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#9FD0FF','line-width':zx(12,3,18,14),'line-opacity':.85}},
        {id:'predios',type:'fill-extrusion',source:'predios','source-layer':'building',minzoom:13,filter:['!=',['get','is_underground'],true],paint:{
          'fill-extrusion-color':['interpolate',['linear'],altura,3,'#3f4f63',12,'#5f748e',40,'#7f98b6',150,'#a5c3e4'],'fill-extrusion-height':['interpolate',['linear'],['zoom'],13,0,14.4,altura],'fill-extrusion-base':['interpolate',['linear'],['zoom'],13,0,14.4,['coalesce',['get','min_height'],0]],'fill-extrusion-opacity':.94,'fill-extrusion-vertical-gradient':true}},
        {id:'n-rua',type:'symbol',source:'vias','source-layer':'segment',minzoom:14.5,filter:['all',via,classe('motorway','trunk','primary','secondary','tertiary','residential')],layout:{'symbol-placement':'line','text-field':nome,'text-font':['Arial'],'text-size':12,'symbol-spacing':420},paint:{'text-color':'#c4d3e4','text-halo-color':'#05070B','text-halo-width':1.4}},
        {id:'n-bairro',type:'symbol',source:'areas','source-layer':'division',minzoom:11.5,maxzoom:16,filter:['match',['get','subtype'],['neighborhood','macrohood'],true,false],layout:{'text-field':nome,'text-font':['Arial'],'text-size':12.5,'text-max-width':8},paint:{'text-color':'#A3AEBB','text-halo-color':'#05070B','text-halo-width':1.4}},
        {id:'n-cidade',type:'symbol',source:'nomes',filter:['==',['get','t'],'c'],minzoom:3.5,maxzoom:14,layout:{'text-field':['get','n'],'text-font':['Arial'],'text-size':['interpolate',['linear'],['get','p'],20,12,800,15,8000,19],'symbol-sort-key':['-',0,['get','p']],'text-max-width':8},paint:{'text-color':'#F2F4F7','text-halo-color':'#05070B','text-halo-width':1.5}},
        {id:'n-pais',type:'symbol',source:'nomes',filter:['==',['get','t'],'p'],minzoom:1.6,maxzoom:6.5,layout:{'text-field':['get','n'],'text-font':['Arial'],'text-size':z(2,12,6,18),'symbol-sort-key':['get','p'],'text-max-width':7},paint:{'text-color':'#9FD0FF','text-halo-color':'#05070B','text-halo-width':1.5}},
        {id:'cam-g',type:'circle',source:'cams',filter:['has','point_count'],paint:{'circle-color':'#0f2740','circle-stroke-color':'#9FD0FF','circle-stroke-width':1.3,'circle-radius':['step',['get','point_count'],13,25,17,200,22,1000,27],'circle-pitch-alignment':'viewport'}},
        {id:'cam-n',type:'symbol',source:'cams',filter:['has','point_count'],layout:{'text-field':['get','point_count_abbreviated'],'text-font':['Arial'],'text-size':12.5,'text-allow-overlap':true},paint:{'text-color':'#fff'}},
        {id:'cam-1',type:'circle',source:'cams',filter:['!',['has','point_count']],paint:{'circle-color':['case',['==',['get','sel'],1],'#fff','#9FD0FF'],'circle-stroke-color':'#05070B','circle-stroke-width':2,'circle-radius':z(4,4,14,8)}}]}});
  m.addControl(new ML.AttributionControl({compact:true,customAttribution:CRED}),'bottom-left');
  if(movel)alvo.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
  m.on('pitchstart',e=>{if(e.originalEvent)auto=false});
  await new Promise((ok,no)=>{m.once('load',ok);m.once('webglcontextcreationerror',no)});
  // relevo 3D em todo o mundo, menos sobre a Ponte da Amizade: lá a pista afundaria no vale do rio
  let relevo3d=null;const relevar=(c=m.getCenter())=>{const v=!movel&&!(Math.abs(c.lng+54.6)<.09&&Math.abs(c.lat+25.51)<.08);if(v!==relevo3d){relevo3d=v;m.setTerrain(v?{source:'dem3d',exaggeration:1.1}:null)}};
  relevar();m.on('moveend',()=>relevar());m.setSourceTileLodParams?.(4,1.6);
  const [paisN,cids]=await Promise.all(['nomes','cidades'].map(n=>fetch(`dados/${n}.json`).then(r=>r.json())));
  const nomear=l=>{const i={pt:0,es:1,en:2}[l];m.getSource('nomes').setData({type:'FeatureCollection',features:[...paisN.map(p=>({type:'Feature',properties:{t:'p',n:p[i],p:p[6]},geometry:{type:'Point',coordinates:[p[4],p[5]]}})),...cids.map(c=>({type:'Feature',properties:{t:'c',n:c[0],p:c[4]},geometry:{type:'Point',coordinates:[c[2],c[3]]}}))]})};
  nomear(idioma);

  /* câmeras públicas */
  for(const l of['cam-1','cam-g','cam-n']){m.on('mouseenter',l,()=>{m.getCanvas().style.cursor='pointer'});m.on('mouseleave',l,()=>{m.getCanvas().style.cursor=''})}
  m.on('click','cam-1',e=>aoCamera(e.features[0].properties.id));
  m.on('click','cam-g',async e=>{const f=e.features[0],q=await m.getSource('cams').getClusterExpansionZoom(f.properties.cluster_id);ir({center:f.geometry.coordinates,zoom:Math.max(q+.4,m.getZoom()+1.5)})});
  let espera;m.on('moveend',()=>{clearTimeout(espera);espera=setTimeout(()=>{const c=m.getCenter();aoMover({lon:c.lng,lat:c.lat,zoom:m.getZoom()})},350)});

  /* aviões ao vivo */
  {const k=document.createElement('canvas');k.width=k.height=48;const x=k.getContext('2d');x.fillStyle='#FFD66B';x.strokeStyle='#05070B';x.lineWidth=2;x.lineJoin='round';
    x.beginPath();for(const[i,[a,b]]of[[24,3],[27,9],[27,18],[45,29],[45,33],[27,28],[26,38],[32,43],[32,46],[24,44],[16,46],[16,43],[22,38],[21,28],[3,33],[3,29],[21,18],[21,9]].entries())i?x.lineTo(a,b):x.moveTo(a,b);x.closePath();x.fill();x.stroke();m.addImage('aviao',x.getImageData(0,0,48,48),{pixelRatio:2})}
  m.addSource('avioes',{type:'geojson',data:{type:'FeatureCollection',features:[]},attribution:temAvioes?'<a href="https://adsb.lol" target="_blank" rel="noopener">adsb.lol (ODbL)</a>':''});
  m.addLayer({id:'avioes',type:'symbol',source:'avioes',layout:{'icon-image':'aviao','icon-rotate':['get','r'],'icon-rotation-alignment':'map','icon-pitch-alignment':'viewport','icon-size':z(1,.3,4,.55,9,1),'icon-allow-overlap':true}});
  m.on('mouseenter','avioes',()=>{m.getCanvas().style.cursor='pointer'});m.on('mouseleave','avioes',()=>{m.getCanvas().style.cursor=''});m.on('click','avioes',e=>aoAviao(e.features[0].properties.id));
  const area=()=>{const z0=m.getZoom();if(z0<4.5)return null;const c=m.getCenter();return{lat:c.lat,lon:((c.lng+540)%360)-180,raio:z0<7?250:z0<9?150:75}}; // raio em milhas náuticas; 250 é o máximo da fonte

  /* trânsito ao vivo (TomTom): só entra no mapa com a chave de quem usa */
  let relogio=0,chaveT='';const urlT=()=>chaveT==='rele'?`${RELE}/transito/{z}/{x}/{y}?t=${Math.floor(Date.now()/12e4)}`:`https://api.tomtom.com/traffic/map/4/tile/flow/relative/{z}/{x}/{y}.pbf?key=${encodeURIComponent(chaveT)}&t=${Math.floor(Date.now()/12e4)}`;
  function transito(chave,erro){clearInterval(relogio);if(m.getLayer('transito'))m.removeLayer('transito');if(m.getSource('transito'))m.removeSource('transito');chaveT=chave;if(!chave)return;
    m.addSource('transito',{type:'vector',tiles:[urlT()],minzoom:5,maxzoom:18,attribution:'© TomTom'});
    m.addLayer({id:'transito',type:'line',source:'transito','source-layer':'Traffic flow',minzoom:5,layout:{'line-cap':'round','line-join':'round'},paint:{
      'line-color':['case',['==',['get','road_closure'],true],'#8d99a8',['interpolate',['linear'],['get','traffic_level'],.15,'#DC3C3D',.45,'#E76624',.7,'#FBB315',.9,'#338CED']],
      'line-width':zx(6,1.2,12,2.6,18,12),'line-offset':z(12,0,18,6)}},'predios');
    relogio=setInterval(()=>m.getSource('transito')?.setTiles([urlT()]),12e4);erroT=erro}
  let erroT=null;m.on('error',e=>{if(e.sourceId==='transito'&&erroT){const n=e.error?.status;if(n===401||n===403){const f=erroT;erroT=null;f(n);setTimeout(()=>transito(''),0)}}else if(e.sourceId!=='transito')e.error?.name!=='AbortError'&&console.warn('mapa',e.sourceId||'',e.error?.message||e.error)});

  /* ocorrências e unidades simuladas */
  const marca=(el,c)=>new ML.Marker({element:el,anchor:'bottom',opacityWhenCovered:'0'}).setLngLat(c).addTo(m);
  const el=(tag,cls,html='')=>{const e=document.createElement(tag);if(tag==='button')e.type='button';e.className=cls;e.innerHTML=html;return e};
  const pinos=new Map(),unid=new Map();let camadas={sim:true};
  const visivelSim=()=>{const v=camadas.sim&&m.getZoom()>9.5;alvo.classList.toggle('sem-sim',!v);alvo.classList.toggle('sem-pais',m.getZoom()>9.5||m.getZoom()<3.6)};m.on('zoom',visivelSim);
  function ir(v){m.stop();const o={...v};if(!('pitch'in o))auto=true;if(calmo){m.jumpTo({...o,pitch:inclina(o.zoom)});return Promise.resolve()}
    m.flyTo({...o,speed:1.25,curve:1.5,maxDuration:7500,essential:false});return new Promise(ok=>m.once('moveend',ok))}
  function quadro(){let ativo=false;for(const u of unid.values())if(u.cam){ativo=true;const c=u.cam,f=Math.min(1,(performance.now()-c.t0)/c.seg/1000);c.f=f;u.mk.setLngLat(lonlat(...rotas.ponto(c.pts,f*c.l)));if(f>=1){u.no=c.no;u.cam=null;desenhaRotas();c.chegou()}}if(ativo)requestAnimationFrame(quadro);else rodando=false}
  let rodando=false;
  const linha=pts=>{const o=[];for(let i=0;i<pts.length;i+=2)o.push(lonlat(pts[i],pts[i+1]));return o};
  const desenhaRotas=()=>m.getSource('rota').setData({type:'FeatureCollection',features:camadas.sim?[...unid.values()].filter(u=>u.cam).map(u=>({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:linha(u.cam.pts)}})):[]});
  visivelSim();
  return{mapa:m,ir,vista:n=>ir({...VISTAS[n],zoom:VISTAS[n].zoom-(movel?(n==='mundo'?.8:n==='pais'?.75:.9):0)}),zoom:d=>m.zoomTo(m.getZoom()+d),nomear,cids,paisN,transito,
    focar:(x,zz)=>ir({center:lonlat(x,zz),zoom:16.2,bearing:m.getBearing()}),
    camada(n,v){const g={cameras:['cam-g','cam-n','cam-1'],transito:['transito'],avioes:['avioes'],predios:['predios']}[n];if(n==='sim'){camadas.sim=v;visivelSim();desenhaRotas()}else for(const l of g)if(m.getLayer(l))m.setLayoutProperty(l,'visibility',v?'visible':'none')},
    area,avioes(l){m.getSource('avioes').setData({type:'FeatureCollection',features:l.map(a=>({type:'Feature',properties:{id:a.id,r:a.rumo||0},geometry:{type:'Point',coordinates:[a.lon,a.lat]}}))})},
    cameras(l,sel){m.getSource('cams').setData({type:'FeatureCollection',features:l.map(c=>({type:'Feature',properties:{id:c.id,sel:c.id===sel?1:0},geometry:{type:'Point',coordinates:[c.lon,c.lat]}}))})},
    noPerto:rotas.noPerto,distancia:(id,no)=>rotas.rota(unid.get(id).no,no)?.l??1e9,
    porNos(lista){for(const n of lista)marca(el('div','rot no '+(n.fase===1?'forte':''),`<b>${n.nome}</b><i data-tx="fase${n.fase}"></i>`),[n.lon,n.lat])},
    pino(o,clicar){const e=el('button','rot oc sim '+o.prio);e.onclick=ev=>{ev.stopPropagation();clicar(o.id)};pinos.set(o.id,{e,mk:marca(e,lonlat(o.x,o.z))})},
    tirarPino(id){pinos.get(id)?.mk.remove();pinos.delete(id)},rotuloPino(id,h,s){const p=pinos.get(id);if(p){p.e.innerHTML=h;p.e.classList.toggle('sel',!!s)}},
    unidade(id,x,zz){const no=rotas.noPerto(x,zz);unid.set(id,{no,mk:marca(el('div','rot mini un sim',id),lonlat(...rotas.no(no))),cam:null})},
    despachar(id,no,seg,chegou){const u=unid.get(id),r=rotas.rota(u.no,no);if(!r)return null;u.cam={...r,no,seg,chegou,t0:performance.now(),f:0};desenhaRotas();if(!rodando){rodando=true;requestAnimationFrame(quadro)}return r.l},
    faltaUnidade:id=>unid.get(id)?.cam?1-unid.get(id).cam.f:null};
}
