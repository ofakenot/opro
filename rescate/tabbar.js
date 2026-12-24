/* Liquid Glass Tab Bar — port en JS puro del componente React `liquid-glass-tab-bar.tsx`.
   Mismas capas (base de vidrio, íconos base recortados por la gota, capa azul ampliada,
   casca óptica) y la misma física de resorte. Sin React, sin Tailwind, sin build:
   la app tiene que cargar en 2G y funcionar offline. */
(function(){
'use strict';

function rubberBandClamp(val,min,max,over){
  over=over==null?14:over;
  if(val<min) return min-over*(1-Math.exp(-(min-val)/42));
  if(val>max) return max+over*(1-Math.exp(-(val-max)/42));
  return val;
}

function LiquidGlassTabBar(host,opts){
  const items=opts.items||[];
  let activeId=opts.value!==undefined?opts.value:(items[0]&&items[0].id);
  const onChange=opts.onChange||function(){};
  const idx=id=>Math.max(0,items.findIndex(i=>i.id===id));
  const cols=`repeat(${items.length},minmax(0,1fr))`;
  const tabs=(cls,role)=>items.map((it,i)=>
    `<div class="lg-tab ${cls}"${role?` role="tab" aria-selected="false" data-i="${i}"`:''}>`+
    `<span class="lg-ic">${it.icon}</span><span class="lg-lb">${it.label}</span></div>`).join('');

  host.classList.add('lg-wrap');
  host.innerHTML=
    `<div class="lg-bar" role="tablist" aria-label="Navegación" tabindex="0">`+
      `<div class="lg-base" aria-hidden="true"><div class="lg-rim"></div></div>`+
      `<div class="lg-icons"><div class="lg-grid" style="grid-template-columns:${cols}">${tabs('lg-ink',true)}</div></div>`+
      `<div class="lg-lens" aria-hidden="true" style="opacity:0">`+
        `<div class="lg-rest"></div>`+
        `<div class="lg-blue"><div class="lg-grid" style="grid-template-columns:${cols}">${tabs('lg-acc',false)}</div></div>`+
        `<div class="lg-shell"><div class="lg-ring"></div><div class="lg-disp"></div></div>`+
      `</div>`+
      `<div class="lg-badges"></div>`+
    `</div>`;

  const bar=host.querySelector('.lg-bar'), base=host.querySelector('.lg-icons'),
        lens=host.querySelector('.lg-lens'), rest=host.querySelector('.lg-rest'),
        shell=host.querySelector('.lg-shell'), blue=host.querySelector('.lg-blue'),
        badges=host.querySelector('.lg-badges');

  const P={x:0,vx:0,targetX:0,lift:0,vLift:0,targetLift:0,dragging:false,initialized:false,
    barWidth:0,barHeight:64,padding:5,slotWidth:0,
    reducedMotion:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)};
  const G={downX:0,downTime:0,didDrag:false,startCenterX:0};
  let raf=null,last=null,settle=null;

  const center=(i)=>P.padding+(i+.5)*P.slotWidth;
  function measure(){
    const r=bar.getBoundingClientRect();
    P.barWidth=r.width; P.barHeight=r.height||64; P.padding=5;
    P.slotWidth=Math.max(0,r.width-10)/Math.max(1,items.length);
  }
  function apply(cx,vx,lift){
    if(!P.slotWidth||!P.barWidth) return;
    const W=P.barWidth,H=P.barHeight;
    const cl=Math.max(0,Math.min(1.18,lift)), vl=Math.max(0,Math.min(1,lift));
    const restW=P.slotWidth, restH=H-8, liftW=P.slotWidth+24, liftH=H+18;
    const vn=Math.min(1,(P.reducedMotion?0:Math.abs(vx))/1150);
    const w=(restW+(liftW-restW)*cl)*(1+vn*.28*vl);
    const h=Math.max(restH,(restH+(liftH-restH)*cl)*(1-vn*.14*vl));
    const bx=cx-w/2, by=H/2-h/2;
    lens.style.opacity='1';
    lens.style.width=w.toFixed(2)+'px'; lens.style.height=h.toFixed(2)+'px';
    lens.style.transform=`translate3d(${bx.toFixed(2)}px,${by.toFixed(2)}px,0)`;
    rest.style.opacity=Math.max(0,1-vl*1.9).toFixed(3);
    shell.style.opacity=Math.min(1,vl*1.25).toFixed(3);
    const mag=P.reducedMotion?1:1+.16*vl;
    blue.style.width=W.toFixed(2)+'px'; blue.style.height=H.toFixed(2)+'px';
    blue.style.transform=`translate3d(${(w/2-cx*mag).toFixed(2)}px,${(h/2-(H/2)*mag).toFixed(2)}px,0) scale(${mag.toFixed(4)})`;
    const r=Math.max(0,Math.min(w,h)/2-.05), x1=bx+r, x2=Math.max(x1,bx+w-r), y1=by, y2=by+h;
    base.style.clipPath=`path(evenodd,"M -120 -120 H ${(W+120).toFixed(1)} V ${(H+120).toFixed(1)} H -120 Z M ${x1.toFixed(2)} ${y1.toFixed(2)} H ${x2.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} H ${x1.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z")`;
  }
  function loop(){
    if(raf!==null) return;
    last=performance.now();
    const step=now=>{
      const dt=Math.min(.032,Math.max(.001,(now-(last||now))/1000)); last=now;
      const ks=P.dragging?540:280, kd=P.dragging?31:20.5;
      P.vx+=((P.targetX-P.x)*ks-P.vx*kd)*dt; P.x+=P.vx*dt;
      const ls=P.targetLift>P.lift?420:280, ld=P.targetLift>P.lift?23:22;
      P.vLift+=((P.targetLift-P.lift)*ls-P.vLift*ld)*dt; P.lift+=P.vLift*dt; if(P.lift<0) P.lift=0;
      apply(P.x,P.vx,P.lift);
      if(!P.dragging&&Math.abs(P.targetX-P.x)<.06&&Math.abs(P.vx)<.35&&Math.abs(P.targetLift-P.lift)<.002&&Math.abs(P.vLift)<.015){
        P.x=P.targetX; P.vx=0; P.lift=P.targetLift; P.vLift=0; apply(P.x,0,P.lift); raf=null; return; }
      raf=requestAnimationFrame(step);
    };
    raf=requestAnimationFrame(step);
  }
  function sync(){
    measure(); if(!P.slotWidth) return;
    const cx=center(idx(activeId));
    if(!P.initialized){ P.x=P.targetX=cx; P.initialized=true; apply(cx,0,P.lift); }
    else if(!P.dragging){ P.targetX=cx; loop(); }
    placeBadges(); aria();
  }
  function aria(){ host.querySelectorAll('[role="tab"]').forEach((t,i)=>t.setAttribute('aria-selected',i===idx(activeId))); }
  const nearest=x=>Math.max(0,Math.min(items.length-1,Math.round((x-P.padding)/Math.max(1,P.slotWidth)-.5)));
  function commit(i,flight){
    i=Math.max(0,Math.min(items.length-1,i)); const it=items[i]; if(!it) return;
    P.targetX=center(i);
    if(flight){ P.targetLift=1; clearTimeout(settle);
      settle=setTimeout(()=>{ if(!P.dragging){ P.targetLift=0; loop(); } },210); }
    const changed=it.id!==activeId; activeId=it.id; aria();
    if(changed) onChange(it.id);
    loop();
  }

  bar.addEventListener('pointerdown',e=>{
    try{ bar.setPointerCapture(e.pointerId); }catch(_){}
    clearTimeout(settle); measure();
    const r=bar.getBoundingClientRect(), i=nearest(e.clientX-r.left), cx=center(i);
    P.dragging=true; P.targetLift=1; P.targetX=cx;
    G.downX=e.clientX; G.downTime=performance.now(); G.didDrag=false; G.startCenterX=cx;
    loop();
  });
  bar.addEventListener('pointermove',e=>{
    if(!P.dragging) return;
    const dx=e.clientX-G.downX;
    if(!G.didDrag){ if(Math.abs(dx)<=3) return; G.didDrag=true; }
    P.targetX=rubberBandClamp(G.startCenterX+dx,center(0),center(items.length-1),14); loop();
  });
  const up=()=>{
    if(!P.dragging) return; P.dragging=false;
    const quick=!G.didDrag&&performance.now()-G.downTime<240;
    const i=nearest(G.didDrag?P.targetX+P.vx*.03:P.targetX);
    if(quick) commit(i,true); else { P.targetLift=0; commit(i,false); }
  };
  bar.addEventListener('pointerup',up); bar.addEventListener('pointercancel',up);
  bar.addEventListener('contextmenu',e=>e.preventDefault());
  bar.addEventListener('keydown',e=>{
    const a=idx(activeId), n=items.length, map={ArrowRight:(a+1)%n,ArrowLeft:(a-1+n)%n,Home:0,End:n-1};
    if(e.key in map){ e.preventDefault(); commit(map[e.key],true); }
  });

  /* contador sobre una pestaña (Alertas) */
  const counts={};
  function placeBadges(){
    badges.innerHTML=Object.keys(counts).filter(id=>counts[id]).map(id=>{
      const x=center(idx(id))+11;
      return `<span class="lg-badge" style="left:${x.toFixed(1)}px">${counts[id]>99?'99+':counts[id]}</span>`; }).join('');
  }

  if('ResizeObserver' in window) new ResizeObserver(sync).observe(bar); else addEventListener('resize',sync);
  requestAnimationFrame(sync);

  return {
    set(id){ if(id===activeId) return; const i=idx(id); activeId=items[i].id; aria();
      if(!P.initialized) return sync();
      P.targetX=center(i); P.targetLift=1; clearTimeout(settle);
      settle=setTimeout(()=>{ P.targetLift=0; loop(); },210); loop(); },
    badge(id,n){ counts[id]=n; placeBadges(); },
    relabel(labels){ if(!labels||!labels.length) return;
      items.forEach((it,i)=>{ if(labels[i]!=null) it.label=labels[i]; });
      host.querySelectorAll('.lg-lb').forEach((n,i)=>{ if(labels[i%labels.length]!=null) n.textContent=labels[i%labels.length]; });
      aria(); sync(); }
  };
}
self.LiquidGlassTabBar=LiquidGlassTabBar;
})();
