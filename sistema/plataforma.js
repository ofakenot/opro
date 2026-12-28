// As cinco camadas da OPRO em 3D (tela Plataforma).
import * as T from './lib/three.module.js';
const CORES={gelo:0x9FD0FF,azul:0x338CED},V=(x,y,z)=>new T.Vector3(x,y,z);
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
export function criarPlataforma({canvas,palco,rotulos,movel,clicar}){
  const R=new T.WebGLRenderer({canvas,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,movel?1.75:2));R.setClearColor(0x05070B);
  const cam=new T.PerspectiveCamera(38,1,.5,100),mt=new T.Matrix4();
  const linhas=(segs,cor,op)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(segs,3));
    return new T.LineSegments(g,new T.LineBasicMaterial({color:cor,transparent:true,opacity:op}))};
  const brilho=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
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
  const rots=YC.map((y,i)=>{const el=document.createElement('button');el.type='button';el.className='rot cam';el.innerHTML=`<b data-tx="cam${i}"></b>`;el.onclick=()=>clicar(i);rotulos.append(el);return{el,y:y+.2}});
  const o={az:.15,el:.54,d:40},alv={az:.5,el:.32,d:25};let toque=0,ativa=false,ant=0,t=0;
  const dist=()=>25*Math.max(1,(movel?1.03:1.5)*palco.clientHeight/palco.clientWidth);
  const pt=new Map();let pin=0;const zoom=f=>{alv.d=T.MathUtils.clamp(alv.d*f,11,dist()*1.4)};
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);pin=0});
  canvas.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];pt.set(e.pointerId,[e.clientX,e.clientY]);toque=performance.now();
    if(pt.size===2){const[p,q]=[...pt.values()],l=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pin)zoom(pin/l);pin=l;return}alv.az-=dx*.0055;alv.el=T.MathUtils.clamp(alv.el+dy*.004,-1,1.45)});
  for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,e=>{pt.delete(e.pointerId);pin=0});
  canvas.addEventListener('wheel',e=>{e.preventDefault();toque=performance.now();zoom(Math.exp(e.deltaY*.0011))},{passive:false});
  function medir(){const w=palco.clientWidth,h=palco.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!toque)alv.d=dist()}
  new ResizeObserver(medir).observe(palco);const v3=V();
  function quadro(ag){if(!ativa)return;requestAnimationFrame(quadro);const dt=Math.min(.05,(ag-ant)/1000);ant=ag;if(document.hidden)return;const dm=calmo?0:dt;t+=dm;
    if(!calmo&&ag-toque>4500)alv.az+=.05*dt;const k=1-Math.exp(-dt*2.6);for(const n in alv)o[n]+=(alv[n]-o[n])*k;
    cam.position.set(o.d*Math.cos(o.el)*Math.sin(o.az),o.d*Math.sin(o.el),o.d*Math.cos(o.el)*Math.cos(o.az));cam.lookAt(0,0,0);cam.updateMatrixWorld();
    sinais.forEach((s,i)=>{s.y=(s.y+s.v*dm)%1;const a=s.a+s.y*1.4;pS[i*3]=Math.cos(a)*s.r;pS[i*3+1]=-4+s.y*8.4;pS[i*3+2]=Math.sin(a)*s.r});gS.attributes.position.needsUpdate=true;
    camadas.forEach((c,i)=>{const s=i===camadaSel;c.base.emissiveIntensity+=((s?.75:0)-c.base.emissiveIntensity)*k;c.g.scale.x+=((s?1.06:1)-c.g.scale.x)*k;c.g.scale.z=c.g.scale.x});
    R.render(plat,cam);const W=palco.clientWidth,H=palco.clientHeight,a=o.az+(movel?.62:1.05);
    for(const r of rots){v3.set(Math.sin(a)*4.7,r.y,Math.cos(a)*4.7).project(cam);r.el.style.transform=`translate(${((v3.x+1)/2*W).toFixed(1)}px,${((1-v3.y)/2*H).toFixed(1)}px) translate(0,-100%)`}}
  return{camada:i=>{camadaSel=i},zoom,voltar(){toque=0;Object.assign(alv,{az:.5,el:.32,d:dist()})},
    ativar(v){if(v===ativa)return;ativa=v;canvas.hidden=rotulos.hidden=!v;if(v){medir();ant=performance.now();requestAnimationFrame(quadro)}}};
}
