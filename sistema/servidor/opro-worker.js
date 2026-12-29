// Servidor do Centro de Comando (Cloudflare Workers). Guarda as chaves como segredos: quem abre o site nunca as recebe,
// e só quem entra na conta da Cloudflare pode adicionar, trocar ou remover.
// Segredos: TOMTOM_KEY (trânsito), WINDY_KEY (webcams), ADSB_KEY (opcional, aviões). Sem o segredo, a camada fica desligada.
// Aviões: adsb.lol, licença ODbL 1.0 (uso comercial permitido, com crédito).
const SITES=['https://opro.ac','https://www.opro.ac'];
const N='(-?\\d{1,3}(?:\\.\\d+)?)';
export default{async fetch(req,env={},ctx){
  const o=req.headers.get('origin')||'',livre=SITES.includes(o)||(!!env.SITE_TESTE&&o===env.SITE_TESTE);
  const h={'vary':'Origin','x-content-type-options':'nosniff',...(livre?{'access-control-allow-origin':o}:{})};
  const json=(s,x)=>new Response(JSON.stringify(x),{status:s,headers:{...h,'content-type':'application/json'}}),erro=(s,x)=>json(s,{erro:x});
  const cam=new URL(req.url).pathname;let m;
  if(req.method!=='GET')return erro(405,'método');if(!livre)return erro(403,'origem');
  if(cam==='/estado')return json(200,{tomtom:!!env.TOMTOM_KEY,windy:!!env.WINDY_KEY});
  // a chave entra só na chamada à fonte; a memória temporária usa o endereço sem ela
  const passar=async(id,url,cab,seg,tipo)=>{const cache=globalThis.caches?.default,k='https://memoria.opro.ac/'+id;let r=await cache?.match(k);
    if(!r){let f;try{f=await fetch(url,{headers:cab})}catch{return erro(502,'fonte')}
      if(!f.ok)return erro([401,403,429].includes(f.status)?f.status:502,'fonte');
      r=new Response(await f.arrayBuffer(),{headers:{'content-type':tipo,'cache-control':'public, max-age='+seg}});if(cache)ctx.waitUntil(cache.put(k,r.clone()))}
    return new Response(r.body,{headers:{...h,'content-type':tipo}})};
  if(m=cam.match(/^\/transito\/(\d{1,2})\/(\d{1,7})\/(\d{1,7})$/)){const[z,x,y]=m.slice(1).map(Number);if(!env.TOMTOM_KEY)return erro(404,'desligado');if(z<5||z>18||x>=2**z||y>=2**z)return erro(400,'bloco');
    return passar(`t/${z}/${x}/${y}`,`https://api.tomtom.com/traffic/map/4/tile/flow/relative/${z}/${x}/${y}.pbf?key=${encodeURIComponent(env.TOMTOM_KEY)}`,{},110,'application/x-protobuf')}
  if(m=cam.match(new RegExp(`^/(avioes|windy)/${N}/${N}/(\\d{1,3})$`))){const passo=m[1]==='windy'?10:2,lat=Math.round(m[2]*passo)/passo,lon=Math.round(m[3]*passo)/passo;if(Math.abs(lat)>90||Math.abs(lon)>180)return erro(400,'área');
    if(m[1]==='avioes'){const raio=Math.min(250,Math.max(25,Math.ceil(m[4]/25)*25));return passar(`a/${lat}/${lon}/${raio}`,`https://api.adsb.lol/v2/lat/${lat}/lon/${lon}/dist/${raio}`,env.ADSB_KEY?{'x-api-key':env.ADSB_KEY}:{},20,'application/json')}
    if(!env.WINDY_KEY)return erro(404,'desligado');const raio=Math.min(250,Math.max(10,Math.ceil(m[4]/10)*10));
    return passar(`w/${lat}/${lon}/${raio}`,`https://api.windy.com/webcams/api/v3/webcams?limit=50&include=images,location,urls&nearby=${lat},${lon},${raio}`,{'x-windy-api-key':env.WINDY_KEY},240,'application/json')}
  return erro(404,'rota')}};
