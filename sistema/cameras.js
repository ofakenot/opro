// Câmeras públicas: só redes oficiais que publicam a imagem abertamente, mais a Windy quando há chave.
// A lista vem pronta em dados/cameras.json (gerada por ferramentas/cameras.mjs); as imagens são sempre ao vivo, direto da fonte.
import {RELE} from './config.js';
let base={redes:[],cams:[]},windy=[],chave='';
export async function carregar(){
  try{const d=await fetch('dados/cameras.json').then(r=>{if(!r.ok)throw 0;return r.json()});base={redes:d.redes,data:d.data,cams:d.cams.map(([id,rede,nome,lat,lon,img,video])=>({id,rede,nome,lat,lon,img,video}))}}catch{}
  return base}
export const redes=()=>base.redes,atualizada=()=>base.data,todas=()=>[...base.cams,...windy],achar=id=>todas().find(c=>c.id===id);
export const rede=c=>c.rede==='windy'?{nome:'Windy',url:c.pagina,credito:'Webcams provided by Windy.com'}:base.redes.find(r=>r.id===c.rede);
const https=u=>/^https:\/\//i.test(u||'')?u:''; // endereço vindo de fora só entra se for https
const km=(a,b)=>{const r=Math.PI/180,x=(b.lon-a.lon)*r*Math.cos((a.lat+b.lat)/2*r),y=(b.lat-a.lat)*r;return Math.hypot(x,y)*6371};
export const perto=(p,max,n)=>todas().map(c=>({c,d:km(p,c)})).filter(x=>x.d<=max).sort((a,b)=>a.d-b.d).slice(0,n);
export const usarWindy=k=>{chave=k;windy=[]};
export async function buscarWindy({lon,lat,zoom}){ // só pede o que está à vista
  if(!chave||zoom<5)return false;const raio=Math.max(5,Math.min(250,Math.round(9000/2**zoom)));
  const r=await(chave==='rele'?fetch(`${RELE}/windy/${lat.toFixed(2)}/${lon.toFixed(2)}/${raio}`):fetch(`https://api.windy.com/webcams/api/v3/webcams?limit=50&include=images,location,urls&nearby=${lat.toFixed(3)},${lon.toFixed(3)},${raio}`,{headers:{'x-windy-api-key':chave}}));
  if(!r.ok)throw Error(r.status);const d=await r.json(),v=new Map(windy.map(c=>[c.id,c]));
  for(const w of d.webcams||[])if(w.location)v.set('w'+w.webcamId,{id:'w'+w.webcamId,rede:'windy',nome:w.title,lat:w.location.latitude,lon:w.location.longitude,img:https(w.images?.current?.preview),pagina:https(w.urls?.detail)||`https://www.windy.com/webcams/${w.webcamId}`,fixa:true});
  windy=[...v.values()].slice(-1500);return true}
export async function imagem(c){ // Singapura troca o endereço a cada foto
  if(c.rede==='sg')for(let i=0;i<5;i++){const q=i?'?date_time='+new Date(Date.now()+8*36e5-i*6e4).toISOString().slice(0,19):'',d=await fetch('https://api.data.gov.sg/v1/transport/traffic-images'+q).then(r=>r.json()),a=d.items[0]?.cameras?.find(x=>'sg'+x.camera_id===c.id);if(a)return https(a.image)}
  if(c.rede==='sg')return null;
  if(c.fixa)return c.img;return c.img+(c.img.includes('?')?'&':'?')+'t='+Math.floor(Date.now()/1000)}
