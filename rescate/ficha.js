/* Rescate Paraguay — ficha legible de cada persona.
   La usan api.js (la guarda en el campo _ficha, primero en la consola de Firestore)
   y admin.html (la muestra). Una sola definición para que digan lo mismo.
   ficha.pedido(p) / ficha.voluntario(v) -> [[grupo,[[etiqueta,texto],...]],...] */
(function(){
'use strict';
const D=self.SOS;
const lbl=(l,k)=>{ const f=l.find(x=>x[0]===k); return f?f[1]:(k||''); };
const lista=(l,ks)=>(ks||[]).map(k=>lbl(l,k)).join(', ');

function nombre(n){
  n=String(n||'').trim().replace(/\s+/g,' ');
  if(n!==n.toLowerCase()&&n!==n.toUpperCase()) return n;      // ya viene con mayúsculas propias
  return n.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/ (De|Del|La|Las|Los|Da|Do|Dos|Y|E)(?= )/g,m=>m.toLowerCase());
}
function tel(x){
  const d=String(x||'').replace(/\D/g,''); let m;
  if(m=d.match(/^595(\d{3})(\d{3})(\d{3})$/)) return `+595 ${m[1]} ${m[2]} ${m[3]}`;
  if(m=d.match(/^55(\d{2})(\d{4,5})(\d{4})$/)) return `+55 ${m[1]} ${m[2]}-${m[3]}`;
  return d?'+'+d:'';
}
function documento(p){
  const k=p.docTipo||'ci', v=String(p.doc||p.ci||''); if(!v) return '';
  let n=v; const c=v.match(/^(\d{3})(\d{3})(\d{3})(\d{2})$/);
  if(k==='cpf'&&c) n=`${c[1]}.${c[2]}.${c[3]}-${c[4]}`;
  else if(/^\d{5,8}$/.test(v)) n=v.replace(/\B(?=(\d{3})+$)/g,'.');
  return `${D.DOC_NAMES[k]||k.toUpperCase()} ${n}`;
}
function pais(p){ const c=D.COUNTRIES.find(x=>x.k===p.pais); return p.nacionalidad==='extranjera'?(c?c.n:'Extranjera'):'Paraguay'; }
function hora(ts){ const d=new Date(ts); return isNaN(d)?'':d.toLocaleString('es-PY',{timeZone:'America/Asuncion',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}); }
const mapa=c=>c?`https://www.google.com/maps?q=${c.lat},${c.lon}`:'';
function zonaIp(r){ return r?[r.ciudad,r.region,r.pais].filter((x,i,a)=>x&&a.indexOf(x)===i).join(', '):''; }
const PRIO={1:'Máxima',2:'Alta'};
const limpio=g=>g.map(([t,f])=>[t,f.filter(x=>x[1])]).filter(x=>x[1].length);

const persona=p=>['Persona',[['Nombre',nombre(p.nombre)],['Documento',documento(p)],['Nacionalidad',pais(p)]]];
const contacto=p=>['Contacto',[['WhatsApp',tel(p.tel)],['Dirección',p.dir]]];
/* La IP da la zona del proveedor de internet, no el lugar de la persona. */
const conexion=p=>{ const r=p.red; return ['Conexión',r?[['IP',r.ip],['Zona aproximada',zonaIp(r)],
  ['Margen',r.radioKm?`± ${r.radioKm} km`:''],['Proveedor',r.proveedor]]:[]]; };

self.FICHA={
  nombre, tel, documento, hora, mapa, zonaIp, lista,
  pedido:p=>limpio([
    persona(p), contacto(p),
    ['Lugar',[['Ciudad',p.ciu],['Departamento',p.dep],[p.fuente?'Dirección':'',p.fuente?p.dir:''],['Referencia',p.ref],['Cómo se ubicó',p.fuente==='gps'?'Con el GPS del teléfono':p.fuente==='manual'?'Escrita a mano: confirmar antes de mover un equipo':''],['Ubicación confirmada',p.fuente?(p.ubicada?'Sí, por el equipo':'Todavía no'):''],
      ['GPS',p.coords?`${p.coords.lat}, ${p.coords.lon} (${p.coords.ajustada?'punto marcado por la persona':'± '+p.coords.acc+' m'})${p.coords.fuera?' · fuera de Paraguay, puede pedir para otra persona':p.coords.confirmada===false?' · la persona dice que NO está ahí':p.coords.confirmada?' · confirmado por la persona':''}${p.coords.at?' · leído '+hora(p.coords.at):''}`:p.fuente?'Sin lectura del GPS':p.gpsFalla?'El teléfono no logró ubicarse':'No compartió su ubicación'],['Mapa',mapa(p.coords)]]],
    ['Emergencia',[['Prioridad',PRIO[p.prio]||'Normal'],['Situación',(p.sitLabels||[p.sitLabel]).filter(Boolean).join(', ')],
      ['Necesita',lista(D.NEEDS,p.needs)],['Altura del agua',lbl(D.AGUA,p.agua)],['Desde',lbl(D.DESDE,p.desde)],['Lo que contó',p.detalle],
      ['Persona que falta',p.desaparecido?[nombre(p.desaparecido.nombre),lbl(D.EDAD,p.desaparecido.edad),p.desaparecido.visto&&'visto: '+lbl(D.VISTO,p.desaparecido.visto)].filter(Boolean).join(' · '):''],
      ['Servicio que corresponde',p.sectorNombre],['Pedido el',hora(p.ts)]]],
    ['Grupo',[['Personas',String(p.ppl||1)],['Hay',lista(D.VULN,p.vuln)],['Necesitan cuidado especial',p.nvuln!=null?String(p.nvuln):''],['Dónde están',lbl(D.DONDE,p.donde)],
      ['Voluntarios',p.visibleVoluntarios?'Acepta que la contacten':'Sólo el equipo']]],
    conexion(p)]),
  voluntario:v=>limpio([
    persona(v), contacto(v),
    ['Ayuda',[['Ofrece',lista(D.RECURSOS,v.recursos)||'Su tiempo'],['Zona',[v.ciu,v.dep].filter(Boolean).join(', ')],['Se registró el',hora(v.ts)]]],
    conexion(v)]),
  /* mapa numerado: la consola de Firestore ordena los campos por nombre */
  guardar(g){ const o={}; g.forEach(([t,f],i)=>{ o[`${i+1} ${t}`]=Object.fromEntries(f); }); return o; }
};
})();
