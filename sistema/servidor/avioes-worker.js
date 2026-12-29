// Servidor mínimo dos aviões ao vivo (Cloudflare Workers, plano gratuito).
// Existe porque a adsb.lol não libera leitura direta por outros sites. Repassa só a consulta por área, guarda 20 s e não registra nada.
// Dados: adsb.lol, licença ODbL 1.0 (uso comercial permitido, com crédito). Chave opcional: variável secreta ADSB_KEY.
const SITES=['https://opro.ac','https://www.opro.ac'];
export default{async fetch(req,env={},ctx){
  const o=req.headers.get('origin')||'',livre=SITES.includes(o)||o===env.SITE_TESTE,h={'content-type':'application/json','vary':'Origin',...(livre?{'access-control-allow-origin':o}:{})};
  const erro=(s,x)=>new Response(JSON.stringify({erro:x}),{status:s,headers:h});
  const m=new URL(req.url).pathname.match(/^\/(-?\d{1,2}(?:\.\d+)?)\/(-?\d{1,3}(?:\.\d+)?)\/(\d{1,3})$/);
  if(req.method!=='GET'||!m)return erro(404,'rota');if(!livre)return erro(403,'origem');
  const lat=Math.round(m[1]*2)/2,lon=Math.round(m[2]*2)/2,raio=Math.min(250,Math.max(25,Math.ceil(m[3]/25)*25));if(Math.abs(lat)>90||Math.abs(lon)>180)return erro(400,'área');
  const u=`https://api.adsb.lol/v2/lat/${lat}/lon/${lon}/dist/${raio}`,cache=globalThis.caches?.default;
  let r=await cache?.match(u);
  if(!r){r=await fetch(u,{headers:env.ADSB_KEY?{'x-api-key':env.ADSB_KEY}:{}});if(!r.ok)return erro(r.status===429?429:502,'fonte');
    r=new Response(await r.text(),{headers:{'cache-control':'public, max-age=20'}});if(cache)ctx.waitUntil(cache.put(u,r.clone()))}
  return new Response(r.body,{headers:h})}};
