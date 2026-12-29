// Aviões ao vivo pela rede aberta adsb.lol (ODbL 1.0). A OpenSky foi descartada: ela não responde a outros sites
// nem a servidores de nuvem, e só é livre para uso não comercial.
// RELE é o endereço do servidor em servidor/avioes-worker.js. Vazio, a camada não aparece.
// Ao preencher, inclua o mesmo endereço no connect-src da Content-Security-Policy em index.html, senão o navegador bloqueia.
const RELE='';
export const temAvioes=!!RELE;
export function criarAvioes({area,mostrar,estado}){
  let ligado=false,lista=new Map(),relogio=0,passo=0,quando=0,erro='',vez=0,longe=false;
  async function buscar(){clearTimeout(relogio);if(!ligado)return;const eu=++vez,a=area();let espera=30;longe=!a;
    if(document.hidden||!a){if(!a&&lista.size){lista=new Map();mostrar([])}estado();relogio=setTimeout(buscar,15000);return}
    try{const r=await fetch(`${RELE}/${a.lat.toFixed(2)}/${a.lon.toFixed(2)}/${a.raio}`,{signal:AbortSignal.timeout(20000)});if(eu!==vez)return;
      if(!r.ok)throw Error(r.status===429?'cota':'falha');const d=await r.json();if(eu!==vez||!ligado)return;const agora=Date.now();lista=new Map();
      for(const s of d.ac||[])if(s.lat!=null&&s.lon!=null&&s.alt_baro!=='ground')lista.set(s.hex,{id:s.hex,voo:(s.flight||'').trim(),mat:s.r,tipo:s.t,lon:s.lon,lat:s.lat,alt:s.alt_baro*.3048,vel:s.gs*.514444,rumo:s.track,t:agora-1e3*(s.seen_pos||0)});
      erro='';quando=agora}
    catch(e){if(eu!==vez||!ligado)return;erro=e.message==='cota'?'cota':'falha';if(erro==='cota')espera=900}
    desenhar();estado();relogio=setTimeout(buscar,espera*1e3)}
  // entre uma consulta e outra, avança cada avião pela velocidade e pelo rumo informados
  const pos=(a,n)=>{if(!a.vel||a.rumo==null)return{lon:a.lon,lat:a.lat};const m=a.vel*Math.min(150,(n-a.t)/1e3),r=a.rumo*Math.PI/180;return{lat:a.lat+m*Math.cos(r)/111320,lon:a.lon+m*Math.sin(r)/(111320*Math.max(.05,Math.cos(a.lat*Math.PI/180)))}};
  function desenhar(){const n=Date.now();mostrar([...lista.values()].map(a=>({...a,...pos(a,n)})))}
  return{ligar(v){ligado=v&&temAvioes;clearInterval(passo);if(ligado){buscar();passo=setInterval(()=>{if(!document.hidden&&lista.size&&lista.size<1500)desenhar()},1000)}else{vez++;clearTimeout(relogio);lista=new Map();mostrar([]);estado()}},
    mover(){if(!ligado||erro==='cota')return;clearTimeout(relogio);relogio=setTimeout(buscar,Math.max(1200,longe?0:quando+8000-Date.now()))},
    achar:id=>{const a=lista.get(id);return a&&{...a,...pos(a,Date.now())}},info:()=>({ligado,n:lista.size,quando,erro,longe})}}
