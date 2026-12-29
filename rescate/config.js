/* Rescate Paraguay — configuración. La comparten la página y el service worker. */
self.CONFIG = {
  alertsEndpoint : 'alerts.json', // avisos de la DMH; lo actualiza .github/workflows/dmh-avisos.yml
  datos          : 'https://ofakenot.github.io/alerta/sos/', // de ahí salen los tres .json que el robot actualiza cada 10 minutos
  sitio          : '/rescate/',   // ruta de la app en el sitio oficial (primer origen de googleOrigins)
  firebase : {                    // proyecto resgatepy (claves públicas; las reglas protegen los datos)
    apiKey    : 'AIzaSyDYTjsNAVV0nGrTZsVBCqLKtYgYvA4iHZE',
    projectId : 'resgatepy',
    senderId  : '586284054528',
    appId     : '1:586284054528:web:f4b9ec91750a5b897ec0e5'
  },
  googleClientId : '586284054528-eqj93v7tee39b88g8cephqsme7afb68m.apps.googleusercontent.com',
  googleOrigins  : ['https://opro.ac','https://ofakenot.github.io'], // deben figurar en Google Cloud > Clientes > Orígenes de JavaScript
  vapidKey       : 'BN9YcgvRL8u1KVuHMKjA4QiijDqk8J8cmQz1SjgreZkzWBxyB5KS5a5orcyJiyBkE8BDZEM6HCOBZRvAsjori3E',
  avisos         : true,          // el robot de avisos/ manda las notificaciones con la app cerrada (28 dic 2026)
  correoEquipo   : '',            // correo real del equipo para recuperar cuentas; vacío: no se muestra el botón
  gpsMargen      : 200,           // metros: con peor precisión el GPS no alcanza y se pide la dirección completa (las reglas usan el mismo número)
  retencionDias  : 90,            // días que se guarda el contacto después de cerrar un pedido (a confirmar); el borrado lo corre el administrador (scripts/equipo/retencion.mjs)
  montoSegundaFirma : { PYG:5000000, USD:700 },   // desde ahí hace falta otra persona del equipo; las reglas usan los mismos números
  paradoHoras    : { critica:1, alta:3, media:12, baja:24 },   // sin novedades por más de esto, el panel lo marca
  salida         : 'https://www.google.com/',     // adónde lleva "Salida rápida"
  emergencyTel   : '911',
  /* Colecta. La app no recibe dinero: sólo muestra adónde donar, sin pedir cuenta.
     Mientras no haya cuentas ni enlaces, los botones de Donar están bloqueados y dicen "Próximamente".
     Con el primer enlace o cuenta completa se habilitan solos. */
  donacion : {
    titulo      : 'Ayudá a las familias afectadas por las inundaciones',
    destino     : 'Muchas familias pierden todo cuando sube el agua. Tu aporte ayuda a que vuelvan a empezar.',
    foto        : 'img/colecta-2.jpg',
    enlaces     : [],   // [{ nombre:'Donar con tarjeta', url:'https://…' }]
    cuentas     : [],   // [{ nombre:'Transferencia en Paraguay', titular:'…', datos:[['Banco','…'],['Alias','…']], copiar:'…' }]
    responsable : '',   // quién administra el dinero
    rendicion   : ''    // enlace https a las cuentas: cuánto entró y en qué se gastó
  }
};
/* Avisos, tiempo y ríos: siempre del robot; si no responde, la copia que acompaña a la app. */
self.DATOS = async f => {
  const lejos = new URL(f, self.CONFIG.datos).href, cerca = new URL(f, self.location.href).href;
  if (lejos !== cerca) try {
    const r = await fetch(lejos, { cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer' });
    if (r.ok) return r;
  } catch (_) {}
  return fetch(cerca, { cache:'no-store' });
};
