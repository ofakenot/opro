// Ruas reais de Ciudad del Este como grafo, para calcular o trajeto das unidades na simulação.
const LON=-54.6015,LAT=-25.5095,KX=111320*Math.cos(LAT*Math.PI/180),KY=110770;
export const lonlat=(x,z)=>[LON+x/KX,LAT-z/KY];
export async function criarRotas(){
  const cid=await fetch('dados/cidade.json').then(r=>r.json()),N=cid.nodes;
  const E=cid.edges.map(e=>({k:e[0],a:e[1],b:e[2],pts:[N[e[1]*2],N[e[1]*2+1],...e.slice(3),N[e[2]*2],N[e[2]*2+1]]}));
  const viz=Array.from({length:N.length/2},()=>[]);
  for(const e of E){e.l=0;for(let i=0;i+3<e.pts.length;i+=2)e.l+=Math.hypot(e.pts[i+2]-e.pts[i],e.pts[i+3]-e.pts[i+1]);viz[e.a].push([e.b,e]);viz[e.b].push([e.a,e])}
  const grupo=new Int32Array(viz.length).fill(-1);let maior=[0,0];
  for(let i=0;i<grupo.length;i++)if(grupo[i]<0){let n=0;const f=[i];grupo[i]=i;while(f.length){const a=f.pop();n++;for(const[b]of viz[a])if(grupo[b]<0){grupo[b]=i;f.push(b)}}if(n>maior[1])maior=[i,n]}
  function noPerto(x,z){let m=-1,d=1e12;for(let i=0;i<viz.length;i++)if(grupo[i]===maior[0]){const q=(N[i*2]-x)**2+(N[i*2+1]-z)**2;if(q<d){d=q;m=i}}return m}
  function rota(de,ate){ // Dijkstra, ponderado pela classe da via
    const D=new Float64Array(viz.length).fill(1e12),P=new Array(viz.length),F=[[0,de]],w=[.62,.75,.9,1.2];D[de]=0;
    while(F.length){let m=0;for(let i=1;i<F.length;i++)if(F[i][0]<F[m][0])m=i;const[d,a]=F.splice(m,1)[0];if(a===ate)break;if(d>D[a])continue;
      for(const[b,e]of viz[a]){const n=d+e.l*w[e.k];if(n<D[b]){D[b]=n;P[b]=[a,e];F.push([n,b])}}}
    if(de!==ate&&!P[ate])return null;
    const s=[];for(let a=ate;a!==de;a=P[a][0])s.unshift(P[a]);const pts=[N[de*2],N[de*2+1]];let l=0;
    for(const[a,e]of s){l+=e.l;if(e.a===a)pts.push(...e.pts.slice(2));else for(let i=e.pts.length-4;i>=0;i-=2)pts.push(e.pts[i],e.pts[i+1])}
    return{pts,l}}
  const ponto=(pts,d)=>{for(let i=0;i+3<pts.length;i+=2){const l=Math.hypot(pts[i+2]-pts[i],pts[i+3]-pts[i+1]);if(d<=l){const t=l?d/l:0;return[pts[i]+(pts[i+2]-pts[i])*t,pts[i+1]+(pts[i+3]-pts[i+1])*t]}d-=l}return pts.slice(-2)};
  return{noPerto,rota,ponto,no:i=>[N[i*2],N[i*2+1]]};
}
