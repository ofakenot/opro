/* Rescate Paraguay — catálogos. Sin emojis: sólo texto e íconos SVG por nombre. */
(function(){
'use strict';

const slug = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

/* 17 departamentos + Asunción (capital). key = slug del nombre. */
const DEP_NAMES = ['Asunción','Alto Paraguay','Alto Paraná','Amambay','Boquerón','Caaguazú',
  'Caazapá','Canindeyú','Central','Concepción','Cordillera','Guairá','Itapúa','Misiones',
  'Ñeembucú','Paraguarí','Presidente Hayes','San Pedro'];
const DEPS = DEP_NAMES.map(n => ({ key: slug(n), n }));

/* Bajo decreto de emergencia: van primero en los selects */
const DECREE = ['asuncion','central','cordillera','presidente-hayes','boqueron','alto-paraguay','amambay'];

const CITIES = {
  'asuncion': ['Bañado Sur','Bañado Norte','Bañado Tacumbú','Chacarita','Ricardo Brugada',
    'Tablada Nueva','Zeballos Cué','Puerto Pabla','San Cayetano','Santa Ana','Tacumbú',
    'Barrio Obrero','Sajonia','Centro','Loma Pytã','Santísima Trinidad','Tembetary','Ytay',
    'Roberto L. Petit','Republicano','San Pablo','Hipódromo','Mariscal Estigarribia',
    'Las Mercedes','Villa Aurelia','Mbocayaty','Jukyty','Pettirossi','Recoleta','Villa Morra',
    'Mburucuyá','San Vicente','Banco San Miguel'],
  'alto-paraguay': ['Fuerte Olimpo','Bahía Negra','Carmelo Peralta','Puerto Casado'],
  'alto-parana': ['Ciudad del Este','Hernandarias','Minga Guazú','Presidente Franco',
    'Juan León Mallorquín','Itakyry','Minga Porá','Naranjal','Santa Rita','Santa Rosa del Monday',
    'San Alberto','Los Cedrales','Domingo Martínez de Irala','Iruña','Ñacunday',
    "Juan E. O'Leary",'Tavapy','Mbaracayú','San Cristóbal','Doctor Raúl Peña',
    'Santa Fe del Paraná','Yguazú'],
  'amambay': ['Pedro Juan Caballero','Bella Vista Norte','Capitán Bado','Zanja Pytã','Karapaí'],
  'boqueron': ['Filadelfia','Loma Plata','Mariscal Estigarribia','Boquerón (Neuland)'],
  'caaguazu': ['Coronel Oviedo','Caaguazú','Repatriación','J. Eulogio Estigarribia','Yhú',
    'R.I. 3 Corrales','Carayaó','Doctor Cecilio Báez','Doctor Juan Manuel Frutos',
    'José Domingo Ocampos','La Pastora','Mariscal López','Nueva Londres','Nueva Toledo',
    'Raúl Arsenio Oviedo','San Joaquín','San José de los Arroyos','Santa Rosa del Mbutuy',
    'Simón Bolívar','Tres de Febrero','Tembiaporá','Vaquería'],
  'caazapa': ['Caazapá','Abaí','Buena Vista','Doctor Moisés S. Bertoni','Fulgencio Yegros',
    'General Higinio Morínigo','Maciel','San Juan Nepomuceno','Tavaí','Tres de Mayo','Yuty'],
  'canindeyu': ['Salto del Guairá','Curuguaty','Corpus Christi','Itanará','Katueté',
    'La Paloma','Nueva Esperanza','Yasy Cañy','Ybyrarobaná','Ypejhú','Villa Ygatimí',
    'Yby Pytã','Maracaná','Puerto Adela'],
  'central': ['Areguá','Capiatá','Fernando de la Mora','Guarambaré','Itá','Itauguá',
    'J. Augusto Saldívar','Lambaré','Limpio','Luque','Mariano Roque Alonso','Nueva Italia',
    'Ñemby','San Antonio','San Lorenzo','Villa Elisa','Villeta','Ypacaraí','Ypané'],
  'concepcion': ['Concepción','Belén','Horqueta','Loreto','San Carlos del Apa','San Lázaro',
    'Yby Yaú','Azotey','Sargento José Félix López','Paso Barreto','San Alfredo','Arroyito'],
  'cordillera': ['Caacupé','Altos','Arroyos y Esteros','Atyrá','Caraguatay','Emboscada',
    'Eusebio Ayala','Isla Pucú','Itacurubí de la Cordillera','Juan de Mena','Loma Grande',
    'Mbocayaty del Yhaguy','Nueva Colombia','Piribebuy','Primero de Marzo','San Bernardino',
    'San José Obrero','Santa Elena','Tobatí','Valenzuela'],
  'guaira': ['Villarrica','Borja','Colonia Independencia','Coronel Martínez',
    'Doctor Bottrell','Félix Pérez Cardozo','Garay','Itapé','Iturbe','José Fassardi',
    'Mbocayaty','Natalicio Talavera','Ñumí','Paso Yobái','San Salvador','Tebicuary','Yataity'],
  'itapua': ['Encarnación','Alto Verá','Bella Vista','Cambyretá','Capitán Meza',
    'Capitán Miranda','Carlos Antonio López','Carmen del Paraná','Coronel Bogado','Edelira',
    'Fram','General Artigas','General Delgado','Hohenau','Itapúa Poty','Jesús',
    'José Leandro Oviedo','La Paz','Mayor Otaño','María Auxiliadora','Natalio',
    'Nueva Alborada','Obligado','Pirapó','San Cosme y Damián','San Juan del Paraná',
    'San Pedro del Paraná','San Rafael del Paraná','Tomás Romero Pereira','Trinidad','Yatytay'],
  'misiones': ['San Juan Bautista','Ayolas','San Ignacio','San Miguel','San Patricio',
    'Santa María','Santa Rosa','Santiago','Villa Florida','Yabebyry'],
  'neembucu': ['Pilar','Alberdi','Cerrito','Desmochados','General José E. Díaz','Guazú Cuá',
    'Humaitá','Isla Umbú','Laureles','Mayor José J. Martínez','Paso de Patria',
    'San Juan Bautista del Ñeembucú','Tacuaras','Villa Franca','Villa Oliva','Villalbín'],
  'paraguari': ['Paraguarí','Acahay','Caapucú','Carapeguá','Escobar',
    'General Bernardino Caballero','La Colmena','María Antonia','Mbuyapey','Pirayú','Quiindy',
    'Quyquyhó','Roque González de Santa Cruz','Sapucai','Tebicuarymí','Yaguarón','Ybycuí','Ybytymí'],
  'presidente-hayes': ['Villa Hayes','Benjamín Aceval','Chaco\u02bci','Nanawa','José Falcón',
    'Puerto Pinasco','Teniente Esteban Martínez','Teniente Primero Irala Fernández',
    'General José María Bruguez'],
  'san-pedro': ['San Pedro del Ycuamandiyú','Antequera','Capiibary','Choré',
    'General Elizardo Aquino','General Isidoro Resquín','Guayaibí','Itacurubí del Rosario',
    'Liberación','Lima','Nueva Germania','San Estanislao','San Pablo','San Vicente Pancholo',
    'Santa Rosa del Aguaray','Tacuatí','Unión','Veinticinco de Diciembre','Villa del Rosario',
    'Yataity del Norte','Yrybucuá']
};
Object.keys(CITIES).forEach(k => CITIES[k].push('Otra localidad'));

/* Canales oficiales. El SMS de respuesta sale del organismo, no de la app. */
const SECTORS = {
  sen:   { n:'Secretaría de Emergencia Nacional', ab:'SEN',   tel:'0986111001' },
  ande:  { n:'ANDE',                              ab:'ANDE',  tel:'160' },
  essap: { n:'ESSAP',                             ab:'ESSAP', tel:'162' },
  salud: { n:'Ministerio de Salud',               ab:'SALUD', tel:'' },
  emerg: { n:'911 — Policía Nacional / Bomberos', ab:'911',   tel:'911' }
};

/* Situaciones. gn = apoyo en guaraní (revisar con hablante nativo antes de difundir). */
const SITS = [
  { k:'inundada',     t:'Mi casa se inundó',              gn:'Y oike che rógape',        p:2, s:'sen',   ic:'house-water' },
  { k:'perdida',      t:'Perdí mi casa',                  gn:'Che róga oñehundi',        p:2, s:'sen',   ic:'house-x' },
  { k:'techo',        t:'Se voló el techo',               gn:'Yvytu ogueraha ogaape',    p:3, s:'sen',   ic:'roof' },
  { k:'sinluz',       t:'Estamos sin luz',                gn:'Ndaipóri tesape',          p:3, s:'ande',  ic:'bulb-off' },
  { k:'sinagua',      t:'Estamos sin agua',               gn:'Ndaipóri y',               p:3, s:'essap', ic:'tap-off' },
  { k:'desaparecido', t:'Falta una persona',              gn:'Peteĩ tapicha ojekañy',    p:1, s:'emerg', ic:'person-q' },
  { k:'atrapado',     t:'Alguien atrapado o herido',      gn:'Oĩ ojejokóva térã hasýva', p:1, s:'emerg', ic:'person-alert' },
  { k:'arbol',        t:'Árbol caído o calle cerrada',    gn:'Yvyra hoʼa tapére',        p:4, s:'sen',   ic:'tree' },
  { k:'aislado',      t:'Estamos aislados por el agua',   gn:'Y orejoko',                p:2, s:'sen',   ic:'island' },
  { k:'otra',         t:'Otra cosa',                      gn:'Ambue mbaʼe',              p:4, s:'sen',   ic:'dots' }
];

const VULN = [['bebes','Bebés de 0 a 2'],['ninos','Niños'],['mayores','Adultos mayores'],
  ['embarazada','Embarazada'],['movilidad','Movilidad reducida'],['enferma','Persona enferma'],
  ['animales','Animales']];
const DONDE = [['casa','Seguimos en la casa'],['vecino','En casa de un vecino'],
  ['familiar','En casa de un familiar'],['albergue','En un albergue'],['calle','En la calle'],
  ['techo','Sobre el techo o atrapados']];
const AGUA = [['patio','Patio'],['tobillo','Tobillo'],['rodilla','Rodilla'],['cintura','Cintura'],
  ['pecho','Pecho o más']];
const DESDE = [['hoy','Hoy'],['1d','1 día'],['2-3d','2-3 días'],['4-7d','4-7 días'],
  ['mas-semana','Más de una semana']];
const EDAD = [['nino','Niño o niña'],['adolescente','Adolescente'],['adulto','Adulto'],
  ['mayor','Adulto mayor']];
const VISTO = [['hoy','Hoy'],['ayer','Ayer'],['2-3d','Hace 2 o 3 días'],['mas','Hace más tiempo']];
const NEEDS = [['agua','Agua potable'],['comida','Comida'],['chapa','Chapa o carpa'],
  ['colchon','Colchón o frazada'],['remedio','Remedio'],['panal','Pañal o leche'],
  ['dormir','Lugar donde dormir'],['bote','Bote para salir'],['luz','Que vuelva la luz'],
  ['ropa','Ropa'],['limpieza','Limpieza e higiene'],['animales','Ayuda para animales']];
const RECURSOS = [['bote','Bote'],['4x4','Vehículo alto o 4x4'],['camion','Camión o flete'],
  ['generador','Generador'],['alojar','Puedo alojar'],['agua','Agua o bidones'],
  ['comida','Comida'],['chapa','Chapa o materiales'],['salud','Soy personal de salud'],
  ['motosierra','Motosierra'],['drone','Drone'],['manos','Manos y tiempo']];

const HAZARDS = {
  inundacion:{ t:'Inundación',       ic:'water' },
  lluvia:    { t:'Lluvia intensa',   ic:'rain' },
  viento:    { t:'Viento fuerte',    ic:'wind' },
  tormenta:  { t:'Tormenta',         ic:'bolt' },
  corte:     { t:'Corte de energía', ic:'plug-off' }
};
const LEVELS = {
  rojo:    { z:4, c:'#ff3b30', t:'Rojo' },
  naranja: { z:3, c:'#ff9500', t:'Naranja' },
  amarillo:{ z:2, c:'#f5c400', t:'Amarillo' },
  verde:   { z:1, c:'#34c759', t:'Verde' }
};

const GUIDE = [
  { k:'antes', t:'Antes de la inundación', ic:'shield', items:[
    'Cortá la luz en el tablero antes de que llegue el agua. Con el agua adentro ya no lo toques.',
    'Subí documentos, remedios y cargadores a lo más alto de la casa, en bolsas cerradas.',
    'Acordá con tu familia un punto de encuentro y un número al que todos avisen.',
    'Cargá el celular y una batería externa. Bajá el brillo para que dure.',
    'Si te dicen que salgas, salí. Las cosas se recuperan, las personas no.'] },
  { k:'durante', t:'Durante la inundación', ic:'water', items:[
    'No camines en agua que corre: 15 cm de correntada ya te pueden voltear.',
    'No manejes por calles inundadas. 30 cm de agua arrastran un auto.',
    'Alejate de cables caídos y de columnas. El agua conduce la electricidad.',
    'Si quedás atrapado, subí al punto más alto y hacé señas con tela clara o linterna.',
    'Usá el teléfono sólo para lo urgente. Dejá la línea libre para el 911.'] },
  { k:'viento', t:'Con viento fuerte', ic:'wind', items:[
    'Quedate adentro, lejos de ventanas y vidrios.',
    'No te refugies debajo de árboles, carteles ni tinglados.',
    'Atá o guardá lo que pueda volar del patio: chapas, sillas, tachos.',
    'Si se vuela el techo, refugiate en el baño o en la pieza más chica y cerrada.'] },
  { k:'despues', t:'Después', ic:'check-circle', items:[
    'No tomes agua de la canilla hasta que ESSAP avise que es segura. Hervila un minuto.',
    'Sacudí zapatos, ropa y frazadas antes de usarlos: el agua desplaza alacranes y víboras.',
    'Antes de reconectar la luz, que un electricista revise. No enciendas nada mojado.',
    'Tirá la comida que tocó el agua de la inundación, aunque parezca sana.',
    'Sacá fotos de los daños antes de limpiar. Te las pueden pedir para la asistencia.'] }
];

const KIT = ['Agua potable, 4 litros por persona por día','Comida que no necesite cocinar',
  'Linterna y pilas de repuesto','Radio a pilas','Batería externa cargada',
  'Botiquín y remedios de uso diario','Copia de cédulas en bolsa cerrada',
  'Pañales, leche y lo que necesite el bebé','Silbato para pedir ayuda',
  'Ropa de abrigo y calzado cerrado','Bolsas de basura y cinta','Dinero en efectivo',
  'Repelente y protector solar','Comida y correa para tus animales'];


/* Teléfonos públicos (verificados en dic. 2026). logo: sos/icons/org/*.png (origen de cada
   uno en sos/icons/org/FUENTES.md); sin logo se muestra la sigla. SEN, SEME (Ministerio de Salud), SOS Mujer
   (Ministerio de la Mujer) y Fono Ayuda (MINNA) usan el emblema del Gobierno, común a todos los ministerios. */
const CONTACTS = [
  { g:'emerg', ab:'911',   n:'Sistema 911 · Policía Nacional',      d:'Emergencias de vida y seguridad',    tel:'911',        c:'#ff3b30', logo:'icons/org/policia.png' },
  { g:'emerg', ab:'132',   n:'Bomberos Voluntarios',                d:'Rescate, incendios, árboles caídos', tel:'132',        c:'#ff6a00', logo:'icons/org/bomberos.png' },
  { g:'salud', ab:'141',   n:'SEME · Ambulancias',                  d:'Emergencias médicas',                tel:'141',        c:'#34c759', logo:'icons/org/gobierno.png' },
  { g:'emerg', ab:'SEN',   n:'SEN · Emergencia Nacional',   d:'Inundaciones, albergues, asistencia',tel:'0986111001', show:'0986 111 001', c:'#0071e3', logo:'icons/org/gobierno.png' },
  { g:'energia', ab:'ANDE',  n:'ANDE',                                d:'Cortes de luz y cables caídos',      tel:'160',        c:'#d9a400', logo:'icons/org/ande.png' },
  { g:'agua', ab:'ESSAP', n:'ESSAP',                               d:'Agua potable y desagüe',             tel:'162',        c:'#32ade6', logo:'icons/org/essap.png' },
  { g:'proteccion', ab:'137',   n:'SOS Mujer',                           d:'Violencia contra la mujer',          tel:'137',        c:'#af52de', logo:'icons/org/gobierno.png' },
  { g:'proteccion', ab:'147',   n:'Fono Ayuda',                          d:'Niños y adolescentes en riesgo',     tel:'147',        c:'#5856d6', logo:'icons/org/gobierno.png' }
];

/* Grupos de servicios públicos (pestaña 911). */
const CGROUPS = [['emerg','Emergencias'],['salud','Salud'],['energia','Energía'],['agua','Agua'],['proteccion','Protección']];

const DISCLAIMER = 'Rescate Paraguay no es un servicio del gobierno. Somos una institución de ayuda en emergencias, interconectada con los servicios públicos.';

/* Nacionalidad, código de WhatsApp y documento por país. */
const FOREIGN_DOCS = [['ci_py','Cédula paraguaya (residente)'],['pas','Pasaporte'],['otro','Otro documento']];
const COUNTRIES = [
  { k:'PY', n:'Paraguay',  cc:'595', docs:[['ci','Cédula de identidad']] },
  { k:'BR', n:'Brasil',    cc:'55',  docs:[['cpf','CPF'],['rg','RG']] },
  { k:'AR', n:'Argentina', cc:'54',  docs:[['dni','DNI']] },
  { k:'BO', n:'Bolivia',   cc:'591', docs:[['ci_bo','Cédula de identidad (Bolivia)']] },
  { k:'UY', n:'Uruguay',   cc:'598', docs:[['ci_uy','Cédula de identidad (Uruguay)']] },
  { k:'CL', n:'Chile',     cc:'56',  docs:[['rut','RUN / RUT']] },
  { k:'PE', n:'Perú',      cc:'51',  docs:[['dni_pe','DNI (Perú)']] },
  { k:'CO', n:'Colombia',  cc:'57',  docs:[['cc_co','Cédula de ciudadanía']] },
  { k:'VE', n:'Venezuela', cc:'58',  docs:[['ci_ve','Cédula de identidad (Venezuela)']] },
  { k:'US', n:'Estados Unidos', cc:'1', docs:[] },
  { k:'ES', n:'España',    cc:'34',  docs:[['dni_es','DNI / NIE']] },
  { k:'OT', n:'Otro país', cc:'',    docs:[] }
];
const DOC_NAMES = Object.fromEntries(COUNTRIES.flatMap(c=>c.docs).concat(FOREIGN_DOCS));

const TERMS_DATE = '23 de diciembre de 2026, versión 2';
const TERMS = [
  ['Qué es Rescate Paraguay', 'Rescate Paraguay no es un servicio del gobierno. Es una institución de ayuda en emergencias, interconectada con los servicios públicos: recibe pedidos de ayuda, los ordena por prioridad y los entrega a los organismos públicos responsables. No responde pedidos, no envía rescates y no reemplaza al 911. Si hay peligro de vida, llamá al 911.'],
  ['Qué datos pedimos', 'Nombre, nacionalidad, documento de identidad (cédula, CPF, DNI, pasaporte u otro), número de WhatsApp, ubicación del teléfono (obligatoria para pedir ayuda), dirección, la situación que estás viviendo y lo que necesitás. Nunca pedimos datos bancarios, contraseñas ni pagos.'],
  ['Dirección IP', 'Cuando enviás un pedido de ayuda o te registrás como voluntario guardamos la dirección IP de tu conexión, tu proveedor de internet y la zona aproximada que les corresponde. Sirve para detectar pedidos falsos y como pista si no compartís tu ubicación. Para obtener esa zona, tu teléfono consulta un servicio externo (GeoJS), que recibe únicamente la dirección IP. La ve sólo el equipo que atiende los pedidos.'],
  ['Para qué se usan', 'Para que los organismos públicos del Estado paraguayo (Secretaría de Emergencia Nacional, Sistema 911, Bomberos, ANDE, ESSAP y Ministerio de Salud) puedan asistirte, y para el registro de personas que se explica abajo. No se usan para ningún otro fin: no se venden, no se comparten con empresas, partidos políticos ni terceros, y no se usan para publicidad.'],
  ['Registro de personas', 'Rescate Paraguay guarda un registro con el nombre, el número y la dirección o el lugar de cada persona que entra con su cuenta, pide ayuda o se registra como voluntaria, y si pidió ayuda u ofreció ayudar. Lo administra el equipo de Rescate Paraguay (OPRO) y sirve para saber quién usó el servicio y poder contactarte por la emergencia. No incluye tu documento ni tu ubicación exacta. No se vende, no se comparte con empresas y no se usa para publicidad. Se borra cuando eliminás tu cuenta.'],
  ['Ubicación obligatoria', 'Para enviar un pedido de ayuda es obligatorio compartir la ubicación de tu teléfono (GPS), porque sin ella no pueden encontrarte. Se toma una sola vez, cuando tocás "Compartir mi ubicación", y no te seguimos después. Si no das el permiso, el pedido no se puede enviar por la app: llamá al 911. Te mostramos el punto en un mapa para que lo confirmes. Si el teléfono no logra ubicarse, podés elegir el lugar de la lista. Si tocás "Ver la calle", las imágenes del mapa vienen de OpenStreetMap, que recibe tu IP y la zona que estás mirando.'],
  ['Quién ve tu ubicación', 'Tu ubicación exacta sólo la reciben los organismos públicos que atienden tu pedido. Nunca se muestra en el mapa público ni en la búsqueda de personas. El mapa sólo muestra avisos agrupados por departamento.'],
  ['Búsqueda de personas', 'Quien te busque por tu nombre o tu número puede ver únicamente si pediste ayuda, si ya te ayudaron, cuándo y en qué departamento. Nunca ve tu dirección, tu ubicación ni tu documento.'],
  ['Voluntarios', 'Sólo si lo aceptás, voluntarios registrados con documento y WhatsApp pueden ver tu pedido (nombre de pila, ciudad o barrio, cantidad de personas y lo que necesitás) y contactarte para ayudarte. Nunca ven tu ubicación exacta ni tu documento. Si hay peligro de vida, tu pedido no se muestra a voluntarios. La app no avisa al 911 por vos: llamá al 911.'],
  ['Tu responsabilidad', 'Al enviar declarás que la información es verdadera. Un pedido falso quita recursos a personas en peligro real y puede tener consecuencias legales.'],
  ['Cuánto tiempo se guardan', 'Los datos se guardan mientras dure la emergencia y el período de asistencia posterior, y luego se eliminan, salvo que la ley obligue a conservarlos.'],
  ['Eliminar tu cuenta', 'Podés eliminar tu cuenta cuando quieras desde Mi perfil. Se borran tu nombre, número, documento, dirección, ubicación, IP y foto, tu registro de voluntario y tu lugar en el registro de personas. Si tenías un pedido abierto, se cierra. De tus pedidos queda un registro sin datos tuyos (fecha, departamento y qué se necesitaba). Si como voluntario viste el teléfono de alguien, queda anotado que esa consulta existió, sin tu nombre.'],
  ['Tus derechos', 'Podés pedir ver, corregir o borrar tus datos al organismo que atendió tu pedido, conforme a la legislación paraguaya de protección de datos personales.'],
  ['En tu teléfono', 'Si no hay señal, tu pedido queda guardado en este teléfono hasta que se pueda enviar. Tu nombre y número quedan guardados para no tener que escribirlos de nuevo.']
];

self.SOS = { CONTACTS, CGROUPS, DISCLAIMER, COUNTRIES, FOREIGN_DOCS, DOC_NAMES, TERMS, TERMS_DATE, KIT_IMG:null, slug, DEPS, DECREE, CITIES, SECTORS, SITS, VULN, DONDE, AGUA, DESDE, EDAD,
  VISTO, NEEDS, RECURSOS, HAZARDS, LEVELS, GUIDE, KIT };
})();
