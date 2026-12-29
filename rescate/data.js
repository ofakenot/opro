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
  ['animales','Animales'],['no_aplica','Ninguna de estas']];
const DONDE = [['casa','Seguimos en la casa'],['vecino','En casa de un vecino'],
  ['familiar','En casa de un familiar'],['albergue','En un albergue'],['calle','En la calle'],
  ['techo','Sobre el techo o atrapados']];
const AGUA = [['patio','Patio'],['tobillo','Tobillo'],['rodilla','Rodilla'],['cintura','Cintura'],
  ['pecho','Pecho o más'],['no_aplica','No aplica, no hay agua']];
const DESDE = [['hoy','Hoy'],['1d','1 día'],['2-3d','2-3 días'],['4-7d','4-7 días'],
  ['mas-semana','Más de una semana']];
const EDAD = [['nino','Niño o niña'],['adolescente','Adolescente'],['adulto','Adulto'],
  ['mayor','Adulto mayor']];
const VISTO = [['hoy','Hoy'],['ayer','Ayer'],['2-3d','Hace 2 o 3 días'],['mas','Hace más tiempo']];
const NEEDS = [['agua','Agua potable'],['comida','Comida'],['chapa','Chapa o carpa'],
  ['colchon','Colchón o frazada'],['remedio','Remedio'],['panal','Pañal o leche'],
  ['dormir','Lugar donde dormir'],['bote','Bote para salir'],['luz','Que vuelva la luz'],
  ['ropa','Ropa'],['limpieza','Limpieza e higiene'],['animales','Ayuda para animales'],['otro','Otra cosa, ya la conté']];
const RECURSOS = [['bote','Bote'],['4x4','Vehículo alto o 4x4'],['camion','Camión o flete'],
  ['generador','Generador'],['alojar','Puedo alojar'],['agua','Agua o bidones'],
  ['comida','Comida'],['chapa','Chapa o materiales'],['salud','Soy personal de salud'],
  ['motosierra','Motosierra'],['drone','Drone'],['manos','Manos y tiempo']];

/* quien quiere ayudar */
const AYUDAS = [['presencial','Ayuda presencial'],['transporte','Transporte'],['alimentos','Alimentos'],['abrigo','Abrigo'],['salud','Salud'],
  ['rescate','Rescate'],['logistica','Logística'],['insumos','Bienes o insumos'],['otro','Otro']];
const DISPO = [['siempre','Todos los días'],['finde','Fines de semana'],['noche','De noche'],['emergencia','Sólo cuando haya una emergencia']];
const ORGS = [['empresa','Empresa'],['ong','ONG o fundación'],['iglesia','Iglesia o pastoral'],['cooperativa','Cooperativa'],['comision','Comisión vecinal'],['publica','Institución pública'],['otra','Otra']];
const ENTREGA = [['llevo','Lo llevo yo'],['retiran','Lo tienen que retirar'],['coordinar','A coordinar']];
const MONEDAS = [['PYG','Guaraníes'],['USD','Dólares']];
const MONTOS = {PYG:[['r1','Hasta 500.000 Gs.'],['r2','De 500.000 a 2.000.000 Gs.'],['r3','De 2.000.000 a 10.000.000 Gs.'],['r4','Más de 10.000.000 Gs.'],['a_definir','Todavía no sé']],
  USD:[['r1','Hasta 100 dólares'],['r2','De 100 a 500 dólares'],['r3','De 500 a 2.000 dólares'],['r4','Más de 2.000 dólares'],['a_definir','Todavía no sé']]};
const FRECUENCIA = [['unica','Una sola vez'],['mensual','Todos los meses'],['emergencia','Cuando haya una emergencia']];
const METODO = [['transferencia','Transferencia'],['deposito','Depósito'],['efectivo','Efectivo'],['otro','Otro']];

/* aliados: quien ya ayudó de verdad y quiso aparecer (fase 4) */
/* Red de ayuda: tipos de lugar y temas de las organizaciones */
const PUNTOS = [['hospital','Hospital o centro de salud'],['comisaria','Comisaría'],['bomberos','Bomberos'],['municipalidad','Municipalidad'],['oficina','Oficina de atención'],['albergue','Albergue temporal'],['acopio','Punto de donaciones']];
const TEMAS = [['desastres','Desastres'],['salud','Salud'],['alimentos','Alimentos'],['abrigo','Abrigo'],['mujer','Mujer'],['ninez','Niñez'],['mayores','Adultos mayores'],['discapacidad','Discapacidad'],['mental','Salud mental'],['animales','Animales']];
const ALIADOS = [['farmacia','Farmacia'],['alimentos','Alimentos'],['transporte','Transporte'],['abrigo','Abrigo'],['salud','Salud'],['financiero','Apoyo con dinero'],['otro','Otro']];
const RUBROS = [['alimentos','Alimentos'],['agua','Agua'],['abrigo','Abrigo'],['salud','Salud'],['transporte','Transporte'],['materiales','Materiales'],['otro','Otro']];
const DENUNCIAS = {ayudante:[['dinero','Me pidió dinero'],['trato','Me trató mal o me hizo sentir inseguro'],['no_vino','Dijo que venía y no vino'],['datos','Usó mis datos para otra cosa'],['otro','Otro motivo']],
  pedido:[['falso','El pedido parece falso'],['datos','El número no es de esa persona'],['trato','Me trataron mal o hubo peligro'],['otro','Otro motivo']]};
const BUSQUEDA = {pending:'Recibido por el equipo',searching:'El equipo está buscando',found_ok:'El equipo tiene una respuesta',not_found:'Todavía no la encontramos',closed:'Cerrado'};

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
    'No tomes agua de la canilla hasta que ESSAP avise que es segura. Hervila 5 minutos.',
    'Sacudí zapatos, ropa y frazadas antes de usarlos: el agua desplaza alacranes y víboras.',
    'Antes de reconectar la luz, que un electricista revise. No enciendas nada mojado.',
    'Tirá la comida que tocó el agua de la inundación, aunque parezca sana.',
    'Sacá fotos de los daños antes de limpiar. Te las pueden pedir para la asistencia.'] }
];

/* "Qué hago ahora?": pasos tomados de fuentes oficiales o de la Cruz Roja (consultadas el 24 de dic. de 2026).
   No agregar un consejo sin su fuente: la gente los sigue en peligro. */
const AHORA_F = {
  ready:['Ready.gov (EE. UU.)','https://www.ready.gov/floods'],
  ifrc:['Federación Internacional de la Cruz Roja','https://www.ifrc.org/sites/default/files/2026-06/PAPE_2.0_ES_INUNDACIONES_Key_messages.pdf'],
  nws:['Servicio Meteorológico de EE. UU.','https://www.weather.gov/safety/flood-during'],
  cdc:['CDC, volver a la casa inundada','https://www.cdc.gov/floods/es/safety/directrices-de-seguridad-como-volver-a-entrar-a-su-casa-inundada.html'],
  cdce:['CDC, peligros eléctricos','https://cdc.gov/natural-disasters/response/what-to-do-protect-yourself-from-electrical-hazards.html'],
  mspv:['Ministerio de Salud de Paraguay, en Última Hora','https://www.ultimahora.com/salud-explica-que-hacer-ante-mordedura-de-serpiente'],
  mspa:['Ministerio de Salud de Paraguay, en La Nación','https://www.lanacion.com.py/pais/2026/12/21/agua-segura-y-alimentos-bien-conservados-claves-para-prevenir-enfermedades-durante-las-inundaciones/']
};
const AHORA = [
  { k:'casa', t:'Está entrando agua a mi casa', f:['ready','ifrc','nws','cdc'], pasos:[
    {h:'Llevá a todos a la parte más alta',p:'Primero los niños, las personas mayores y quien no puede moverse solo. Dejá las cosas.'},
    {h:'Cortá la luz sólo si llegás en seco',p:'Si para llegar al tablero tenés que pisar agua, no lo toques. Avisá a la ANDE.',tel:'160'},
    {h:'No toques nada eléctrico mojado',p:'No entres a una pieza donde el agua tapa los enchufes. Si oís zumbidos o ves chispas, salí de ahí.'},
    {h:'Salí si el camino está libre',p:'Si te dicen que evacúes, salí ya. No cruces agua que corre: 15 cm te pueden voltear.'},
    {h:'Si ya no podés salir, subí',p:'Andá al piso más alto. No te metas en un entretecho cerrado: el agua te puede encerrar. Subí al techo sólo si hace falta y desde ahí hacé señas.'}] },
  { k:'rodeado', t:'Estoy rodeado de agua y no puedo salir', f:['ready','ifrc','nws'], pasos:[
    {h:'Llamá al 911 ahora',p:'Decí dónde estás, cuántos son y si hay niños, heridos o personas que no pueden caminar.'},
    {h:'Subí al lugar más alto',p:'El piso de arriba o un terreno alto. No te metas en un entretecho cerrado. Al techo, sólo si hace falta.'},
    {h:'No cruces caminando ni nadando',p:'Con 15 cm de agua que corre ya te podés caer, y no se ven los pozos ni los cables.'},
    {h:'Hacé señas para que te vean',p:'Usá una linterna, una tela clara o un silbato. Quedate donde te puedan encontrar.'}] },
  { k:'auto', t:'Estoy en el auto y hay agua', pregunta:'Cómo está el auto?', f:['ready','ifrc','nws'], ramas:[
    {t:'Todavía no entré al agua',pasos:[
      {h:'Da la vuelta',p:'No manejes por un camino inundado ni pases una barrera. 30 cm de agua pueden hacer flotar un auto.'},
      {h:'Buscá otro camino, por lo alto',p:'Evitá los pasos bajos y los puentes tapados por el agua: no se ve qué tan hondo es.'}]},
    {t:'Se paró y el agua está quieta',pasos:[
      {h:'No intentes arrancarlo de nuevo',p:'Dejá el auto. Mirá antes de bajar: si hay un cable caído cerca, no bajes y llamá al 911.'},
      {h:'Bajá y andá a un lugar alto',p:'Salgan todos juntos y no vuelvan a buscar cosas.'}]},
    {t:'El agua corre fuerte alrededor',pasos:[
      {h:'Quedate adentro y llamá al 911',p:'Si el auto está atrapado en agua que corre rápido, no bajes: la corriente te puede llevar.'},
      {h:'Si el agua sube adentro, subí al techo',p:'Salgan por la ventana y quédense arriba del auto. Hacé señas para que te vean.'}]},
    {t:'Se está hundiendo',pasos:[
      {h:'Abrí las ventanas ya',p:'Desabrochen los cinturones y salgan todos por la ventana.'},
      {h:'Afuera, buscá un lugar alto',p:'Alejate del auto y llamá al 911 apenas puedas.'}]}] },
  { k:'cable', t:'Hay un cable caído o alguien recibió una descarga', f:['cdce','ready'], pasos:[
    {h:'Alejate y no toques nada',p:'No toques el cable ni entres al agua que está cerca. Que no se acerque nadie.'},
    {h:'Avisá a la ANDE',p:'Decí la calle y una referencia. Si hay una persona herida, llamá primero al 911.',tel:'160'},
    {h:'Si alguien recibió una descarga, no lo toques',p:'Puede seguir en contacto con la corriente. Llamá al 911 y cortá la luz sólo si podés hacerlo en seco.'},
    {h:'Si estás en un auto que toca un cable',p:'No bajes. Si arranca, alejate del cable manejando. Si se para, quedate adentro, que nadie se acerque y llamá al 911.'}] },
  { k:'vibora', t:'A alguien le mordió una víbora', f:['mspv'], pasos:[
    {h:'Aléjense de la víbora',p:'No intentes agarrarla ni matarla, aunque parezca muerta.'},
    {h:'Que la persona se quede quieta',p:'Que mueva lo menos posible el brazo o la pierna. Sacale anillos, pulseras y calzado ajustado.'},
    {h:'No hagas torniquete ni cortes',p:'Tampoco chupes la herida ni pongas remedios caseros.'},
    {h:'Andá ya al centro de salud más cercano',p:'Aunque no tenga síntomas. Si el agua no te deja llegar, pedí una ambulancia o llamá al 911.',tel:'141'}] },
  { k:'agua', t:'No tengo agua segura para tomar', f:['mspa'], pasos:[
    {h:'No tomes agua de la inundación',p:'Si hay agua embotellada, usá esa para tomar y cocinar.'},
    {h:'Si podés, herví el agua 5 minutos',p:'También la de la canilla, si sale turbia. Guardala en un recipiente limpio y tapado.'},
    {h:'Si no podés hervir, usá lavandina',p:'Mirá la concentración en la etiqueta. De 2 a 2,5 %: 4 gotas por litro. De 4 %: 2 gotas por litro. Mezclá y esperá 30 minutos.'},
    {h:'Bebés',p:'Seguí con el pecho. Si toma fórmula, preparala con agua segura y hacé una porción nueva cada vez.'}] },
  { k:'volver', t:'El agua bajó y quiero volver a casa', f:['cdc','ifrc','ready','mspa'], pasos:[
    {h:'Esperá a que digan que es seguro',p:'Volvé sólo cuando las autoridades lo permitan, y de día.'},
    {h:'Si hay olor a gas, salí enseguida',p:'No enciendas luces ni nada que haga chispa. Avisá a los bomberos desde afuera.',tel:'132'},
    {h:'No conectes la luz todavía',p:'Que un electricista revise primero. No toques el tablero si estás pisando agua.'},
    {h:'Cuidado con las víboras',p:'Usá botas y guantes. Mové los escombros con un palo antes de tocarlos con la mano.'},
    {h:'Tirá la comida que tocó el agua',p:'Y no tomes agua de la canilla hasta que avisen que es segura: hervila 5 minutos.'},
    {h:'Ventilá, lavá y secá',p:'Abrí puertas y ventanas. No uses un generador adentro de la casa: el humo puede matar.'}] }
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
  { g:'salud', ab:'155',   n:'Línea 155 Te Escucha',                d:'Apoyo emocional, gratis y confidencial', tel:'155',    c:'#34c759', logo:'icons/org/gobierno.png' },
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

const TERMS_DATE = '29 de diciembre de 2026';
const TERMS = [
  ['Qué es Rescate Paraguay', 'Rescate Paraguay no es un servicio del gobierno. Es una institución de ayuda en emergencias, interconectada con los servicios públicos: recibe pedidos de ayuda, los ordena por prioridad y los entrega a los organismos públicos responsables. No responde pedidos, no envía rescates y no reemplaza al 911. Si hay peligro de vida, llamá al 911.'],
  ['Qué datos pedimos', 'Nombre, nacionalidad, documento de identidad (cédula, CPF, DNI, pasaporte u otro), número de WhatsApp, ubicación exacta del teléfono o, si el GPS no funciona, dirección completa con referencia, la situación que estás viviendo y lo que necesitás. Nunca pedimos datos bancarios, contraseñas ni pagos.'],
  ['Dirección IP', 'Cuando enviás un pedido de ayuda o te registrás como voluntario guardamos la dirección IP de tu conexión, tu proveedor de internet y la zona aproximada que les corresponde. Sirve para detectar pedidos falsos y como pista si no compartís tu ubicación. Para obtener esa zona, tu teléfono consulta un servicio externo (GeoJS), que recibe únicamente la dirección IP. La ve sólo el equipo que atiende los pedidos.'],
  ['Para qué se usan', 'Para que los organismos públicos del Estado paraguayo (Secretaría de Emergencia Nacional, Sistema 911, Bomberos, ANDE, ESSAP y Ministerio de Salud) puedan asistirte, y para el registro de personas que se explica abajo. No se usan para ningún otro fin: no se venden, no se comparten con empresas, partidos políticos ni terceros, y no se usan para publicidad.'],
  ['Registro de personas', 'Rescate Paraguay guarda un registro con el nombre, el número y la dirección o el lugar de cada persona que pide ayuda o se registra como voluntaria. Lo administra el equipo de Rescate Paraguay (OPRO) y sirve para saber quién usó el servicio y poder contactarte por la emergencia. No se vende, no se comparte con empresas y no se usa para publicidad. Se borra cuando eliminás tu cuenta.'],
  ['Ubicación', 'Para enviar un pedido de ayuda hay que decir dónde estás, porque sin eso no pueden encontrarte. Usamos la ubicación de tu teléfono (GPS) sólo cuando tocás "Compartir mi ubicación" y al enviar, y no te seguimos después. Al entrar a la app te pedimos el permiso y guardamos sólo el departamento donde estás, no el punto, para mandarte los avisos de esa zona. Te mostramos el punto en un mapa para que lo confirmes. Si no das el permiso o el GPS no te ubica bien, podés enviar igual con la dirección completa y una referencia detallada, y el equipo la confirma con vos. Si tocás "Ver la calle", las imágenes del mapa vienen de OpenStreetMap, que recibe tu IP y la zona que estás mirando.'],
  ['Quién ve tu ubicación', 'Tu ubicación exacta la ven el equipo y los organismos públicos que atienden tu pedido. Si aceptás que te contacten, también la persona aprobada que el equipo te asigne. Nunca se muestra en el mapa público. Cada vez que alguien abre tu contacto queda registrado quién fue y cuándo. El mapa sólo muestra avisos agrupados por departamento.'],
  ['Búsqueda de personas', 'Si alguien te busca, le escribe al equipo. El equipo te pregunta primero a vos y sólo responde si aceptás. Nunca damos tu teléfono, dirección ni ubicación. Si buscás a alguien, guardamos tu nombre, tu WhatsApp y lo que cuentes de esa persona.'],
  ['Voluntarios', 'Sólo si lo aceptás, las personas que el equipo aprobó para ayudar ven qué necesitás y en qué ciudad. Tu contacto (nombre, WhatsApp, dirección y ubicación) lo ve únicamente quien el equipo te asigne, y queda registrado cada vez que lo abre. Para aprobar a alguien pedimos cuenta de Google y documento. Nunca ven tu documento. Si hay peligro de vida, tu pedido no se muestra a voluntarios. La app no avisa al 911 por vos: llamá al 911.'],
  ['Notificaciones', 'Si activás los avisos guardamos la dirección que tu navegador usa para recibirlos y tu departamento, para mandarte sólo lo de tu zona. Los avisos de lluvia salen de la Dirección de Meteorología. Los de falta de luz, falta de agua e inundación pueden salir de lo que cuentan otras personas en la app: no son avisos oficiales. Los entrega el servicio de tu navegador (Google, Apple, Mozilla o Microsoft). El texto no incluye nombres ni teléfonos. Podés dejar de recibirlos cuando quieras. Un aviso puede demorar o no llegar: no dependas de él en una emergencia.'],
  ['Tu responsabilidad', 'Al enviar declarás que la información es verdadera. Un pedido falso quita recursos a personas en peligro real y puede tener consecuencias legales.'],
  ['Cuánto tiempo se guardan', 'Cuando un pedido se cierra, guardamos tu contacto {dias} días más. Después el equipo borra tu nombre, teléfono, documento, dirección, ubicación e IP, y queda sólo una estadística sin datos tuyos, salvo que la ley obligue a conservarlos.'],
  ['Si querés ayudar', 'Guardamos tu cuenta de Google, nombre, documento, RUC si tenés, WhatsApp, ciudad y lo que ofrecés, para que el equipo revise tu registro. Tu documento y tu RUC los ve sólo el administrador. Si ofrecés dinero, sólo anotamos tu intención: la app no recibe pagos ni pide datos bancarios. Usá los contactos que veas únicamente para ayudar.'],
  ['Aliados', 'Si ayudás y querés aparecer en la página Aliados, publicamos el nombre que elijas, el rubro, la ciudad y qué tipo de ayuda diste, durante un tiempo limitado. Nunca publicamos tu documento, tu RUC, tu teléfono ni el monto. Sólo aparece después de que el equipo confirma que la ayuda se entregó. Los aliados no reciben datos de quienes piden ayuda, no eligen a quién se atiende y no pueden usar el nombre, la foto ni la historia de nadie sin su permiso.'],
  ['Eliminar tu cuenta', 'Podés eliminar tu cuenta cuando quieras desde Mi perfil. Se borran tu nombre, número, documento, dirección, ubicación, IP y foto, tu registro de voluntario y tu lugar en el registro de personas. Si hiciste pedidos, el equipo recibe tu solicitud y hace el borrado; hasta entonces un pedido abierto sigue activo. De tus pedidos queda un registro sin datos tuyos (fecha, departamento y qué se necesitaba). Si como voluntario viste el teléfono de alguien, queda anotado que esa consulta existió, sin tu nombre.'],
  ['Tus derechos', 'Podés pedir ver, corregir o borrar tus datos al organismo que atendió tu pedido, conforme a la legislación paraguaya de protección de datos personales.'],
  ['En tu teléfono', 'En este teléfono queda guardado el código de acceso de tu último pedido, para que puedas verlo. Si no hay señal, tu pedido queda guardado en este teléfono hasta que se pueda enviar. Tu nombre y número quedan guardados para no tener que escribirlos de nuevo.']
];

self.SOS = { CONTACTS, CGROUPS, DISCLAIMER, COUNTRIES, FOREIGN_DOCS, DOC_NAMES, TERMS, TERMS_DATE, KIT_IMG:null, slug, DEPS, DECREE, CITIES, SECTORS, SITS, VULN, DONDE, AGUA, DESDE, EDAD,
  VISTO, NEEDS, RECURSOS, AYUDAS, DISPO, ORGS, ENTREGA, MONEDAS, MONTOS, FRECUENCIA, METODO, RUBROS, ALIADOS, PUNTOS, TEMAS, DENUNCIAS, BUSQUEDA, HAZARDS, LEVELS, GUIDE, KIT, AHORA, AHORA_F };
})();
