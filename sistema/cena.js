// Cena 3D da OPRO: cinco escalas do mesmo espaço (mundo, país, cidade, fronteira, plataforma).
import * as T from './lib/three.module.js';

export const CORES={fundo:0x05070B,gelo:0x9FD0FF,azul:0x338CED,laranja:0xE76624,critico:0xDC3C3D,alerta:0xFBB315,texto:0xF2F4F7};
const V=(x,y,z)=>new T.Vector3(x,y,z);
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function criarCena({canvas,palco,rotulos,movel,aoCarregar}){
  const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio,movel?1.75:2));
  R.setClearColor(CORES.fundo);
  const cam=new T.PerspectiveCamera(38,1,1,20000);

  /* ---------- carga dos dados ---------- */
  const total=5;let feitos=0;
  const passo=p=>p.then(v=>{aoCarregar(++feitos/total);return v});
  const json=u=>passo(fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()}));
  const tex=u=>passo(new T.TextureLoader().loadAsync(u).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}));
  const [cid,pred,pais,tTerra,tRelevo]=await Promise.all([json('dados/cidade.json'),json('dados/predios.json'),json('dados/pais.json'),tex('dados/terra.jpg'),tex('dados/relevo.jpg')]);

  /* ---------- utilidades ---------- */
  // faixa de luz que corre ao longo de uv.x
  const fluxos=[];
  function matFluxo(cor,{base=.18,vel=.5,rep=1}={}){
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
      uniforms:{t:{value:0},c:{value:new T.Color(cor)},base:{value:base},vel:{value:vel},rep:{value:rep}},
      vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 u;uniform float t,base,vel,rep;uniform vec3 c;void main(){float f=fract(u.x*rep-t*vel);float a=base+pow(f,5.)*(1.-base);gl_FragColor=vec4(c,a);}'});
    fluxos.push(m);return m;
  }
  function fita(pts,larg,y,rolo){ // pts:[x,z,...] acrescenta uma fita plana ao rolo
    let L=0;
    for(let i=0;i+3<pts.length;i+=2){
      const ax=pts[i],az=pts[i+1],bx=pts[i+2],bz=pts[i+3],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(!l)continue;
      const nx=-dz/l*larg/2,nz=dx/l*larg/2,ex=dx/l*larg*.3,ez=dz/l*larg*.3;
      const p=[[ax-ex+nx,az-ez+nz,L],[ax-ex-nx,az-ez-nz,L],[bx+ex+nx,bz+ez+nz,L+l],[bx+ex-nx,bz+ez-nz,L+l]];
      for(const k of[0,2,1,1,2,3]){rolo.p.push(p[k][0],y,p[k][1]);rolo.u.push(p[k][2],0)}
      L+=l;
    }
    return L;
  }
  function geoRolo(r,comp){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(r.p,3));
    if(comp)for(let i=0;i<r.u.length;i+=2)r.u[i]/=comp;g.setAttribute('uv',new T.Float32BufferAttribute(r.u,2));return g}
  function forma(aneis,fx,fz){ // anel externo + furos, em coordenadas planas
    const pt=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new T.Vector2(fx(a[i]),-fz(a[i+1])));return o};
    const s=new T.Shape(pt(aneis[0]));for(const h of aneis.slice(1))s.holes.push(new T.Path(pt(h)));return s;
  }
  const linhas=(segs,cor,op)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(segs,3));
    return new T.LineSegments(g,new T.LineBasicMaterial({color:cor,transparent:true,opacity:op}))};
  const brilho=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
  const halo=(cor,tam)=>{const s=new T.Sprite(new T.SpriteMaterial({map:brilho,color:cor,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.scale.setScalar(tam);return s};

  /* ---------- rótulos em HTML sobre a cena ---------- */
  const rots=new Set();
  function rotulo(cena,pos,html,{cls='',clique,visivel,alt=0}={}){
    const el=document.createElement(clique?'button':'div');if(clique){el.type='button';el.onclick=clique}
    el.className='rot '+cls;el.innerHTML=html;el.hidden=true;rotulos.append(el);
    const r={cena,pos,el,visivel,alt,tirar(){el.remove();rots.delete(r)}};rots.add(r);return r;
  }

  /* ================= MUNDO ================= */
  const mundo=new T.Scene();
  const esf=(lat,lon,r=1)=>{const p=(90-lat)*Math.PI/180,q=(lon+180)*Math.PI/180;return V(-r*Math.sin(p)*Math.cos(q),r*Math.cos(p),r*Math.sin(p)*Math.sin(q))};
  const CDE=esf(-25.51,-54.61);
  mundo.add(new T.Mesh(new T.SphereGeometry(1,96,64),new T.MeshStandardMaterial({map:tTerra,roughness:.85,metalness:.05,emissive:0x0b1d33,emissiveIntensity:.35})));
  const sol=new T.DirectionalLight(0xdcebff,3.4);sol.position.copy(esf(18,-88,5));mundo.add(sol,new T.AmbientLight(0x5f86b8,.35));
  mundo.add(new T.Mesh(new T.SphereGeometry(1.13,64,48),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
    vertexShader:'varying vec3 n,p;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);p=normalize(m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader:'varying vec3 n,p;void main(){float d=max(dot(n,p),0.);float a=pow(smoothstep(.0,.5,d),3.4)*.62;gl_FragColor=vec4(.42,.68,1.,a);}'})));
  {const s=[];for(const c of pais.costa)for(let i=0;i+3<c.length;i+=2)for(const k of[i,i+2]){const p=esf(c[k+1]/10,c[k]/10,1.0015);s.push(p.x,p.y,p.z)}mundo.add(linhas(s,CORES.gelo,.32))}
  {const p=[];for(let i=0;i<1400;i++){const v=V().randomDirection().multiplyScalar(18+Math.random()*10);p.push(v.x,v.y,v.z)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));mundo.add(new T.Points(g,new T.PointsMaterial({color:0xbcd4ee,size:1.3,sizeAttenuation:false,transparent:true,opacity:.65})))}
  const sats=[[.95,.3,1.34,.16],[1.75,1.5,1.42,.13],[.55,2.6,1.38,-.15],[2.2,.2,1.5,.11],[1.3,3.6,1.3,.19]].map(([inc,no,r,v],i)=>{
    const g=new T.Group();g.rotation.set(inc,no,0,'YXZ');
    const c=[];for(let k=0;k<128;k++)for(const j of[k,k+1]){const a=j/128*Math.PI*2;c.push(Math.cos(a)*r,0,Math.sin(a)*r)}
    g.add(linhas(c,CORES.gelo,.16));
    const o=new T.Group(),corpo=new T.Mesh(new T.BoxGeometry(.016,.016,.024),new T.MeshBasicMaterial({color:0xffffff})),asa=new T.Mesh(new T.BoxGeometry(.075,.002,.018),new T.MeshBasicMaterial({color:0x6aa7e8}));
    o.add(corpo,asa,halo(CORES.gelo,.09));g.add(o);mundo.add(g);
    const lk=new T.Line(new T.BufferGeometry().setFromPoints([V(),V()]),new T.LineBasicMaterial({color:CORES.gelo,transparent:true,opacity:.7,blending:T.AdditiveBlending}));mundo.add(lk);
    const s={g,o,r,v,a:i*1.9+.6,lk,w:V(),liga:false};
    rotulo('mundo',s.w,`SAT ${String(i+1).padStart(2,'0')}`,{cls:'mini',visivel:()=>frente(s.w)});return s});
  const frente=p=>{const d=cam.position.clone().sub(p).normalize();const b=p.dot(d);return !(b<0&&p.lengthSq()-b*b<1)};
  const pCDE=halo(CORES.gelo,.12);pCDE.position.copy(CDE).multiplyScalar(1.01);mundo.add(pCDE);
  const anelCDE=new T.Mesh(new T.RingGeometry(.9,1,48),new T.MeshBasicMaterial({color:CORES.gelo,transparent:true,side:T.DoubleSide,depthWrite:false}));
  anelCDE.position.copy(CDE).multiplyScalar(1.004);anelCDE.lookAt(CDE.clone().multiplyScalar(2));mundo.add(anelCDE);
  rotulo('mundo',CDE.clone().multiplyScalar(1.01),'<b>Ciudad del Este</b><i data-tx="piloto"></i>',{cls:'forte',visivel:()=>frente(CDE.clone().multiplyScalar(1.01)),alt:14});

  /* ================= PAÍS ================= */
  const terra=new T.Scene();terra.fog=new T.Fog(CORES.fundo,150,300);
  const KP=Math.cos(23.4*Math.PI/180)*10,px=l=>(l+58.4)*KP,pz=l=>-(l+23.4)*10;
  {
    const g=new T.PlaneGeometry(16*KP,130);g.rotateX(-Math.PI/2);
    const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tRelevo,color:0x59636f}));m.position.set(px(-58),0,pz(-23.5));terra.add(m);
    const topo=[],ge=pais.pais.map(a=>{const e=new T.ExtrudeGeometry(forma([a],v=>px(v/100),v=>pz(v/100)),{depth:1.6,bevelEnabled:false});
      const p=e.attributes.position,u=e.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)/KP-58.4+66)/16,(p.getY(i)/10-23.4+30)/13);
      e.rotateX(-Math.PI/2);return e});
    for(const e of ge)terra.add(new T.Mesh(e,[new T.MeshBasicMaterial({map:tRelevo,color:0xd9ebff}),new T.MeshBasicMaterial({color:0x2a5c92})]));
    const seg=(aneis,y)=>{const s=[];for(const a of aneis)for(let i=0;i<a.length;i+=2){const j=(i+2)%a.length;s.push(px(a[i]/100),y,pz(a[i+1]/100),px(a[j]/100),y,pz(a[j+1]/100))}return s};
    terra.add(linhas(seg(pais.pais,1.65),0xffffff,.9));
    terra.add(linhas(pais.deps.flatMap(d=>seg(d[1],1.64)),CORES.gelo,.3));
    terra.add(linhas(pais.viz.flatMap(v=>seg(v,.1)),0xffffff,.2));
    const rolo={p:[],u:[]};for(const r of pais.rios)fita(r.map((v,i)=>i%2?pz(v/100):px(v/100)),.32,1.68,rolo);
    terra.add(new T.Mesh(geoRolo(rolo),new T.MeshBasicMaterial({color:0x4d97e0,transparent:true,opacity:.75})));
  }
  const nos={};
  function porNos(lista,clicar){
    for(const n of lista){
      const p=V(px(n.lon),1.7,pz(n.lat)),h=n.fase===1?8:n.fase===4?19:5,cor=n.fase===1?CORES.gelo:n.fase===2?0xffffff:0x8d99a8;
      const c=new T.Mesh(new T.CylinderGeometry(.14,.14,h,8),new T.MeshBasicMaterial({color:cor,transparent:true,opacity:.75}));c.position.set(p.x,1.7+h/2,p.z);terra.add(c);
      const a=new T.Mesh(new T.RingGeometry(.8,1,40),new T.MeshBasicMaterial({color:cor,transparent:true,side:T.DoubleSide,depthWrite:false}));a.rotation.x=-Math.PI/2;a.position.set(p.x,1.8,p.z);terra.add(a);
      const b=halo(cor,n.fase===1?6:2.6);b.position.set(p.x,1.7+h,p.z);terra.add(b);
      nos[n.id]={p,a,n};
      rotulo('pais',V(p.x,1.7+h,p.z),`<b>${n.nome}</b><i data-tx="fase${n.fase}"></i>`,{cls:n.fase===1?'forte':'',alt:10,clique:()=>clicar(n.id)});
    }
    const d=nos.cde.p;
    for(const k in nos)if(k!=='cde'){const o=nos[k].p,m=o.clone().lerp(d,.5);m.y+=o.distanceTo(d)*.42+2;
      const curva=new T.QuadraticBezierCurve3(o.clone(),m,d.clone());
      terra.add(new T.Mesh(new T.TubeGeometry(curva,60,.11,6),matFluxo(CORES.gelo,{base:.16,vel:.35,rep:1.5})))}
  }

  /* ================= CIDADE ================= */
  const cidade=new T.Scene();cidade.fog=new T.Fog(CORES.fundo,2600,6200);
  cidade.add(new T.HemisphereLight(0xa9c8ee,0x0a0f16,1.5));
  const luz=new T.DirectionalLight(0xe9f3ff,2.3);luz.position.set(-900,900,-500);cidade.add(luz);
  const [bx0,bz0,bx1,bz1]=cid.box,FUNDO=-34;
  {
    const topo=new T.MeshLambertMaterial({color:0x141b25}),lado=new T.MeshLambertMaterial({color:0x33455c});
    for(const l of cid.land){const g=new T.ExtrudeGeometry(forma(l,v=>v,v=>v),{depth:-FUNDO,bevelEnabled:false});g.rotateX(-Math.PI/2);const m=new T.Mesh(g,[topo,lado]);m.position.y=FUNDO;cidade.add(m)}
    const a=new T.PlaneGeometry(bx1-bx0,bz1-bz0);a.rotateX(-Math.PI/2);
    const agua=new T.Mesh(a,new T.MeshStandardMaterial({color:0x0d2f55,roughness:.7,metalness:.2,emissive:0x0a2544,emissiveIntensity:.8}));agua.position.set((bx0+bx1)/2,-26,(bz0+bz1)/2);cidade.add(agua);
    const bd=[];const q=[[bx0,bz0],[bx1,bz0],[bx1,bz1],[bx0,bz1]];q.forEach((p,i)=>{const n=q[(i+1)%4];bd.push(p[0],2,p[1],n[0],2,n[1])});cidade.add(linhas(bd,CORES.gelo,.35));
  }
  {// prédios: uma única malha
    const pos=[],nor=[],cor=[],c0=new T.Color(),passoP=movel&&pred.length>9000?1:1;
    for(let b=0;b<pred.length;b+=passoP){
      const d=pred[b],h=d[0],xs=[];let x=0,z=0;for(let i=1;i<d.length;i+=2){x+=d[i];z+=d[i+1];xs.push(new T.Vector2(x/2,z/2))}
      if(T.ShapeUtils.isClockWise(xs))xs.reverse();
      const cx=xs[0].x,cz=xs[0].y,alf=cx>-565&&cx<-385&&Math.abs(cz)<95,k=Math.min(1,.42+h/46)*(cx>60?.72:1);
      const t=alf?[.45,.78,1.12]:[k*.74,k*.83,k*.95],e=alf?.45:.34;
      for(let i=0;i<xs.length;i++){const a=xs[i],n=xs[(i+1)%xs.length],dx=n.x-a.x,dz=n.y-a.y,l=Math.hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;
        for(const[p,y]of[[a,0],[a,1],[n,0],[n,0],[a,1],[n,1]]){pos.push(p.x,y*h,p.y);nor.push(nx,0,nz);const f=y?.8:e*.55;cor.push(t[0]*f,t[1]*f,t[2]*f)}}
      for(const f of T.ShapeUtils.triangulateShape(xs,[]))for(const i of[f[0],f[2],f[1]]){pos.push(xs[i].x,h,xs[i].y);nor.push(0,1,0);cor.push(...t)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(cor,3));
    cidade.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  }
  /* ruas e grafo */
  const N=cid.nodes,E=cid.edges.map(e=>({k:e[0],a:e[1],b:e[2],pts:[N[e[1]*2],N[e[1]*2+1],...e.slice(3),N[e[2]*2],N[e[2]*2+1]]}));
  const viz=Array.from({length:N.length/2},()=>[]);
  for(const e of E){e.l=0;e.ac=[0];for(let i=0;i+3<e.pts.length;i+=2)e.ac.push(e.l+=Math.hypot(e.pts[i+2]-e.pts[i],e.pts[i+3]-e.pts[i+1]));viz[e.a].push([e.b,e]);viz[e.b].push([e.a,e])}
  {const L=[15,10,8,5],Y=[2.2,1.7,1.3,1],C=[0x7d9fc6,0x55708f,0x3b4d63,0x27323f];
    for(const k of[0,1,2,3]){const r={p:[],u:[]};for(const e of E)if(e.k===k)fita(e.pts,L[k],Y[k],r);cidade.add(new T.Mesh(geoRolo(r),new T.MeshBasicMaterial({color:C[k],side:T.DoubleSide})))}}
  const ligado=(()=>{const c=new Int32Array(viz.length).fill(-1);let m=[0,0];for(let i=0;i<c.length;i++)if(c[i]<0){let n=0;const f=[i];c[i]=i;while(f.length){const a=f.pop();n++;for(const[b]of viz[a])if(c[b]<0){c[b]=i;f.push(b)}}if(n>m[1])m=[i,n]}return i=>c[i]===m[0]})();
  function noPerto(x,z){let m=-1,d=1e9;for(let i=0;i<viz.length;i++)if(ligado(i)){const q=(N[i*2]-x)**2+(N[i*2+1]-z)**2;if(q<d){d=q;m=i}}return m}
  function rota(de,ate){ // Dijkstra, ponderado pela classe da via
    const D=new Float64Array(viz.length).fill(1e12),P=new Array(viz.length),F=[[0,de]];D[de]=0;const w=[.62,.75,.9,1.2];
    while(F.length){let m=0;for(let i=1;i<F.length;i++)if(F[i][0]<F[m][0])m=i;const[d,a]=F.splice(m,1)[0];if(a===ate)break;if(d>D[a])continue;
      for(const[b,e]of viz[a]){const n=d+e.l*w[e.k];if(n<D[b]){D[b]=n;P[b]=[a,e];F.push([n,b])}}}
    if(de!==ate&&!P[ate])return null;
    const s=[];for(let a=ate;a!==de;a=P[a][0])s.unshift([P[a][0],P[a][1]]);
    const pts=[N[de*2],N[de*2+1]];let l=0;for(const[a,e]of s){l+=e.l;if(e.a===a)pts.push(...e.pts.slice(2));else for(let i=e.pts.length-4;i>=0;i-=2)pts.push(e.pts[i],e.pts[i+1])}
    return{pts,l};
  }
  const noCaminho=(pts,d)=>{for(let i=0;i+3<pts.length;i+=2){const l=Math.hypot(pts[i+2]-pts[i],pts[i+3]-pts[i+1]);if(d<=l||i+5>=pts.length){const t=l?Math.min(1,d/l):0;return[pts[i]+(pts[i+2]-pts[i])*t,pts[i+1]+(pts[i+3]-pts[i+1])*t]}d-=l}return[pts[0],pts[1]]};

  /* trânsito em partículas */
  const nT=movel?1300:3000,tr=[],pT=new Float32Array(nT*3),cT=new Float32Array(nT*3);
  {const pes=E.map(e=>e.l*[7,3.2,1.6,.35][e.k]);let s=0;const ac=pes.map(p=>s+=p);
    for(let i=0;i<nT;i++){const r=Math.random()*s;let lo=0,hi=ac.length-1;while(lo<hi){const m=lo+hi>>1;ac[m]<r?lo=m+1:hi=m}
      const e=E[lo];tr.push({e,d:Math.random()*e.l,s:Math.random()<.5?1:-1,v:(16-e.k*3)*(.6+Math.random()*.6),o:(Math.random()-.5)*[13,8,5,3][e.k]})}}
  const gT=new T.BufferGeometry();gT.setAttribute('position',new T.BufferAttribute(pT,3));gT.setAttribute('color',new T.BufferAttribute(cT,3));gT.boundingSphere=new T.Sphere(V(),1e5);
  const pontos=new T.Points(gT,new T.PointsMaterial({size:movel?16:13,map:brilho,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));cidade.add(pontos);
  function andar(dt){for(let i=0;i<nT;i++){const p=tr[i],e=p.e;
      const j=Math.max(0,(e.pts.length/2-2)&0),lento=Math.min(1,Math.hypot(pT[i*3]+430,pT[i*3+2])/900),f=e.k===0?.25+.75*lento:1;
      p.d+=p.s*p.v*f*dt*1.4;if(p.d<0||p.d>e.l){const no=p.d<0?e.a:e.b,o=viz[no],esc=o[Math.random()*o.length|0];p.e=esc[1];const ini=p.e.a===no;p.s=ini?1:-1;p.d=ini?0:p.e.l}
      const q=p.e;let k=0;while(k<q.ac.length-2&&q.ac[k+1]<p.d)k++;const l=q.ac[k+1]-q.ac[k]||1,t=(p.d-q.ac[k])/l,x0=q.pts[k*2],z0=q.pts[k*2+1],dx=q.pts[k*2+2]-x0,dz=q.pts[k*2+3]-z0;
      pT[i*3]=x0+dx*t-dz/l*p.o;pT[i*3+1]=4;pT[i*3+2]=z0+dz*t+dx/l*p.o;
      const c=q.k===0?1-lento:0;cT[i*3]=.35+.6*c;cT[i*3+1]=.62-.2*c;cT[i*3+2]=1-.85*c}
    gT.attributes.position.needsUpdate=gT.attributes.color.needsUpdate=true}

  /* Ponte da Amizade */
  const PX0=-300,PX1=352;
  const zVia=(()=>{const v=[];for(const e of E)if(e.k===0)for(let i=0;i<e.pts.length;i+=2)if(Math.abs(e.pts[i+1])<70&&Math.abs(e.pts[i])<900)v.push([e.pts[i],e.pts[i+1]]);v.sort((a,b)=>a[0]-b[0]);
    return x=>{let s=0,w=0;for(const[a,b]of v){const k=1/((a-x)**2+900);s+=b*k;w+=k}return w?s/w:0}})();
  {const g=new T.Group(),m=new T.MeshLambertMaterial({color:0xbfe0ff,emissive:0x2c6cab,emissiveIntensity:.55}),z=-5;
    const cx=(PX0+PX1)/2,tab=new T.Mesh(new T.BoxGeometry(PX1-PX0,2.4,19),m);tab.position.set(cx,.4,z);g.add(tab);
    for(const dz of[-7,7]){const c=new T.CatmullRomCurve3(Array.from({length:25},(_,i)=>{const t=i/24*2-1;return V(cx+t*215,-27+25*(1-t*t),z+dz)}));g.add(new T.Mesh(new T.TubeGeometry(c,60,2.1,8),m));
      for(let i=-9;i<=9;i++){const t=i/9.6,y=-27+25*(1-t*t);if(y>-3)continue;const p=new T.Mesh(new T.BoxGeometry(1.6,-y,1.6),m);p.position.set(cx+t*215,y/2,z+dz);g.add(p)}
      const gu=new T.Mesh(new T.BoxGeometry(PX1-PX0,1.6,.5),m);gu.position.set(cx,3,z+dz*1.32);g.add(gu)}
    for(const x of[PX0+20,PX0+55,PX1-20,PX1-55]){const p=new T.Mesh(new T.BoxGeometry(3,28,15),m);p.position.set(x,-14,z);g.add(p)}
    cidade.add(g)}
  /* veículos e pórtico de leitura */
  const LPR=-392,nV=movel?70:110,X0=-820,X1=640;
  const carro=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0xffffff,emissive:0x223344}),nV);carro.frustumCulled=false;cidade.add(carro);
  const vei=Array.from({length:nV},(_,i)=>({x:X0+(X1-X0)*Math.random(),s:i%2?1:-1,f:Math.floor(i/2)%2,v:11+Math.random()*5,c:Math.random()<.22,al:false}));
  const mt=new T.Matrix4(),cr=new T.Color();
  vei.forEach((v,i)=>{carro.setColorAt(i,cr.setScalar(.55+Math.random()*.45))});
  const portico=new T.Group();{const m=new T.MeshBasicMaterial({color:CORES.gelo});for(const z of[-13,13]){const p=new T.Mesh(new T.BoxGeometry(1.2,13,1.2),m);p.position.set(0,6.5,z);portico.add(p)}
    const t=new T.Mesh(new T.BoxGeometry(1.4,1.4,27),m);t.position.y=13;portico.add(t);
    const f=new T.Mesh(new T.PlaneGeometry(26,12.5),new T.MeshBasicMaterial({color:CORES.gelo,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));f.rotation.y=Math.PI/2;f.position.y=6.4;portico.add(f);portico.f=f}
  portico.position.set(LPR,1,zVia(LPR));cidade.add(portico);
  let aoLer=()=>{},alvo=null;
  function rodar(dt){for(let i=0;i<nV;i++){const v=vei[i],a=v.x;v.x+=v.s*v.v*dt*1.6;
      if((a-LPR)*(v.x-LPR)<0){portico.f.material.opacity=.5;const h=aoLer(v.s);if(h){v.al=true;alvo=v;carro.setColorAt(i,cr.set(CORES.critico).multiplyScalar(1.6));carro.instanceColor.needsUpdate=true}}
      if(v.x>X1||v.x<X0){v.x=v.s>0?X0:X1;if(v.al){v.al=false;if(alvo===v)alvo=null;carro.setColorAt(i,cr.setScalar(.8));carro.instanceColor.needsUpdate=true}}
      const b=Math.min(1,(v.x-X0)/60,(X1-v.x)/60),z=zVia(v.x)+v.s*(3+v.f*3.6),h=v.c?4:2;
      mt.makeScale((v.c?13:5.4)*b,h*b,2.4*b).setPosition(v.x,2.4+h/2,z);carro.setMatrixAt(i,mt)}
    carro.instanceMatrix.needsUpdate=true;portico.f.material.opacity+=(.2-portico.f.material.opacity)*Math.min(1,dt*4)}
  const pAlvo=V();
  rotulo('fronteira',V(LPR,16,zVia(LPR)),'<b data-tx="leitura"></b>',{alt:8});
  rotulo('fronteira',V(PX1-10,6,-5),'<b data-tx="brasil"></b>',{cls:'mini',alt:6});
  rotulo('fronteira',V(20,6,-5),'<b data-tx="ponte"></b>',{cls:'mini',alt:26});
  const rAlvo=rotulo('fronteira',pAlvo,'<b data-tx="alvo"></b>',{cls:'crit',alt:16,visivel:()=>!!alvo});
  rotulo('cidade',V(20,8,-5),'<b data-tx="ponte"></b>',{cls:'mini',alt:14});

  /* pinos de ocorrência e unidades */
  const pinos=new Map(),unid=new Map(),corP={critica:CORES.critico,alta:CORES.laranja,media:CORES.alerta};
  function pino(o,clicar){const c=corP[o.prio],g=new T.Group();
    const h=new T.Mesh(new T.CylinderGeometry(1.6,1.6,150,6),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.75}));h.position.y=75;
    const b=halo(c,130);b.position.y=8;const an=[0,1].map(i=>{const a=new T.Mesh(new T.RingGeometry(.93,1,56),new T.MeshBasicMaterial({color:c,transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:false}));a.rotation.x=-Math.PI/2;a.position.y=6;a.f=i/2;return a});
    g.add(h,b,...an);g.position.set(o.x,0,o.z);cidade.add(g);
    const r=rotulo('cidade',V(o.x,150,o.z),'',{cls:'oc '+o.prio,clique:()=>clicar(o.id)});
    pinos.set(o.id,{g,an,r})}
  function tirarPino(id){const p=pinos.get(id);if(!p)return;cidade.remove(p.g);p.r.tirar();pinos.delete(id)}
  function unidade(u){const g=new T.Group(),m=new T.Mesh(new T.OctahedronGeometry(16),new T.MeshLambertMaterial({color:0xffffff,emissive:CORES.azul,emissiveIntensity:.9}));m.position.y=30;m.scale.y=1.35;g.add(m,Object.assign(halo(CORES.azul,110),{}));
    g.position.set(N[u.no*2],0,N[u.no*2+1]);cidade.add(g);const p=V();const r=rotulo('cidade',p,u.id,{cls:'mini un',alt:6});unid.set(u.id,{g,m,p,r,cam:null})}
  function despachar(uid,no,seg,chegou){const u=unid.get(uid);const r=rota(u.no??0,no);if(!r)return null;
    const c={p:[],u:[]},l=fita(r.pts,17,5,c),m=new T.Mesh(geoRolo(c,l||1),matFluxo(CORES.gelo,{base:.45,vel:.9,rep:Math.max(1,l/420)}));cidade.add(m);
    u.cam={...r,d:0,v:r.l/seg,m,chegou,no};return r.l}
  const distancia=(uid,no)=>{const r=rota(unid.get(uid).no,no);return r?r.l:1e9};

  /* ================= PLATAFORMA ================= */
  const plat=new T.Scene();plat.add(new T.HemisphereLight(0xcfe4ff,0x0b1320,1.7));{const l=new T.DirectionalLight(0xffffff,2.2);l.position.set(4,9,6);plat.add(l)}
  const camadas=[];const YC=[-4.2,-2.1,0,2.1,4.2];
  function anel(r0,r1,h,a0=0,a1=Math.PI*2,m){const s=new T.Shape(),t=a1-a0>6.28;if(t){s.absarc(0,0,r1,0,Math.PI*2);const f=new T.Path();f.absarc(0,0,r0,0,Math.PI*2,true);s.holes.push(f)}else{s.absarc(0,0,r1,a0,a1);s.absarc(0,0,r0,a1,a0,true)}
    const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:t?72:14});g.rotateX(-Math.PI/2);return new T.Mesh(g,m)}
  {
    const mat=(c,e=0)=>new T.MeshStandardMaterial({color:c,roughness:.55,metalness:.15,emissive:CORES.azul,emissiveIntensity:e});
    for(let i=0;i<5;i++){const g=new T.Group();g.position.y=YC[i];g.userData.i=i;plat.add(g);
      const base=mat(0x3a4a5e),clara=mat(0xc9d6e4),viva=mat(0x9fd0ff,.55);
      g.add(anel(i===4?0.01:2.5,4.6,.16,0,Math.PI*2,base));
      const an=(n,f)=>{for(let k=0;k<n;k++)f(k,k/n*Math.PI*2)};
      if(i===0)an(6,(k,a)=>g.add(Object.assign(anel(2.9,4.2,.55,a+.12,a+Math.PI/3-.12,k%2?clara:viva),{})));
      if(i===1){g.add(anel(3.2,3.34,.3,0,Math.PI*2,clara),anel(3.8,3.94,.3,0,Math.PI*2,clara));an(18,(k,a)=>{const m=anel(3.36,3.78,.24,a,a+.16,viva);g.add(m)})}
      if(i===2){const q=movel?54:84,im=new T.InstancedMesh(new T.BoxGeometry(.17,1,.17),clara,q*3),vv=new T.InstancedMesh(new T.BoxGeometry(.17,1,.17),viva,q*3);let c=0,d=0;
        for(let f=0;f<3;f++)for(let k=0;k<q;k++){const a=k/q*Math.PI*2,r=2.9+f*.62,h=.2+Math.abs(Math.sin(k*1.7+f*2.3)*Math.cos(k*.31))*.85;mt.makeRotationY(-a).scale(V(1,h,1)).setPosition(Math.cos(a)*r,.16+h/2,Math.sin(a)*r);(k*7+f*5)%11<2?vv.setMatrixAt(d++,mt):im.setMatrixAt(c++,mt)}im.count=c;vv.count=d;g.add(im,vv)}
      if(i===3){const p=[],e=[],s=new T.SphereGeometry(.11,14,10);an(16,(k,a)=>{const r=k%2?3.05:4.05,v=V(Math.cos(a)*r,.55+(k%3)*.16,Math.sin(a)*r);p.push(v);const m=new T.Mesh(s,k%4?clara:viva);m.position.copy(v);g.add(m)});
        p.forEach((v,k)=>{for(const o of[1,2,5]){const w=p[(k+o)%16];e.push(v.x,v.y,v.z,w.x,w.y,w.z)}});g.add(linhas(e,CORES.gelo,.45))}
      if(i===4){g.add(anel(1.2,1.3,.3,0,Math.PI*2,clara),anel(3.5,3.6,.3,0,Math.PI*2,clara));[[.3,1.1],[1.9,2.5],[3.4,4.5],[5.1,5.7]].forEach(([a,b],k)=>g.add(anel(1.6,3.2,.34+k*.1,a,b,k===1?viva:clara)))}
      camadas.push({g,base});
    }
    const c=[];for(let k=0;k<8;k++){const a=k/8*Math.PI*2+.2;for(let i=0;i<4;i++)c.push(Math.cos(a)*4.6,YC[i]+.16,Math.sin(a)*4.6,Math.cos(a)*4.6,YC[i+1],Math.sin(a)*4.6)}plat.add(linhas(c,CORES.gelo,.22));
  }
  const nS=movel?160:320,pS=new Float32Array(nS*3),sinais=Array.from({length:nS},()=>({a:Math.random()*6.283,r:2.7+Math.random()*1.7,y:Math.random(),v:.05+Math.random()*.08}));
  const gS=new T.BufferGeometry();gS.setAttribute('position',new T.BufferAttribute(pS,3));gS.boundingSphere=new T.Sphere(V(),50);
  plat.add(new T.Points(gS,new T.PointsMaterial({map:brilho,color:CORES.gelo,size:.16,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
  let camadaSel=4;
  function porCamadas(clicar){YC.forEach((y,i)=>{const a=.35;rotulo('plataforma',V(Math.cos(a)*4.7,y+.2,Math.sin(a)*4.7),`<b data-tx="cam${i}"></b>`,{cls:'cam',clique:()=>clicar(i)}).seguir=true})}

  /* ================= CÂMERA ================= */
  const vPY=CDE.clone(),azP=Math.atan2(vPY.x,vPY.z),elP=Math.asin(vPY.y);
  const vistas={
    mundo:{s:mundo,al:V(0,0,0),az:azP-.42,el:elP+.38,d:4.3,min:2.2,max:7,n:.05,f:60,giro:.02},
    pais:{s:terra,al:V(3,0,3),az:.18,el:.86,d:150,min:60,max:210,n:1,f:900,giro:.012,lim:.35},
    cidade:{s:cidade,al:V(-640,0,120),az:-.5,el:.62,d:2750,min:500,max:4200,n:20,f:12000,giro:.012},
    fronteira:{s:cidade,al:V(-190,-4,-5),az:.74,el:.27,d:640,min:160,max:1800,n:8,f:9000,giro:.01,lim:.4},
    plataforma:{s:plat,al:V(0,0,0),az:.5,el:.32,d:25,min:11,max:32,n:.5,f:100,giro:.05}};
  let atual='cidade',o={},alv={},toque=0,trans=null,prop=1;
  const arruma=()=>{const v=vistas[atual];return Math.max(1,(movel?1.12:1.5)/prop*(atual==='pais'&&movel?.86:atual==='plataforma'&&movel?.92:1))*v.d};
  function ir(nome,jaPronto){if(nome===atual&&!jaPronto)return Promise.resolve();return new Promise(ok=>{
      const troca=()=>{atual=nome;const v=vistas[nome];alv={x:v.al.x,y:v.al.y,z:v.al.z,az:v.az,el:v.el,d:arruma()};o={...alv,d:alv.d*(calmo?1:1.5),el:Math.min(1.45,alv.el+(calmo?0:.22)),az:alv.az-(calmo?0:.35)};cam.near=v.n;cam.far=v.f;cam.updateProjectionMatrix();toque=0};
      if(jaPronto){troca();return ok()}
      if(calmo){troca();return ok()}
      palco.classList.add('troca');alv.d*=.62;trans=setTimeout(()=>{troca();palco.classList.remove('troca');ok()},420)})}
  function focar(x,z,d=900){if(atual!=='cidade')return;alv.x=x;alv.z=z;alv.d=d*Math.max(1,1.2/prop);toque=performance.now()}
  function voltar(){const v=vistas[atual];alv.x=v.al.x;alv.y=v.al.y;alv.z=v.al.z;alv.d=arruma();alv.el=v.el}
  {const pt=new Map();let pin=0;
    canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);pin=0});
    canvas.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];pt.set(e.pointerId,[e.clientX,e.clientY]);toque=performance.now();
      if(pt.size===2){const[p,q]=[...pt.values()],l=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pin)zoom(pin/l);pin=l;return}
      alv.az-=dx*.0055;alv.el=T.MathUtils.clamp(alv.el+dy*.004,atual==='mundo'||atual==='plataforma'?-1:.09,1.45)});
    for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,e=>{pt.delete(e.pointerId);pin=0});
    canvas.addEventListener('wheel',e=>{e.preventDefault();toque=performance.now();zoom(Math.exp(e.deltaY*.0011))},{passive:false})}
  const zoom=f=>{const v=vistas[atual],k=arruma()/v.d;alv.d=T.MathUtils.clamp(alv.d*f,v.min,v.max*k)};
  function medir(){const w=palco.clientWidth,h=palco.clientHeight;if(!w||!h)return;R.setSize(w,h,false);prop=w/h;cam.aspect=prop;cam.updateProjectionMatrix();if(alv.d&&!toque)alv.d=arruma()}
  new ResizeObserver(medir).observe(palco);

  /* câmeras da fronteira: vistas reais da mesma cena */
  const olhos=[[V(-470,46,60),V(-380,0,-5)],[V(-60,30,46),V(60,2,-5)],[V(420,60,-90),V(260,0,-5)]].map(([p,a])=>{const c=new T.PerspectiveCamera(46,16/10,2,5000);c.position.copy(p);c.lookAt(a);return c});
  let telas=[],vez=0;
  function filmar(){const i=vez++%36;if(i%12||!telas.length)return;const k=i/12,tl=telas[k];if(!tl?.isConnected)return;const w=tl.width,h=tl.height,pr=R.getPixelRatio();
    R.setViewport(0,0,w/pr,h/pr);R.setScissor(0,0,w/pr,h/pr);R.setScissorTest(true);R.render(cidade,olhos[k]);R.setScissorTest(false);
    const H=canvas.height;tl.getContext('2d').drawImage(canvas,0,H-h,w,h,0,0,w,h);R.setViewport(0,0,palco.clientWidth,palco.clientHeight)}

  /* ================= QUADRO ================= */
  const v3=V();let ant=performance.now(),t=0,ligadoL=true;
  function quadro(ag){
    requestAnimationFrame(quadro);const dt=Math.min(.05,(ag-ant)/1000);ant=ag;if(document.hidden||!ligadoL)return;t+=dt;
    const vi=vistas[atual];
    if(!calmo&&ag-toque>4500)alv.az+=(vi.lim?Math.cos(t*.09)*vi.giro*vi.lim*2:vi.giro)*dt;
    const k=1-Math.exp(-dt*2.6);for(const n in alv)o[n]+=(alv[n]-o[n])*k;
    cam.position.set(o.x+o.d*Math.cos(o.el)*Math.sin(o.az),o.y+o.d*Math.sin(o.el),o.z+o.d*Math.cos(o.el)*Math.cos(o.az));cam.lookAt(o.x,o.y,o.z);cam.updateMatrixWorld();
    for(const m of fluxos)m.uniforms.t.value=calmo?.4:t;
    const dm=calmo?0:dt,pulso=calmo?.5:(t*.55)%1;
    if(atual==='mundo'){let n=0;for(const s of sats){s.a+=s.v*dm;s.o.position.set(Math.cos(s.a)*s.r,0,Math.sin(s.a)*s.r);s.o.rotation.y=-s.a;s.g.updateMatrixWorld();s.w.setFromMatrixPosition(s.o.matrixWorld);
        s.liga=s.w.dot(CDE)>1.03;if(s.liga)n++;s.lk.visible=s.liga;if(s.liga){const p=s.lk.geometry.attributes.position;p.setXYZ(0,CDE.x,CDE.y,CDE.z);p.setXYZ(1,s.w.x,s.w.y,s.w.z);p.needsUpdate=true;s.lk.geometry.computeBoundingSphere()}}
      api.satsVisiveis=n;anelCDE.scale.setScalar(.02+pulso*.1);anelCDE.material.opacity=1-pulso}
    else if(atual==='pais')for(const q in nos){const a=nos[q].a;a.scale.setScalar(1+pulso*(nos[q].n.fase===1?3.4:1.6));a.material.opacity=1-pulso}
    else if(atual==='plataforma'){sinais.forEach((s,i)=>{s.y=(s.y+s.v*dm)%1;const a=s.a+s.y*1.4;pS[i*3]=Math.cos(a)*s.r;pS[i*3+1]=-4+s.y*8.4;pS[i*3+2]=Math.sin(a)*s.r});gS.attributes.position.needsUpdate=true;
      camadas.forEach((c,i)=>{const s=i===camadaSel;c.base.emissiveIntensity+=((s?.75:0)-c.base.emissiveIntensity)*k;const e=1+(s?.06:0);c.g.scale.x+=(e-c.g.scale.x)*k;c.g.scale.z=c.g.scale.x})}
    if(vi.s===cidade){pontos.visible=atual==='cidade';if(pontos.visible)andar(dm);rodar(dm);if(alvo)pAlvo.set(alvo.x,8,zVia(alvo.x));
      const longe=atual==='fronteira';for(const p of pinos.values()){p.g.visible=!longe;for(const a of p.an){const f=(pulso+a.f)%1;a.scale.setScalar(12+f*95);a.material.opacity=1-f}}
      for(const u of unid.values()){u.g.visible=!longe;u.m.rotation.y=t*1.5;if(u.cam){const c=u.cam;c.d+=c.v*dt;const q=noCaminho(c.pts,c.d);u.g.position.set(q[0],0,q[1]);c.m.visible=!longe;if(c.d>=c.l){cidade.remove(c.m);c.m.geometry.dispose();fluxos.splice(fluxos.indexOf(c.m.material),1);c.m.material.dispose();u.no=c.no;u.cam=null;c.chegou()}}
        u.p.set(u.g.position.x,55,u.g.position.z)}}
    if(atual==='fronteira')filmar();
    R.render(vi.s,cam);
    const W=palco.clientWidth,H=palco.clientHeight;
    for(const r of rots){let vis=r.cena===atual&&(!r.visivel||r.visivel());if(vis){
        if(r.seguir){const a=o.az+(movel?.62:1.05);v3.set(Math.sin(a)*4.7,r.pos.y,Math.cos(a)*4.7)}else v3.copy(r.pos);
        v3.project(cam);vis=v3.z<1&&Math.abs(v3.x)<1.05&&Math.abs(v3.y)<1.05;
        if(vis)r.el.style.transform=`translate(${((v3.x+1)/2*W).toFixed(1)}px,${((1-v3.y)/2*H-r.alt).toFixed(1)}px) translate(${r.seguir?'0':'-50%'},-100%)`}
      if(r.el.hidden===vis)r.el.hidden=!vis}
  }
  const api={ir,focar,voltar,zoom,pino,tirarPino,unidade,despachar,distancia,noPerto,porNos,porCamadas,satsVisiveis:0,
    rotuloPino:(id,h,cls)=>{const p=pinos.get(id);if(p){p.r.el.innerHTML=h;p.r.el.classList.toggle('sel',!!cls)}},
    porUnidadeNo:(id,no)=>{unid.get(id).no=no},
    unidadePerto:(id)=>unid.get(id)?.cam?Math.max(0,1-unid.get(id).cam.d/unid.get(id).cam.l):null,
    camada:i=>{camadaSel=i},telas:l=>{telas=l},leitura:f=>{aoLer=f},get cena(){return atual},
    iniciar(nome){medir();ir(nome,true);requestAnimationFrame(quadro)}};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ligadoL=false});canvas.addEventListener('webglcontextrestored',()=>{ligadoL=true});
  return api;
}
