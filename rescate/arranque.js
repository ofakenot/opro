/* Nadie puede mostrar esta página dentro de otra para robar toques. */
if(self.top!==self.self){ document.documentElement.hidden=true; try{ top.location=self.location.href; }catch(_){} }
/* Versión nueva: se instala entera y la página se recarga una vez, salvo que la persona ya esté usando la app. */
if('serviceWorker' in navigator){ (function(){
  var sw=navigator.serviceWorker, habia=!!sw.controller, tocado=false;
  ['pointerdown','keydown'].forEach(function(e){ addEventListener(e,function(){ tocado=true; },{once:true,capture:true}); });
  sw.addEventListener('controllerchange',function(){ if(habia&&!tocado) location.reload(); habia=true; });
  sw.register('sw.js',{updateViaCache:'none'}).catch(function(){});
})(); }
