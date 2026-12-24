/* Rescate Paraguay — mapa. Es el mismo motor del monitor de lluvias y vientos (Web Mercator,
   zoom, satélite GOES-East banda 13, campo de lluvia/ráfagas de Open-Meteo) con una
   capa de alertas agregadas por departamento encima. Nunca dibuja puntos individuales. */
(function(){
'use strict';

const S0=8192, SATZMAX=6, STEP=0.35, NEAR=9, EARTH=40075016.686;
const TZ='America/Asuncion';
const API='https://api.open-meteo.com/v1/forecast';
const HOURLY='precipitation,precipitation_probability,wind_speed_10m,wind_gusts_10m,wind_direction_10m';
const SAT='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GOES-East_ABI_Band13_Clean_Infrared/default', SATM='GoogleMapsCompatible_Level6';

const RAIN=[[0.3,[12,60,126,160]],[0.7,[36,120,168,194]],[1.3,[52,189,226,216]],
  [2.2,[20,170,85,232]],[3.5,[56,244,50,242]],[5.5,[150,247,50,247]],[8,[225,223,52,250]],
  [11,[220,160,55,252]],[15,[210,48,44,255]],[20,[120,32,24,255]],[27,[42,46,41,255]],
  [34,[150,148,142,255]],[42,[254,255,253,255]]];
const GUST=[[20,[12,60,126,160]],[28,[36,120,168,194]],[34,[52,189,226,216]],
  [40,[20,170,85,232]],[46,[56,244,50,242]],[54,[150,247,50,247]],[62,[225,223,52,250]],
  [70,[220,160,55,252]],[80,[210,48,44,255]],[90,[120,32,24,255]],[100,[42,46,41,255]],
  [110,[150,148,142,255]],[125,[254,255,253,255]]];
/* capitales departamentales y ciudades de referencia, de mayor a menor prioridad: si dos nombres
   se pisan en una pantalla chica, queda el primero */
const CIUDADES=[['Asunción',-57.636,-25.282],['Ciudad del Este',-54.611,-25.510],['Encarnación',-55.867,-27.331],
  ['Concepción',-57.434,-23.406],['Pedro Juan Caballero',-55.733,-22.547],['Filadelfia',-60.032,-22.352],['Pilar',-58.299,-26.859],
  ['Salto del Guairá',-54.307,-24.062],['Villarrica',-56.435,-25.749],['Coronel Oviedo',-56.440,-25.446],['Fuerte Olimpo',-57.874,-21.042],
  ['San Pedro',-57.083,-24.092],['San Juan Bautista',-57.146,-26.669],['Mariscal Estigarribia',-60.614,-22.031],['Bahía Negra',-58.169,-20.228],
  ['Caazapá',-56.368,-26.196],['Pozo Colorado',-58.797,-23.493],['Caacupé',-57.141,-25.386],['Paraguarí',-57.150,-25.621],
  ['Curuguaty',-55.693,-24.472],['Villa Hayes',-57.524,-25.094],['Puerto Casado',-57.940,-22.289],['Ayolas',-56.900,-27.390],
  ['Alberdi',-58.145,-26.187],['Humaitá',-58.505,-27.068],['Rosario',-57.145,-24.450,'san-pedro'],['Villeta',-57.583,-25.508,'central'],['San Bernardino',-57.296,-25.310,'cordillera']];
const CLEAR=[0,0,0,0];

const lon2x=(lo,S)=>(lo+180)/360*S;
const lat2y=(la,S)=>{const s=Math.sin(la*Math.PI/180);
  return (0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*S;};
const ramp=(v,st)=>{ if(v<st[0][0]) return CLEAR; let c=st[0][1];
  for(let i=1;i<st.length;i++){ if(v>=st[i][0]) c=st[i][1]; else break; } return c; };
const cssCol=c=>`rgba(${c[0]},${c[1]},${c[2]},${(c[3]/255).toFixed(2)})`;
const rings=g=>g.type==='Polygon'?[g.coordinates]:g.coordinates;
const NS='http://www.w3.org/2000/svg';

function SOSMap(root, opts){
  opts=opts||{};
  const GEO=self.GEO, DEPS=GEO.deps, PTS=GEO.pts, BB=GEO.bbox, NGRID=PTS.length-DEPS.length;
  const slug=self.SOS.slug, LEVELS=self.SOS.LEVELS;
  const icon=opts.icon||(()=> '');
  const t=opts.t||(x=>x);
  const FIXED=!!opts.fixed;   // vista fija: sólo satélite, todo el Paraguay, sin zoom ni arrastre
  const FW=Math.min(window.innerWidth||640,900)<700?420:560;

  root.innerHTML=
    `<canvas class="m-under"></canvas>`+
    `<svg class="m-base" preserveAspectRatio="none"><defs><linearGradient id="mland" x1="0" y1="0" x2="0" y2="1">`+
    `<stop offset="0" stop-color="#1a2c44"/><stop offset="1" stop-color="#122033"/></linearGradient></defs><g></g></svg>`+
    `<canvas class="m-over"></canvas>`+
    `<svg class="m-lines" preserveAspectRatio="none"><g></g></svg>`+
    `<svg class="m-alerts" preserveAspectRatio="none"><g></g></svg>`+
    `<div class="m-labels"></div>`+
    `<div class="m-tools glass">`+
      `<div class="seg" role="group" aria-label="${t('Capa de pronóstico')}">`+
        `<button data-f="none">${t('Avisos')}</button><button data-f="rain">${t('Lluvia')}</button><button data-f="gust">${t('Ráfagas')}</button></div>`+
    `</div>`+
    (FIXED?`<button type="button" class="m-sat glass"><i></i><span></span></button>`:'')+
    (FIXED?'':`<div class="m-zoom glass">`+
      `<button data-z="in" aria-label="+">${icon('plus')}</button>`+
      `<button data-z="out" aria-label="-">${icon('minus')}</button>`+
      `<button data-z="fit" aria-label="${t('Satélite en vivo · todo el Paraguay')}">${icon('expand')}</button>`+
    `</div>`)+
    `<div class="m-legend glass" hidden><div class="lt"></div><div class="lb"></div><div class="lk"></div></div>`+
    `<div class="m-stamp"></div>`+
    `<div class="m-pop glass" hidden></div>`;

  const q=s=>root.querySelector(s);
  const under=q('.m-under'), over=q('.m-over'), baseSvg=q('.m-base'), bgG=q('.m-base g'),
        lineSvg=q('.m-lines'), lineG=q('.m-lines g'), alSvg=q('.m-alerts'), alG=q('.m-alerts g'),
        labels=q('.m-labels'), pop=q('.m-pop'), legend=q('.m-legend'), stamp=q('.m-stamp');
  const uctx=under.getContext('2d'), octx=over.getContext('2d');
  const bmp=document.createElement('canvas'), bctx=bmp.getContext('2d');

  let W=0,H=0,DPR=1,S=S0,ox=0,oy=0,fitS=S0;
  let fw=FW,fh=1,wtIdx=null,wtW=null,landPath=null,imgBuf=null;
  let X0=0,X1=0,Y0=0,Y1=0;
  let T=[],nowI=0,V=null,loading=false,lastLoad=0;
  let field='none',showSat=FIXED,alerts={},popKey=null;

  /* ---------- geometría, una sola vez, en espacio S0 ---------- */
  function buildGeometry(){
    X0=lon2x(BB[0],S0); X1=lon2x(BB[2],S0); Y0=lat2y(BB[3],S0); Y1=lat2y(BB[1],S0);
    fh=Math.max(2,Math.round(fw*(Y1-Y0)/(X1-X0)));
    bmp.width=fw; bmp.height=fh;
    landPath=new Path2D();
    DEPS.forEach(d=>{
      d.key=slug(d.n);
      let s='';
      for(const poly of rings(d.g)) for(const ring of poly){
        ring.forEach((c,k)=>{ s+=(k?'L':'M')+lon2x(c[0],S0).toFixed(1)+' '+lat2y(c[1],S0).toFixed(1); }); s+='Z';
      }
      landPath.addPath(new Path2D(s));
      for(const g of [bgG,lineG]){ const p=document.createElementNS(NS,'path'); p.setAttribute('d',s); g.appendChild(p); }
      const e=document.createElement('div'); e.className='lbl'; e.textContent=d.n; labels.appendChild(e); d._el=e;
    });
  }
  const cty=!FIXED?[]:CIUDADES.map(([n,lo,la],i)=>{
    const d=document.createElement('i'), e=document.createElement('div');
    d.className='cdot'+(i?'':' cap'); e.className='cty'+(i?'':' cap'); e.textContent=n; labels.append(d,e); return {lo,la,d,e}; });
  function drawCities(){   // el nombre va al lado del punto que esté libre; si no entra, no se escribe
    const ps=cty.map(c=>({x:lon2x(c.lo,S)-ox,y:lat2y(c.la,S)-oy})), usados=[];
    const choca=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
    cty.forEach((c,i)=>{ const {x,y}=ps[i], w=c.w||(c.e.style.display='block',c.w=c.e.offsetWidth), h=c.h||(c.h=c.e.offsetHeight); let q=null;
      for(const [l,tp] of [[x+6,y-h/2],[x-6-w,y-h/2],[x-w/2,y-h-4],[x-w/2,y+4]]){ const r=[l-2,tp,l+w+2,tp+h];
        if(r[0]>=2&&r[2]<=W-2&&r[1]>=2&&r[3]<=H-2&&!usados.some(u=>choca(r,u))){ q=r; usados.push(r,[x-4,y-4,x+4,y+4]); break; } }
      c.e.style.display=c.d.style.display=q?'block':'none';
      if(q){ c.e.style.transform=`translate(${(q[0]+2).toFixed(1)}px,${q[1].toFixed(1)}px)`; c.d.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } });
  }
  /* pesos IDW: sólo cuando hace falta el campo (ahorra CPU en teléfonos lentos) */
  function buildWeights(){
    if(wtIdx) return;
    const n=PTS.length, PX=new Float32Array(n), PY=new Float32Array(n);
    const sx=fw/(X1-X0), sy=fh/(Y1-Y0);
    for(let i=0;i<n;i++){ PX[i]=(lon2x(PTS[i][0],S0)-X0)*sx; PY[i]=(lat2y(PTS[i][1],S0)-Y0)*sy; }
    wtIdx=new Int16Array(fw*fh*NEAR); wtW=new Float32Array(fw*fh*NEAR);
    const dd=new Float32Array(NEAR), di=new Int16Array(NEAR);
    for(let j=0;j<fh;j++){ const cy=j+.5;
      for(let i=0;i<fw;i++){ const cx=i+.5;
        for(let k=0;k<NEAR;k++){ dd[k]=Infinity; di[k]=0; }
        for(let p=0;p<n;p++){ const ax=PX[p]-cx, ay=PY[p]-cy, d=ax*ax+ay*ay;
          if(d<dd[NEAR-1]){ let k=NEAR-1; while(k>0&&dd[k-1]>d){ dd[k]=dd[k-1]; di[k]=di[k-1]; k--; } dd[k]=d; di[k]=p; } }
        const b=(j*fw+i)*NEAR; let s=0;
        for(let k=0;k<NEAR;k++){ const w=1/(dd[k]+90*(fw/640)**2); s+=w; wtIdx[b+k]=di[k]; wtW[b+k]=w; }
        for(let k=0;k<NEAR;k++) wtW[b+k]/=s;
      } }
    imgBuf=bctx.createImageData(fw,fh);
  }

  /* ---------- vista ---------- */
  const I={l:12,r:58,t:58,b:30};
  function fitView(){
    const aw=Math.max(80,W-I.l-I.r), ah=Math.max(80,H-I.t-I.b);
    S=Math.min(aw/((X1-X0)/S0),ah/((Y1-Y0)/S0)); fitS=S;
    ox=(lon2x(BB[0],S)+lon2x(BB[2],S))/2-(I.l+aw/2);
    oy=(lat2y(BB[3],S)+lat2y(BB[1],S))/2-(I.t+ah/2);
  }
  function clampView(){
    const mw=Math.min(W*.5,140), mh=Math.min(H*.5,140);
    ox=Math.min(Math.max(ox,lon2x(BB[0],S)-W+mw),lon2x(BB[2],S)-mw);
    oy=Math.min(Math.max(oy,lat2y(BB[3],S)-H+mh),lat2y(BB[1],S)-mh);
  }
  function zoomAt(sx,sy,f){
    const S2=Math.min(Math.max(S*f,fitS*.85),S0*8), k=S2/S;
    ox=(ox+sx)*k-sx; oy=(oy+sy)*k-sy; S=S2; clampView(); invalidate();
  }
  function sizeCanvas(c,ctx){ c.width=Math.round(W*DPR); c.height=Math.round(H*DPR); ctx.setTransform(DPR,0,0,DPR,0,0); }
  function layout(first){
    cty.forEach(c=>{ c.w=c.h=0; });
    const r=root.getBoundingClientRect();
    const nw=Math.max(200,Math.round(r.width)), nh=Math.max(200,Math.round(r.height));
    const changed=nw!==W||nh!==H; W=nw; H=nh;
    DPR=Math.min(Math.max(window.devicePixelRatio||1,1),2);
    sizeCanvas(under,uctx); sizeCanvas(over,octx);
    for(const s of [baseSvg,lineSvg,alSvg]) s.setAttribute('viewBox',`0 0 ${W} ${H}`);
    if(FIXED||first||changed) fitView(); else clampView();
    invalidate();
  }

  /* ---------- satélite: las últimas imágenes en movimiento ----------
     GOES-East saca una imagen cada 10 min y la NASA la publica unos 30 min después.
     Se busca la más nueva al abrir y cada 5 min; cada cuadro se arma una sola vez. */
  const conn=navigator.connection||{}, lento=!!(conn.saveData||/2g/.test(conn.effectiveType||''));
  const ancho=(window.innerWidth||0)>700, PASO=(ancho?10:20)*60e3, CUADROS=ancho?13:7, DIEZ=600e3;
  const quieto=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  let frames=[], satBusy=false, satKey='', satFail=false, play=!lento&&!quieto, enPantalla=true, pos=0, antes=0, raf=0;
  const satUrl=(ms,z,x,y)=>`${SAT}/${ms?new Date(ms).toISOString().slice(0,19)+'Z':'default'}/${SATM}/${z}/${y}/${x}.png`;
  const horaPY=ms=>new Intl.DateTimeFormat('es-PY',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:TZ}).format(ms);
  const img=u=>new Promise(r=>{ const im=new Image(), k=setTimeout(()=>r(null),20000);
    im.onload=()=>{ clearTimeout(k); r(im); }; im.onerror=()=>{ clearTimeout(k); r(null); }; im.src=u; });
  function satGrid(){
    const z=Math.max(0,Math.min(SATZMAX,Math.round(Math.log2(S/256)))), n=1<<z, tw=S/n, l=[];
    for(let j=Math.max(0,Math.floor(oy/tw));j<=Math.min(n-1,Math.floor((oy+H)/tw));j++)
      for(let i=Math.floor(ox/tw);i<=Math.floor((ox+W)/tw);i++) l.push([((i%n)+n)%n,j,i*tw-ox,j*tw-oy]);
    return {z,tw,l};
  }
  async function cuadro(ms,g){   // null si falta algún pedazo: no se muestran cuadros incompletos
    const w=W, h=H, ims=await Promise.all(g.l.map(q=>img(satUrl(ms,g.z,q[0],q[1]))));
    if(ims.some(x=>!x)) return null;
    const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const x=cv.getContext('2d');
    ims.forEach((im,k)=>x.drawImage(im,g.l[k][2],g.l[k][3],g.tw+1,g.tw+1));
    return {ms,cv};
  }
  async function loadSat(){
    if(!showSat||satBusy||document.hidden||!enPantalla) return;
    const key=W+'x'+H; if(key!==satKey){ satKey=key; frames=[]; pos=0; }
    satBusy=true; const g=satGrid(), c=g.l[g.l.length>>1], vale=()=>satKey===W+'x'+H;
    try{
      let ult=0; const tope=Math.floor((Date.now()-DIEZ)/DIEZ)*DIEZ, prev=frames.length?frames[frames.length-1].ms:0;
      for(let k=0;k<12&&!ult;k++){ const ms=tope-k*DIEZ; if(ms<=prev){ ult=prev; break; } if(await img(satUrl(ms,g.z,c[0],c[1]))) ult=ms; }
      if(ult&&ult>prev){
        if(prev&&ult-prev>3*PASO) frames=[];
        const f=await cuadro(ult,g); if(f&&vale()){ frames.push(f); frames=frames.slice(-CUADROS); }
      }
      if(play&&frames.length&&frames.length<CUADROS&&vale()){
        const base=frames[frames.length-1].ms, faltan=[];
        for(let k=1;k<CUADROS;k++){ const ms=base-k*PASO; if(!frames.some(f=>f.ms===ms)) faltan.push(ms); }
        for(let k=0;k<faltan.length&&vale();k+=2){   // de a dos, de la más nueva a la más vieja
          const l=(await Promise.all(faltan.slice(k,k+2).map(ms=>cuadro(ms,g)))).filter(Boolean);
          if(!vale()) break;
          frames=frames.concat(l).sort((a,b)=>a.ms-b.ms); mover(); }
      }
      satFail=!frames.length;
    }finally{ satBusy=false; }
    if(!vale()) return void loadSat();
    satUI(); mover(); invalidate();
  }
  /* ciclo: medio segundo entre cuadros, con fundido, y una pausa en la imagen más nueva */
  const TRAMO=ancho?380:560, PAUSA=1800;
  function pintar(){
    uctx.clearRect(0,0,W,H); const n=frames.length; if(!n) return;
    const p=play&&n>1?Math.min(pos/TRAMO,n-1):n-1, a=Math.floor(p), f=p-a;
    uctx.drawImage(frames[a].cv,0,0,W,H);
    if(f>0){ uctx.globalAlpha=f; uctx.drawImage(frames[a+1].cv,0,0,W,H); uctx.globalAlpha=1; }
    satHora(frames[Math.round(p)].ms);
  }
  function paso(ts){
    raf=0; if(!play||!enPantalla||document.hidden||frames.length<2){ antes=0; return; }
    if(!antes||ts-antes>33){ if(antes) pos=(pos+Math.min(ts-antes,200))%((frames.length-1)*TRAMO+PAUSA); antes=ts; pintar(); }
    raf=requestAnimationFrame(paso);
  }
  function mover(){ if(!raf) raf=requestAnimationFrame(paso); }
  const tiles=new Map();   // respaldo: la última imagen fija, si no se pudo armar ningún cuadro
  function tile(z,x,y){
    const key=z+'/'+x+'/'+y; let t=tiles.get(key);
    if(t===undefined){ t=new Image(); t.decoding='async';
      t.onload=()=>invalidate(); t.onerror=()=>tiles.set(key,null);
      t.src=satUrl(0,z,x,y); tiles.set(key,t); }
    return t&&t.complete&&t.naturalWidth?t:null;
  }
  function drawSat(){
    if(showSat&&frames.length&&satKey===W+'x'+H) return pintar();
    uctx.clearRect(0,0,W,H); if(!showSat||!satFail) return;
    const g=satGrid();
    for(const q of g.l){ const im=tile(g.z,q[0],q[1]); if(im) uctx.drawImage(im,q[2],q[3],g.tw+1,g.tw+1); }
  }
  function satHora(ms){ const e=root.querySelector('.m-sat span'), v=t('Nubes')+' '+horaPY(ms); if(e&&e.textContent!==v) e.textContent=v; }
  function satUI(){
    const b=root.querySelector('.m-sat'); if(!b) return;
    b.querySelector('i').innerHTML=icon(play?'pause':'play'); b.setAttribute('aria-pressed',play);
    b.setAttribute('aria-label',t(play?'Pausar las nubes':'Mover las nubes'));
    if(!frames.length) b.querySelector('span').textContent=t(satFail?'Nubes no disponibles':'Cargando nubes…');
  }

  /* ---------- campo + viento ---------- */
  function drawField(){
    octx.clearRect(0,0,W,H);
    if(field==='none'||!V||!wtIdx) return;
    const t=Math.min(nowI,T.length-1), arr=field==='rain'?V.p[t]:V.wg[t], st=field==='rain'?RAIN:GUST;
    const D=imgBuf.data, nc=fw*fh;
    for(let c=0;c<nc;c++){ const b=c*NEAR; let v=0;
      for(let m=0;m<NEAR;m++) v+=arr[wtIdx[b+m]]*wtW[b+m];
      const col=ramp(v,st), o=c<<2; D[o]=col[0]; D[o+1]=col[1]; D[o+2]=col[2]; D[o+3]=col[3]; }
    bctx.putImageData(imgBuf,0,0);
    const k=S/S0; octx.save();
    octx.setTransform(k*DPR,0,0,k*DPR,-ox*DPR,-oy*DPR); octx.clip(landPath);
    octx.imageSmoothingEnabled=true; octx.imageSmoothingQuality='high';
    octx.drawImage(bmp,X0,Y0,X1-X0,Y1-Y0); octx.restore();
    // flechas de viento
    const wd=V.wd[t], ws=V.ws[t], wg=V.wg[t], dense=S>fitS*2.2?1:(W<620?3:2);
    octx.lineCap='round';
    for(let i=0;i<NGRID;i++){ const p=PTS[i];
      const gx=Math.round((p[0]-BB[0])/STEP), gy=Math.round((p[1]-BB[1])/STEP);
      if(dense>1&&(gx+gy)%dense!==0) continue;
      const sp=ws[i]; if(sp<1) continue;
      const x=lon2x(p[0],S)-ox, y=lat2y(p[1],S)-oy; if(x<-30||y<-30||x>W+30||y>H+30) continue;
      const L=(5+Math.min(sp,60)/60*11)*Math.min(1.9,Math.max(.85,S/fitS*.9));
      const b=(wd[i]+180)*Math.PI/180, ux=Math.sin(b), uy=-Math.cos(b);
      const al=.34+Math.min(wg[i],90)/90*.44;
      octx.strokeStyle=showSat?`rgba(255,255,255,${al.toFixed(2)})`:`rgba(18,32,50,${al.toFixed(2)})`;
      octx.lineWidth=sp>35?1.5:1.15;
      const x1=x+ux*L/2, y1=y+uy*L/2, hw=L*.34, a=Math.atan2(uy,ux);
      octx.beginPath(); octx.moveTo(x-ux*L/2,y-uy*L/2); octx.lineTo(x1,y1);
      octx.moveTo(x1,y1); octx.lineTo(x1-hw*Math.cos(a-.42),y1-hw*Math.sin(a-.42));
      octx.moveTo(x1,y1); octx.lineTo(x1-hw*Math.cos(a+.42),y1-hw*Math.sin(a+.42)); octx.stroke(); }
  }

  /* ---------- capa de alertas: círculo por departamento ---------- */
  const mpp=lat=>Math.cos(lat*Math.PI/180)*EARTH/S;   // metros por píxel en esa latitud
  function circles(){
    const out=[];
    DEPS.forEach(d=>{ const a=alerts[d.key]; if(!a) return;
      const L=LEVELS[a.level]; if(!L) return;
      const x=lon2x(d.c[0],S)-ox, y=lat2y(d.c[1],S)-oy;
      out.push({d,a,L,x,y,r:(26000+L.z*16000)/mpp(d.c[1])}); });
    return out.sort((p,q)=>p.L.z-q.L.z);  // los más graves arriba
  }
  function drawAlerts(){
    let h='';
    for(const c of circles()){
      h+=`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${Math.max(6,c.r).toFixed(1)}" fill="${c.L.c}" fill-opacity=".22" stroke="${c.L.c}" stroke-opacity=".85" stroke-width="1.5"/>`;
    }
    alG.innerHTML=h;
    if(popKey) placePop();
  }

  /* ---------- popup ---------- */
  function openPop(key){
    const a=alerts[key], d=DEPS.find(x=>x.key===key); if(!a||!d) return;
    const L=LEVELS[a.level], esc=opts.esc||(s=>s);
    popKey=key;
    pop.innerHTML=`<div class="pt"><i class="dot" style="background:${L.c}"></i><b>${esc(d.n)}</b></div>`+
      `<div class="ps">Nivel ${esc(L.t.toLowerCase())} · ${a.count} ${a.count===1?'aviso':'avisos'}</div>`+
      `<button class="pl">Ver avisos ${icon('chevron')}</button>`;
    pop.querySelector('.pl').onclick=()=>{ closePop(); opts.onRegion&&opts.onRegion(key); };
    pop.hidden=false; placePop();
  }
  function placePop(){
    const d=DEPS.find(x=>x.key===popKey); if(!d) return;
    const x=lon2x(d.c[0],S)-ox, y=lat2y(d.c[1],S)-oy;
    const pw=pop.offsetWidth||190, ph=pop.offsetHeight||90;
    pop.style.left=Math.min(Math.max(8,x-pw/2),W-pw-8)+'px';
    pop.style.top=Math.min(Math.max(8,y-ph-14),H-ph-8)+'px';
  }
  function closePop(){ popKey=null; pop.hidden=true; }
  function hitTest(sx,sy){
    let best=null;
    for(const c of circles()){ const d=Math.hypot(sx-c.x,sy-c.y);
      if(d<=Math.max(c.r,22)&&(!best||c.L.z>best.L.z||(c.L.z===best.L.z&&d<best.dist))) best={...c,dist:d}; }
    return best;
  }

  /* ---------- frame ---------- */
  let pending=false;
  function invalidate(){ if(!pending){ pending=true; requestAnimationFrame(()=>{ pending=false; draw(); }); } }
  function draw(){
    const k=S/S0, tr=`translate(${(-ox).toFixed(2)},${(-oy).toFixed(2)}) scale(${k})`;
    bgG.setAttribute('transform',tr); lineG.setAttribute('transform',tr);
    drawSat(); drawField(); drawAlerts();
    drawCities();
    const show=!FIXED&&S>fitS*(W<500?1.35:0.9);
    DEPS.forEach(d=>{ const x=lon2x(d.c[0],S)-ox, y=lat2y(d.c[1],S)-oy;
      const vis=show&&x>-60&&y>-20&&x<W+60&&y<H+20;
      d._el.style.display=vis?'block':'none';
      if(vis){ d._el.style.left=x+'px'; d._el.style.top=y+'px'; } });
  }

  /* ---------- pronóstico (sólo si se pide una capa) ---------- */
  async function loadForecast(){
    if(loading||(V&&Date.now()-lastLoad<15*60e3)) return;
    if(!navigator.onLine){ stamp.textContent='Sin conexión: pronóstico no disponible'; return; }
    loading=true; stamp.textContent='Cargando pronóstico…';
    try{
      const lat=PTS.map(p=>p[1]), lon=PTS.map(p=>p[0]), nap=ms=>new Promise(r=>setTimeout(r,ms));
      const grab=async(u,delay)=>{ await nap(delay);
        for(let k=0;k<4;k++){ let r; try{ r=await fetch(u); }catch(e){ if(k===3) throw e; await nap(1400*(k+1)); continue; }
          if(r.ok) return r.json();
          if(r.status===429||r.status>=500){ if(k===3) throw new Error('HTTP '+r.status); await nap(2500*(k+1)); continue; }
          throw new Error('HTTP '+r.status); } };
      const jobs=[]; let slot=0;
      for(let a=0;a<lat.length;a+=52){ const b=Math.min(a+52,lat.length);
        jobs.push(grab(`${API}?latitude=${lat.slice(a,b).join(',')}&longitude=${lon.slice(a,b).join(',')}`+
          `&hourly=${HOURLY}&current=precipitation&forecast_days=2&timezone=${encodeURIComponent(TZ)}`,(slot++)*160)); }
      const out=(await Promise.all(jobs)).flatMap(j=>Array.isArray(j)?j:[j]);
      if(out.length!==PTS.length) throw new Error('respuesta incompleta');
      T=out[0].hourly.time; const nt=T.length, np=PTS.length;
      V={p:[],ws:[],wg:[],wd:[]};
      for(let t=0;t<nt;t++){ V.p.push(new Float32Array(np)); V.ws.push(new Float32Array(np));
        V.wg.push(new Float32Array(np)); V.wd.push(new Float32Array(np)); }
      out.forEach((o,i)=>{ const h=o.hourly; for(let t=0;t<nt;t++){
        V.p[t][i]=h.precipitation[t]||0; V.ws[t][i]=h.wind_speed_10m[t]||0;
        V.wg[t][i]=h.wind_gusts_10m[t]||0; V.wd[t][i]=h.wind_direction_10m[t]||0; } });
      const hk=out[0].current.time.slice(0,13);
      nowI=Math.max(0,T.findIndex(x=>x.slice(0,13)===hk));
      lastLoad=Date.now();
      buildWeights();
      stamp.textContent=`Pronóstico ${T[nowI].slice(11,16)} · Open-Meteo`;
      invalidate();
    }catch(e){
      stamp.textContent=String(e.message||e).indexOf('429')>=0?'Pronóstico limitado: probá en unos minutos':'No se pudo cargar el pronóstico';
    }finally{ loading=false; }
  }

  function drawLegend(){
    if(field==='none'){ legend.hidden=true; return; }
    const st=field==='rain'?RAIN:GUST;
    legend.querySelector('.lt').textContent=field==='rain'?'Lluvia mm/h':'Ráfagas km/h';
    legend.querySelector('.lb').innerHTML=st.map(s=>`<i style="background:${cssCol(s[1])}"></i>`).join('');
    legend.querySelector('.lk').innerHTML=st.map((s,i)=>`<span>${i%3===0?s[0]:''}</span>`).join('');
    legend.hidden=false;
  }
  function setField(f){
    field=f;
    root.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.f===f));
    if(f==='none') stamp.textContent='';
    drawLegend(); if(f!=='none') loadForecast(); invalidate();
  }

  /* ---------- interacción ---------- */
  const ptrs=new Map(); let last=null, moved=0, panning=false, pinchD=0;
  root.addEventListener('pointerdown',e=>{
    if(e.target.closest('.glass')) return;   // los controles reciben su propio clic
    ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(ptrs.size===1){ last={x:e.clientX,y:e.clientY}; moved=0; }
    try{ root.setPointerCapture(e.pointerId); }catch(_){}
  });
  root.addEventListener('pointermove',e=>{
    if(FIXED||!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(ptrs.size===1){ const dx=e.clientX-last.x, dy=e.clientY-last.y; moved+=Math.abs(dx)+Math.abs(dy);
      if(moved>5){ panning=true; root.classList.add('drag'); }
      if(panning){ ox-=dx; oy-=dy; clampView(); invalidate(); }
      last={x:e.clientX,y:e.clientY};
    }else if(ptrs.size===2){ const a=[...ptrs.values()], d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
      if(pinchD&&d>0){ const r=root.getBoundingClientRect(); zoomAt((a[0].x+a[1].x)/2-r.left,(a[0].y+a[1].y)/2-r.top,d/pinchD); }
      pinchD=d; panning=true; moved=99; }
  },{passive:true});
  function endPtr(e){
    const was=ptrs.has(e.pointerId); ptrs.delete(e.pointerId);
    if(ptrs.size<2) pinchD=0;
    if(ptrs.size===0){
      if(was&&e.type==='pointerup'&&moved<=5){   // toque: prueba los círculos a mano
        const r=root.getBoundingClientRect(), h=hitTest(e.clientX-r.left,e.clientY-r.top);
        if(FIXED&&opts.onCity){   // la ciudad más cercana al dedo; tocar el nombre siempre gana
          let b=-1, bd=70; cty.forEach((c,i)=>{ const q=c.e.getBoundingClientRect(); if(q.width&&e.clientX>=q.left-4&&e.clientX<=q.right+4&&e.clientY>=q.top-6&&e.clientY<=q.bottom+6){ bd=-1; b=i; return; }
            const d=Math.hypot(lon2x(c.lo,S)-ox-(e.clientX-r.left),lat2y(c.la,S)-oy-(e.clientY-r.top))+(c.e.style.display==='none'?14:0); if(d<bd){ bd=d; b=i; } });
          if(b>=0) return void opts.onCity(b); }
        if(h) openPop(h.d.key); else closePop();
      }
      panning=false; root.classList.remove('drag'); }
  }
  root.addEventListener('pointerup',endPtr); root.addEventListener('pointercancel',endPtr);
  root.addEventListener('wheel',e=>{ if(FIXED||e.target.closest('.glass')) return; e.preventDefault();
    const r=root.getBoundingClientRect(); zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*.0022)); },{passive:false});
  root.addEventListener('dblclick',e=>{ if(FIXED||e.target.closest('.glass')) return;
    const r=root.getBoundingClientRect(); zoomAt(e.clientX-r.left,e.clientY-r.top,1.8); });

  root.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>setField(b.dataset.f));
  const satB=root.querySelector('[data-t="sat"]');
  if(satB) satB.onclick=()=>{ showSat=!showSat; satB.classList.toggle('on',showSat); satB.setAttribute('aria-pressed',showSat);
    root.classList.toggle('sat',showSat); invalidate(); };
  const zin=root.querySelector('[data-z="in"]');
  if(zin){ zin.onclick=()=>zoomAt(W/2,H/2,1.6);
    root.querySelector('[data-z="out"]').onclick=()=>zoomAt(W/2,H/2,1/1.6);
    root.querySelector('[data-z="fit"]').onclick=()=>{ fitView(); invalidate(); }; }
  if(FIXED) root.classList.add('sat');

  const satBtn=root.querySelector('.m-sat');
  if(satBtn) satBtn.onclick=()=>{ play=!play; pos=0; satUI(); if(play){ loadSat(); mover(); } invalidate(); };
  let espera=0; const tamano=()=>{ layout(false); clearTimeout(espera); espera=setTimeout(loadSat,250); };
  if('ResizeObserver' in window) new ResizeObserver(tamano).observe(root);
  else window.addEventListener('resize',tamano);

  buildGeometry(); layout(true); satUI(); loadSat();
  if('IntersectionObserver' in window) new IntersectionObserver(l=>{ enPantalla=l[l.length-1].isIntersecting; if(enPantalla){ loadSat(); mover(); } }).observe(root);
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ loadSat(); mover(); if(field!=='none') loadForecast(); } });
  setInterval(()=>{ if(satFail) tiles.clear(); loadSat(); },5*60e3);
  // En 2G o con ahorro de datos arranca sin pronóstico; la capa de avisos siempre está.
  setField(opts.field||(lento?'none':'rain'));
  setInterval(()=>{ if(field!=='none') loadForecast(); },15*60e3);

  return {
    /* alerts: { [depKey]: { level:'rojo'|'naranja'|'amarillo'|'verde', count:n } } */
    setAlerts(a){ alerts=a||{}; if(popKey&&!alerts[popKey]) closePop(); invalidate(); },
    open: openPop,
    relayout(){ layout(false); },
    relabel(tr){ const l=[[ 'none','Avisos'],['rain','Lluvia'],['gust','Ráfagas']];
      root.querySelectorAll('.seg button').forEach(b=>{ const f=l.find(x=>x[0]===b.dataset.f); if(f) b.textContent=tr(f[1]); }); satUI(); invalidate();
      stamp.textContent=stamp.textContent; },
    depAt(lon,lat){   // departamento que contiene el punto (para el GPS del pedido)
      const pip=(x,y,r)=>{ let o=false; for(let i=0,j=r.length-1;i<r.length;j=i++){
        const a=r[i],b=r[j]; if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])) o=!o; } return o; };
      for(const d of DEPS) for(const poly of rings(d.g)) if(pip(lon,lat,poly[0])) return d.key;
      return null;
    }
  };
}
SOSMap.CIUDADES=CIUDADES;
self.SOSMap=SOSMap;
})();
