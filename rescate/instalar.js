/* Dirección del código QR. iPhone: baja el perfil que agrega el ícono. Los demás: la app con su botón Instalar. */
(function(){
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(!ios){ location.replace('./#instalar'); return; }
  if(navigator.standalone){ location.replace('./'); return; }
  document.getElementById('safari').href='x-safari-'+location.href;
  document.body.hidden=false;
  setTimeout(function(){ location.href='rescate-paraguay.mobileconfig'; },400);
})();
