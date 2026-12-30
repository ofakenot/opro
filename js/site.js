/* Código da página inicial. Fica fora do index.html para a página poder proibir scripts embutidos.
   Ao mudar este arquivo, troque também o ?v= dele no index.html. */
(function(){
var root=document.documentElement,site=document.getElementById('site');
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* idiomas: português, inglês e espanhol */
var I18N={"en": {"meta.title": "OPRO | Intelligence infrastructure", "meta.desc": "OPRO builds the operating layer for a more intelligent, secure and efficient world.", "nav.data": "Capabilities", "nav.intel": "Domains", "nav.ops": "Principles", "nav.impact": "Security", "nav.contact": "Contact", "hero.eyebrow": "Intelligence infrastructure for a more capable world.", "hero.title": "From data<br>to real outcomes.", "hero.sub": "OPRO builds the operating layer for a more intelligent, secure and efficient world.", "aria.menuOpen": "Open menu", "aria.menuClose": "Close menu", "aria.pause": "Pause background video", "aria.play": "Play background video", "aria.lang": "Language", "aria.home": "OPRO home", "core.eyebrow": "Database + AI", "core.title": "A living database.<br>An intelligence that acts.", "core.sub": "Every OPRO operation runs on a single database connected to artificial intelligence models. Each signal that arrives, from a radar, a satellite or a sensor, is stored, matched against history and turned into a decision in seconds.", "core.s1": "Radars", "core.s2": "Satellites", "core.s3": "Sensors", "core.s4": "Cameras", "core.s5": "Drones", "core.s6": "Public data", "world.eyebrow": "Global reach", "world.title": "Our technology is available worldwide.", "world.sub": "Wherever there is data, OPRO operates. The same platform, the same intelligence and the same security in any country, in any time zone, at any hour.", "world.alt": "Planet Earth seen from space", "join.eyebrow": "Contact", "join.title": "Request a briefing.", "join.sub": "We present OPRO in a closed meeting. Leave your details and our team will get back to you to schedule it.", "join.name": "Name", "join.email": "Work email", "join.phone": "Phone", "join.country": "Country", "join.phName": "Your name", "join.phEmail": "name@agency.gov", "join.phPhone": "+1 555 123 4567", "join.help": "We use your email only to reply to this request.", "join.cancel": "Cancel", "join.submit": "Request a briefing", "join.sending": "Sending…", "join.req": "Please fill in this field.", "join.badEmail": "Enter a valid email.", "join.okT": "Request received.", "join.okD": "Thank you. Our team will contact you to schedule the briefing.", "join.err": "We could not send it right now. Please try again in a moment.", "join.again": "Send another request", "core.l1t": "Decision", "core.l1d": "Alerts, maps and actions for teams in the field.", "core.l2t": "AI models", "core.l2d": "Detect patterns, risks and change.", "core.l3t": "Database", "core.l3d": "Every reading stored, dated and verifiable.", "core.l4t": "Ingestion", "core.l4d": "Real time streams, cleaned and unified.", "core.l5t": "Sources", "core.loop": "Decisions flow back to the field", "man.eyebrow": "Manifesto", "man.l1": "We exist because critical decisions are still made in the dark.", "man.l2": "Data arrives late, scattered and without context. And those who protect people and cities have to act now.", "man.l3": "OPRO brings together what is scattered, shows what matters and puts control back in the hands of whoever answers for the decision.", "man.l4": "Technology in service of those who serve.", "cap.eyebrow": "Capabilities", "cap.title": "What OPRO does.", "cap.1t": "Detect", "cap.1d": "Sees what changes on the ground before it becomes a problem.", "cap.2t": "Connect", "cap.2d": "Joins sources that never talked into a single view.", "cap.3t": "Decide", "cap.3d": "Puts context and priority in the hands of decision makers.", "cap.4t": "Act", "cap.4d": "Takes the right response to the right place, at the right time.", "dom.eyebrow": "Domains", "dom.title": "Where we operate.", "dom.1": "Public safety", "dom.2": "Mobility", "dom.3": "Borders", "dom.4": "Cities", "dom.5": "Critical infrastructure", "pri.eyebrow": "Principles", "pri.title": "What we do not negotiate.", "pri.1t": "Humans decide. AI supports.", "pri.1d": "No critical action happens without a person accountable for it.", "pri.2t": "Data belongs to the client.", "pri.2d": "It stays under the custody and rules of whoever produced it.", "pri.3t": "Every action is traceable.", "pri.3d": "Who saw it, who decided and when. Everything is recorded and can be audited.", "sec.eyebrow": "Security and sovereignty", "sec.title": "Built for environments that cannot fail.", "sec.sub": "Standards designed for government and critical operations.", "sec.1t": "In the client's environment", "sec.1d": "Deployed on the client's own infrastructure or in a sovereign cloud.", "sec.2t": "Encryption", "sec.2d": "Data protected in transit and at rest.", "sec.3t": "Tiered access", "sec.3d": "Each person sees only what their role allows.", "sec.4t": "Full audit trail", "sec.4d": "A permanent record of every access and every action.", "join.org": "Organization", "join.phOrg": "Organization name", "join.role": "Role", "join.phRole": "Your role", "foot.contact": "Contact", "foot.nav": "Navigation", "foot.lang": "Language", "foot.rights": "All rights reserved.", "foot.privacy": "Privacy policy", "dom.1d": "Situational awareness for those who protect.", "dom.2d": "Flow, risk and response in real time.", "dom.3d": "Continuous watch over vast territories.", "dom.4d": "A single view to run the city.", "dom.5d": "Protecting what cannot stop.", "tech.eyebrow": "Technology", "tech.title": "Precision where it matters.", "tech.sub": "Every signal arrives with a coordinate, a timestamp and a confidence level. OPRO cross checks different sources on the same point to confirm where something is, not just estimate it.", "tech.1t": "Confirmed position", "tech.1d": "Independent sources validate the same point.", "tech.2t": "Real time", "tech.2d": "Location follows the event as it unfolds.", "tech.3t": "Confidence level", "tech.3d": "Every point shows how far it can be trusted.", "vault.eyebrow": "Data protection", "vault.title": "Protected before, during and after.", "vault.sub": "Every piece of data that enters OPRO is encrypted, isolated and logged. Only those with permission can see it, and only what they need to see.", "vault.stA": "Encrypted", "vault.stB": "Authorized access", "vault.1t": "Encrypted end to end", "vault.1d": "From sensor to screen, data never travels in the open.", "vault.2t": "Isolated per client", "vault.2d": "Each operation runs on its own. No data is ever mixed.", "vault.3t": "Never trains other models", "vault.3d": "One client's data never feeds another client's AI.", "svc.title": "Software for public service and private industry.", "svc.sub": "We design, deploy and support systems that bring an operation's information together in one place. Each project starts from what the client already has.", "svc.gov": "Governments", "svc.ent": "Private companies", "svc.gsub": "For ministries, police forces, municipalities and public agencies.", "svc.esub": "For companies that run sites, fleets, networks and critical assets.", "g1t": "Public safety", "g1d": "Control rooms, incident management and field coordination on a single screen.", "g2t": "Borders and territory", "g2d": "Monitoring of crossings, rivers and remote areas.", "g3t": "Mobility", "g3d": "Traffic, roads and public transport followed in real time.", "g4t": "City management", "g4d": "City departments working from the same information.", "g5t": "Public infrastructure", "g5d": "Supervision of energy, water and essential services.", "e1t": "Logistics and ports", "e1d": "Fleets, cargo and terminals tracked from origin to delivery.", "e2t": "Energy and utilities", "e2d": "Networks and equipment monitored, with early warning of failures.", "e3t": "Data integration", "e3d": "Separate systems connected into one reliable base.", "e4t": "Site and asset protection", "e4d": "Cameras, access and alerts across every site.", "e5t": "Custom software", "e5d": "Dashboards, applications and AI models built for the operation.", "foot.cred": "Image credits", "foot.credn": "Images were cropped, darkened and marked with coloured boxes. They are illustrative and do not show OPRO clients, operations or facilities.", "nav.svc": "Services", "svc.eyebrow": "Software services", "a.sec.1": "Aisle of server cabinets", "a.sec.2": "Keyboard of an Enigma cipher machine", "a.sec.3": "Hand holding an access card to a reader", "a.sec.4": "Incident list with times in the OPRO Command Centre, simulated data", "a.g1": "Police cars at night", "a.g2": "Vessel on a river between forests, seen from the air", "a.g3": "Highway interchange at night, seen from above", "a.g4": "City blocks, seen from above", "a.g5": "Dam gates on a river, seen from above", "a.e1": "Cargo ships at anchor, seen from the air", "a.e2": "Electrical substation", "a.e3": "Fibre optic cables plugged into a panel", "a.e4": "Two security cameras on a wall", "a.e5": "OPRO Command Centre on screen, simulated data", "a.core.l1": "Soldiers walking towards a helicopter", "a.core.l2": "Ships marked with boxes in an aerial image", "a.core.l3": "Aisle of server cabinets", "a.core.l4": "Fibre optic cables plugged into a panel", "a.core.l5": "Military radar antenna", "sec.1x": "The system can be installed inside the client's own data centre, with no need to send information outside. Where a cloud makes more sense, it runs in a sovereign cloud, under the laws of the client's country.", "sec.1b1": "Installation on the client's servers or in a sovereign cloud", "sec.1b2": "Separate environment for each client", "sec.1b3": "The client keeps control of the data", "sec.2x": "Information is encrypted while it travels between sensors, servers and screens, and stays encrypted when stored. Anyone who intercepts the connection or takes a disk cannot read the content.", "sec.2b1": "Protection between every point of the system", "sec.2b2": "Protection of stored files and records", "sec.2b3": "Access keys kept separate from the data", "sec.3x": "Each profile opens only the maps, cameras, records and actions needed for that role. An operator, a supervisor and a commander work in the same system and see different things.", "sec.3b1": "Profiles by role, unit and region", "sec.3b2": "Sensitive actions reserved for authorised people", "sec.3b3": "Permissions changed or removed by the client", "sec.4x": "Every login, search, alert and decision is recorded with date, time and author. The history makes it possible to rebuild an incident step by step and answer to oversight bodies.", "sec.4b1": "Who accessed, what they saw and when", "sec.4b2": "History of each incident from start to finish", "sec.4b3": "Records ready for audit and accountability", "g1x": "Calls, cameras, patrols and incidents come together on one map. The control room sees what is happening, sets priorities and guides the nearest team.", "g1b1": "Incidents ordered by priority", "g1b2": "Location of teams in the field", "g1b3": "History to plan patrols", "g2x": "Rivers, bridges, roads and remote areas are followed with images, sensors and field reports. When something leaves the pattern, the system warns the people responsible for that stretch.", "g2b1": "Watch over rivers, crossings and trails", "g2b2": "Alerts for unusual movement", "g2b3": "A shared view for different agencies", "g3x": "The system follows the flow of roads and public transport and shows where a problem begins. The team can act on the signal, the route or the notice to the public before the jam grows.", "g3b1": "Traffic conditions on the map", "g3b2": "Crashes and blockages identified early", "g3b3": "Data to plan works and routes", "g4x": "Works, lighting, cleaning, health and civil defence stop working with separate spreadsheets. Each department keeps its own area and the city government sees the whole.", "g4b1": "Requests and services on a single map", "g4b2": "Goals and deadlines followed by area", "g4b3": "Reports for managers and citizens", "g5x": "Dams, substations, treatment plants and networks send their readings to a single panel. The team sees the condition of each point and receives a warning when a value leaves the safe range.", "g5b1": "Readings from sensors in one place", "g5b2": "Warnings when a limit is passed", "g5b3": "Maintenance planned with history", "e1x": "Ships, trucks, containers and yards appear on the same map, with position and estimated arrival. Delays and detours are noticed while there is still time to act.", "e1b1": "Position of vehicles and cargo", "e1b2": "Alerts for delay and route deviation", "e1b3": "History of each delivery", "e2x": "Readings from lines, substations and equipment are compared with their normal behaviour. Signs of wear or overload appear before the interruption reaches the customer.", "e2b1": "Condition of the network in real time", "e2b2": "Early signs of failure", "e2b3": "Field teams sent to the right point", "e3x": "Old and new systems, spreadsheets and sensors are connected without replacing what already works. Repeated and conflicting information is resolved, and everyone consults the same base.", "e3b1": "Connection with the systems already in use", "e3b2": "Repeated data cleaned and unified", "e3b3": "One source for reports and decisions", "e4x": "The company's own cameras, gates and alarms work together. A single team can follow several sites, confirm an alert with the image and record what was done.", "e4b1": "Several sites on one screen", "e4b2": "Alerts confirmed with images", "e4b3": "Record of entries and incidents", "e5x": "When a ready-made system does not fit, we design one around the operation. The work starts with a survey, moves to a first version tested with the users and continues with support.", "e5b1": "Survey of the operation with the team", "e5b2": "First version tested by those who will use it", "e5b3": "Support and improvements after launch", "core.l1x": "The result reaches people as an alert, a point on the map or a suggested action. The final decision is always made by a person, and what happened in the field returns to the base.", "core.l1b1": "Alerts with place, time and priority", "core.l1b2": "Suggested actions, decided by people", "core.l1b3": "Results that improve the next response", "core.l2x": "The models read images and signals at a volume no team could follow alone. They point out objects, compare them with history and highlight what deserves attention.", "core.l2b1": "Objects located in images", "core.l2b2": "Comparison with the usual pattern", "core.l2b3": "A reason shown next to each alert", "core.l3x": "Everything is kept in a single base, with origin, date and place. That way a reading from today can be compared with last year's, and any piece of information can be checked.", "core.l3b1": "Origin and date of each piece of data", "core.l3b2": "Search by place, period and subject", "core.l3b3": "History available for comparison", "core.l4x": "Signals arrive in different formats and speeds. This layer receives them, removes errors and repetition and puts everything in the same language before storing it.", "core.l4b1": "Different formats received at the same time", "core.l4b2": "Errors and repetition removed", "core.l4b3": "Time and position adjusted to one standard", "core.l5x": "The system starts from what the client already has: radars, cameras, sensors and records. Satellite images, drones and public data complete the view where the ground does not reach.", "core.l5b1": "The client's own equipment and records", "core.l5b2": "Satellite and drone images", "core.l5b3": "Public data on weather, roads and territory", "core.l5d": "Radars, satellites, sensors, cameras and drones.", "ui.more": "Learn more", "ui.close": "Close", "core.flow": "<button type=\"button\" data-k=\"core.l5\" data-img=\"radar\" aria-haspopup=\"dialog\">Sources</button> on the ground, in the air and in orbit send their signals. <button type=\"button\" data-k=\"core.l4\" data-img=\"fibra\" aria-haspopup=\"dialog\">Ingestion</button> cleans them and puts them in one language. The <button type=\"button\" data-k=\"core.l3\" data-img=\"servidores\" aria-haspopup=\"dialog\">database</button> keeps each reading with its date and place. <button type=\"button\" data-k=\"core.l2\" data-img=\"porto\" aria-haspopup=\"dialog\">AI models</button> look for patterns and risks. The <button type=\"button\" data-k=\"core.l1\" data-img=\"tropa\" aria-haspopup=\"dialog\">decision</button> belongs to a person.", "role.1": "Operator", "role.2": "Supervisor", "role.3": "Commander", "perm.1": "Open incidents in the sector", "perm.2": "Cameras in the sector", "perm.3": "Position of every team", "perm.4": "Incident history", "perm.5": "Approval of critical actions", "perm.6": "Record of who accessed what", "log.1": "Opened the incident at the bridge", "log.2": "Asked for a second camera angle", "log.3": "Approved sending a team", "log.4": "Confirmed the team on site", "log.5": "Closed the incident with a report", "log.note": "Example with simulated data.", "perm.no": "Restricted"}, "pt": {"meta.title": "OPRO | Infraestrutura de inteligência", "meta.desc": "A OPRO constrói a camada operacional para um mundo mais inteligente, seguro e eficiente.", "nav.data": "Capacidades", "nav.intel": "Domínios", "nav.ops": "Princípios", "nav.impact": "Segurança", "nav.contact": "Contato", "hero.eyebrow": "Infraestrutura de inteligência para um mundo mais capaz.", "hero.title": "Dos dados<br>a resultados reais.", "hero.sub": "A OPRO constrói a camada operacional para um mundo mais inteligente, seguro e eficiente.", "aria.menuOpen": "Abrir menu", "aria.menuClose": "Fechar menu", "aria.pause": "Pausar vídeo de fundo", "aria.play": "Reproduzir vídeo de fundo", "aria.lang": "Idioma", "aria.home": "Início OPRO", "core.eyebrow": "Database + IA", "core.title": "Uma base de dados viva.<br>Uma inteligência que age.", "core.sub": "Toda a operação da OPRO roda sobre uma única base de dados conectada a modelos de inteligência artificial. Cada sinal que chega, de um radar, de um satélite ou de um sensor, é guardado, cruzado com o histórico e transformado em decisão em segundos.", "core.s1": "Radares", "core.s2": "Satélites", "core.s3": "Sensores", "core.s4": "Câmeras", "core.s5": "Drones", "core.s6": "Dados públicos", "world.eyebrow": "Presença global", "world.title": "Nossa tecnologia está disponível no mundo todo.", "world.sub": "Onde houver dados, a OPRO opera. A mesma plataforma, a mesma inteligência e a mesma segurança em qualquer país, em qualquer fuso, a qualquer hora.", "world.alt": "O planeta Terra visto do espaço", "join.eyebrow": "Contato", "join.title": "Solicitar apresentação.", "join.sub": "Apresentamos a OPRO em reunião fechada. Deixe seus dados e nossa equipe retorna para agendar.", "join.name": "Nome", "join.email": "Email institucional", "join.phone": "Telefone", "join.country": "País", "join.phName": "Seu nome", "join.phEmail": "nome@instituicao.gov.br", "join.phPhone": "+55 11 99999 9999", "join.help": "Usamos seu email apenas para responder a esta solicitação.", "join.cancel": "Cancelar", "join.submit": "Solicitar apresentação", "join.sending": "Enviando…", "join.req": "Preencha este campo.", "join.badEmail": "Digite um email válido.", "join.okT": "Solicitação recebida.", "join.okD": "Obrigado. Nossa equipe vai entrar em contato para agendar a apresentação.", "join.err": "Não foi possível enviar agora. Tente de novo em instantes.", "join.again": "Enviar outra solicitação", "core.l1t": "Decisão", "core.l1d": "Alertas, mapas e ações para quem está em campo.", "core.l2t": "Modelos de IA", "core.l2d": "Detectam padrões, riscos e mudanças.", "core.l3t": "Base de dados", "core.l3d": "Cada leitura guardada, datada e verificável.", "core.l4t": "Ingestão", "core.l4d": "Fluxos em tempo real, limpos e unificados.", "core.l5t": "Fontes", "core.loop": "Decisões voltam para o campo", "man.eyebrow": "Manifesto", "man.l1": "Existimos porque decisões importantes ainda são tomadas no escuro.", "man.l2": "Os dados chegam tarde, espalhados e sem contexto. E quem protege pessoas e cidades precisa agir agora.", "man.l3": "A OPRO junta o que está disperso, mostra o que importa e devolve o controle a quem responde pela decisão.", "man.l4": "Tecnologia a serviço de quem serve.", "cap.eyebrow": "Capacidades", "cap.title": "O que a OPRO faz.", "cap.1t": "Detectar", "cap.1d": "Percebe o que muda no território antes que vire problema.", "cap.2t": "Conectar", "cap.2d": "Une fontes que nunca conversaram numa única visão.", "cap.3t": "Decidir", "cap.3d": "Coloca contexto e prioridade na mão de quem decide.", "cap.4t": "Agir", "cap.4d": "Leva a resposta certa ao lugar certo, no tempo certo.", "dom.eyebrow": "Domínios", "dom.title": "Onde atuamos.", "dom.1": "Segurança pública", "dom.2": "Mobilidade", "dom.3": "Fronteiras", "dom.4": "Cidades", "dom.5": "Infraestrutura crítica", "pri.eyebrow": "Princípios", "pri.title": "O que não negociamos.", "pri.1t": "O humano decide, a IA sustenta.", "pri.1d": "Nenhuma ação crítica acontece sem uma pessoa responsável por ela.", "pri.2t": "Os dados pertencem ao cliente.", "pri.2d": "Ficam sob a guarda e as regras de quem os produziu.", "pri.3t": "Toda ação é rastreável.", "pri.3d": "Quem viu, quem decidiu e quando. Tudo fica registrado e pode ser auditado.", "sec.eyebrow": "Segurança e soberania", "sec.title": "Feita para ambientes que não podem falhar.", "sec.sub": "Padrões pensados para governo e operações críticas.", "sec.1t": "No ambiente do cliente", "sec.1d": "Implantação na infraestrutura do próprio cliente ou em nuvem soberana.", "sec.2t": "Criptografia", "sec.2d": "Dados protegidos em trânsito e em repouso.", "sec.3t": "Acesso por nível", "sec.3d": "Cada pessoa vê apenas o que a sua função permite.", "sec.4t": "Auditoria completa", "sec.4d": "Registro permanente de cada acesso e de cada ação.", "join.org": "Organização", "join.phOrg": "Nome da organização", "join.role": "Cargo", "join.phRole": "Seu cargo", "foot.contact": "Contato", "foot.nav": "Navegação", "foot.lang": "Idioma", "foot.rights": "Todos os direitos reservados.", "foot.privacy": "Política de privacidade", "dom.1d": "Consciência situacional para quem protege.", "dom.2d": "Fluxo, risco e resposta em tempo real.", "dom.3d": "Vigilância contínua de territórios extensos.", "dom.4d": "Uma visão única para operar a cidade.", "dom.5d": "Proteção do que não pode parar.", "tech.eyebrow": "Tecnologia", "tech.title": "Precisão onde ela importa.", "tech.sub": "Cada sinal chega com coordenada, horário e grau de confiança. A OPRO cruza fontes diferentes sobre o mesmo ponto para confirmar onde algo está, não apenas estimar.", "tech.1t": "Posição confirmada", "tech.1d": "Fontes independentes validam o mesmo ponto.", "tech.2t": "Tempo real", "tech.2d": "A localização acompanha o evento enquanto ele acontece.", "tech.3t": "Grau de confiança", "tech.3d": "Cada ponto mostra o quanto se pode confiar nele.", "vault.eyebrow": "Proteção de dados", "vault.title": "Protegido antes, durante e depois.", "vault.sub": "Todo dado que entra na OPRO é cifrado, isolado e registrado. Só quem tem permissão enxerga, e só o que precisa enxergar.", "vault.stA": "Cifrado", "vault.stB": "Acesso autorizado", "vault.1t": "Cifrado de ponta a ponta", "vault.1d": "Do sensor à tela, o dado nunca trafega aberto.", "vault.2t": "Isolado por cliente", "vault.2d": "Cada operação roda separada. Nenhum dado se mistura.", "vault.3t": "Não treina outros modelos", "vault.3d": "Os dados de um cliente nunca alimentam a IA de outro.", "svc.title": "Software para o setor público e o setor privado.", "svc.sub": "Projetamos, implantamos e damos suporte a sistemas que reúnem as informações de uma operação em um só lugar. Cada projeto parte do que o cliente já tem.", "svc.gov": "Governos", "svc.ent": "Empresas privadas", "svc.gsub": "Para ministérios, forças policiais, prefeituras e órgãos públicos.", "svc.esub": "Para empresas que operam instalações, frotas, redes e ativos críticos.", "g1t": "Segurança pública", "g1d": "Salas de controle, gestão de ocorrências e coordenação em campo em uma só tela.", "g2t": "Fronteiras e território", "g2d": "Monitoramento de passagens, rios e áreas remotas.", "g3t": "Mobilidade", "g3d": "Trânsito, vias e transporte público acompanhados em tempo real.", "g4t": "Gestão de cidades", "g4d": "Secretarias trabalhando com a mesma informação.", "g5t": "Infraestrutura pública", "g5d": "Supervisão de energia, água e serviços essenciais.", "e1t": "Logística e portos", "e1d": "Frotas, cargas e terminais acompanhados da origem à entrega.", "e2t": "Energia e serviços", "e2d": "Redes e equipamentos monitorados, com aviso antecipado de falhas.", "e3t": "Integração de dados", "e3d": "Sistemas separados conectados em uma base confiável.", "e4t": "Proteção de instalações", "e4d": "Câmeras, acessos e alertas de todas as unidades.", "e5t": "Software sob medida", "e5d": "Painéis, aplicativos e modelos de IA feitos para a operação.", "foot.cred": "Créditos das imagens", "foot.credn": "As imagens foram cortadas, escurecidas e receberam marcações coloridas. São ilustrativas e não mostram clientes, operações ou instalações da OPRO.", "nav.svc": "Serviços", "svc.eyebrow": "Serviços de software", "a.sec.1": "Corredor de armários de servidores", "a.sec.2": "Teclado de uma máquina de cifra Enigma", "a.sec.3": "Mão com cartão de acesso no leitor", "a.sec.4": "Lista de ocorrências com horários no Centro de Comando da OPRO, dados simulados", "a.g1": "Viaturas de polícia à noite", "a.g2": "Embarcação em um rio entre matas, vista do alto", "a.g3": "Trevo de rodovias à noite, visto de cima", "a.g4": "Quarteirões de uma cidade, vistos de cima", "a.g5": "Comportas de uma barragem, vistas de cima", "a.e1": "Navios de carga ancorados, vistos do alto", "a.e2": "Subestação de energia", "a.e3": "Cabos de fibra óptica ligados a um painel", "a.e4": "Duas câmeras de segurança em uma parede", "a.e5": "Centro de Comando da OPRO na tela, dados simulados", "a.core.l1": "Soldados caminhando até um helicóptero", "a.core.l2": "Navios marcados com caixas em uma imagem aérea", "a.core.l3": "Corredor de armários de servidores", "a.core.l4": "Cabos de fibra óptica ligados a um painel", "a.core.l5": "Antena de radar militar", "sec.1x": "O sistema pode ser instalado dentro do centro de dados do próprio cliente, sem precisar enviar informação para fora. Quando a nuvem faz mais sentido, ele roda em nuvem soberana, sob as leis do país do cliente.", "sec.1b1": "Instalação nos servidores do cliente ou em nuvem soberana", "sec.1b2": "Ambiente separado para cada cliente", "sec.1b3": "O cliente mantém o controle dos dados", "sec.2x": "A informação é cifrada enquanto viaja entre sensores, servidores e telas, e continua cifrada quando fica guardada. Quem interceptar a conexão ou levar um disco não consegue ler o conteúdo.", "sec.2b1": "Proteção entre todos os pontos do sistema", "sec.2b2": "Proteção dos arquivos e registros guardados", "sec.2b3": "Chaves de acesso separadas dos dados", "sec.3x": "Cada perfil abre apenas os mapas, câmeras, registros e ações necessários para aquela função. Um operador, um supervisor e um comandante trabalham no mesmo sistema e veem coisas diferentes.", "sec.3b1": "Perfis por função, unidade e região", "sec.3b2": "Ações sensíveis reservadas a pessoas autorizadas", "sec.3b3": "Permissões alteradas ou retiradas pelo próprio cliente", "sec.4x": "Cada entrada, consulta, alerta e decisão fica registrada com data, hora e autor. O histórico permite reconstruir uma ocorrência passo a passo e responder aos órgãos de controle.", "sec.4b1": "Quem acessou, o que viu e quando", "sec.4b2": "Histórico de cada ocorrência, do início ao fim", "sec.4b3": "Registros prontos para auditoria e prestação de contas", "g1x": "Chamados, câmeras, patrulhas e ocorrências se juntam em um só mapa. A central vê o que está acontecendo, define prioridades e orienta a equipe mais próxima.", "g1b1": "Ocorrências em ordem de prioridade", "g1b2": "Localização das equipes em campo", "g1b3": "Histórico para planejar o patrulhamento", "g2x": "Rios, pontes, estradas e áreas remotas são acompanhados com imagens, sensores e informes de campo. Quando algo foge do padrão, o sistema avisa quem responde por aquele trecho.", "g2b1": "Vigilância de rios, passagens e trilhas", "g2b2": "Alertas de movimento fora do comum", "g2b3": "Visão compartilhada entre órgãos diferentes", "g3x": "O sistema acompanha o fluxo das vias e do transporte público e mostra onde um problema começa. A equipe pode agir no semáforo, na rota ou no aviso à população antes que o congestionamento cresça.", "g3b1": "Situação do trânsito no mapa", "g3b2": "Acidentes e bloqueios identificados cedo", "g3b3": "Dados para planejar obras e rotas", "g4x": "Obras, iluminação, limpeza, saúde e defesa civil deixam de trabalhar com planilhas separadas. Cada secretaria cuida da sua área e a prefeitura enxerga o conjunto.", "g4b1": "Pedidos e serviços em um só mapa", "g4b2": "Metas e prazos acompanhados por área", "g4b3": "Relatórios para gestores e cidadãos", "g5x": "Barragens, subestações, estações de tratamento e redes enviam suas leituras para um só painel. A equipe vê a situação de cada ponto e recebe um aviso quando um valor sai da faixa segura.", "g5b1": "Leituras dos sensores em um só lugar", "g5b2": "Avisos quando um limite é ultrapassado", "g5b3": "Manutenção planejada com base no histórico", "e1x": "Navios, caminhões, contêineres e pátios aparecem no mesmo mapa, com posição e previsão de chegada. Atrasos e desvios são percebidos enquanto ainda há tempo de agir.", "e1b1": "Posição de veículos e cargas", "e1b2": "Alertas de atraso e desvio de rota", "e1b3": "Histórico de cada entrega", "e2x": "As leituras de linhas, subestações e equipamentos são comparadas com o comportamento normal. Sinais de desgaste ou sobrecarga aparecem antes que a interrupção chegue ao consumidor.", "e2b1": "Situação da rede em tempo real", "e2b2": "Sinais antecipados de falha", "e2b3": "Equipes enviadas ao ponto certo", "e3x": "Sistemas antigos e novos, planilhas e sensores são conectados sem trocar o que já funciona. Informações repetidas ou em conflito são resolvidas, e todos consultam a mesma base.", "e3b1": "Conexão com os sistemas que já estão em uso", "e3b2": "Dados repetidos limpos e unificados", "e3b3": "Uma única fonte para relatórios e decisões", "e4x": "As câmeras, portarias e alarmes da própria empresa trabalham juntos. Uma só equipe acompanha várias unidades, confirma um alerta com a imagem e registra o que foi feito.", "e4b1": "Várias unidades em uma só tela", "e4b2": "Alertas confirmados com imagem", "e4b3": "Registro de entradas e ocorrências", "e5x": "Quando um sistema pronto não serve, desenhamos um em torno da operação. O trabalho começa com um levantamento, passa por uma primeira versão testada com os usuários e continua com suporte.", "e5b1": "Levantamento da operação junto com a equipe", "e5b2": "Primeira versão testada por quem vai usar", "e5b3": "Suporte e melhorias depois da entrega", "core.l1x": "O resultado chega às pessoas como um alerta, um ponto no mapa ou uma ação sugerida. A decisão final é sempre de uma pessoa, e o que aconteceu em campo volta para a base.", "core.l1b1": "Alertas com lugar, hora e prioridade", "core.l1b2": "Ações sugeridas, decididas por pessoas", "core.l1b3": "Resultados que melhoram a próxima resposta", "core.l2x": "Os modelos leem imagens e sinais em um volume que nenhuma equipe conseguiria acompanhar sozinha. Eles apontam objetos, comparam com o histórico e destacam o que merece atenção.", "core.l2b1": "Objetos localizados em imagens", "core.l2b2": "Comparação com o padrão habitual", "core.l2b3": "O motivo mostrado junto de cada alerta", "core.l3x": "Tudo fica em uma só base, com origem, data e lugar. Assim, uma leitura de hoje pode ser comparada com a do ano passado, e qualquer informação pode ser conferida.", "core.l3b1": "Origem e data de cada dado", "core.l3b2": "Busca por lugar, período e assunto", "core.l3b3": "Histórico disponível para comparação", "core.l4x": "Os sinais chegam em formatos e velocidades diferentes. Esta camada recebe todos, retira erros e repetições e coloca tudo na mesma linguagem antes de guardar.", "core.l4b1": "Formatos diferentes recebidos ao mesmo tempo", "core.l4b2": "Erros e repetições retirados", "core.l4b3": "Hora e posição ajustadas a um só padrão", "core.l5x": "O sistema parte do que o cliente já tem: radares, câmeras, sensores e registros. Imagens de satélite, drones e dados públicos completam a visão onde o solo não alcança.", "core.l5b1": "Equipamentos e registros do próprio cliente", "core.l5b2": "Imagens de satélite e de drones", "core.l5b3": "Dados públicos de clima, vias e território", "core.l5d": "Radares, satélites, sensores, câmeras e drones.", "ui.more": "Saiba mais", "ui.close": "Fechar", "core.flow": "<button type=\"button\" data-k=\"core.l5\" data-img=\"radar\" aria-haspopup=\"dialog\">Fontes</button> em terra, no ar e em órbita enviam seus sinais. A <button type=\"button\" data-k=\"core.l4\" data-img=\"fibra\" aria-haspopup=\"dialog\">ingestão</button> limpa tudo e coloca na mesma linguagem. A <button type=\"button\" data-k=\"core.l3\" data-img=\"servidores\" aria-haspopup=\"dialog\">base de dados</button> guarda cada leitura com data e lugar. Os <button type=\"button\" data-k=\"core.l2\" data-img=\"porto\" aria-haspopup=\"dialog\">modelos de IA</button> procuram padrões e riscos. A <button type=\"button\" data-k=\"core.l1\" data-img=\"tropa\" aria-haspopup=\"dialog\">decisão</button> é de uma pessoa.", "role.1": "Operador", "role.2": "Supervisor", "role.3": "Comandante", "perm.1": "Ocorrências abertas do setor", "perm.2": "Câmeras do setor", "perm.3": "Posição de todas as equipes", "perm.4": "Histórico de ocorrências", "perm.5": "Aprovação de ações críticas", "perm.6": "Registro de quem acessou o quê", "log.1": "Abriu a ocorrência na ponte", "log.2": "Pediu outro ângulo de câmera", "log.3": "Aprovou o envio de uma equipe", "log.4": "Confirmou a equipe no local", "log.5": "Encerrou a ocorrência com relatório", "log.note": "Exemplo com dados simulados.", "perm.no": "Restrito"}, "es": {"meta.title": "OPRO | Infraestructura de inteligencia", "meta.desc": "OPRO construye la capa operativa para un mundo más inteligente, seguro y eficiente.", "nav.data": "Capacidades", "nav.intel": "Dominios", "nav.ops": "Principios", "nav.impact": "Seguridad", "nav.contact": "Contacto", "hero.eyebrow": "Infraestructura de inteligencia para un mundo más capaz.", "hero.title": "De los datos<br>a resultados reales.", "hero.sub": "OPRO construye la capa operativa para un mundo más inteligente, seguro y eficiente.", "aria.menuOpen": "Abrir menú", "aria.menuClose": "Cerrar menú", "aria.pause": "Pausar video de fondo", "aria.play": "Reproducir video de fondo", "aria.lang": "Idioma", "aria.home": "Inicio OPRO", "core.eyebrow": "Database + IA", "core.title": "Una base de datos viva.<br>Una inteligencia que actúa.", "core.sub": "Toda la operación de OPRO funciona sobre una única base de datos conectada a modelos de inteligencia artificial. Cada señal que llega, de un radar, de un satélite o de un sensor, se guarda, se cruza con el historial y se convierte en decisión en segundos.", "core.s1": "Radares", "core.s2": "Satélites", "core.s3": "Sensores", "core.s4": "Cámaras", "core.s5": "Drones", "core.s6": "Datos públicos", "world.eyebrow": "Presencia global", "world.title": "Nuestra tecnología está disponible en todo el mundo.", "world.sub": "Donde haya datos, OPRO opera. La misma plataforma, la misma inteligencia y la misma seguridad en cualquier país, en cualquier huso horario, a cualquier hora.", "world.alt": "El planeta Tierra visto desde el espacio", "join.eyebrow": "Contacto", "join.title": "Solicitar una presentación.", "join.sub": "Presentamos OPRO en una reunión privada. Deja tus datos y nuestro equipo te contactará para agendarla.", "join.name": "Nombre", "join.email": "Email institucional", "join.phone": "Teléfono", "join.country": "País", "join.phName": "Tu nombre", "join.phEmail": "nombre@institucion.gob", "join.phPhone": "+34 600 123 456", "join.help": "Usamos tu email solo para responder a esta solicitud.", "join.cancel": "Cancelar", "join.submit": "Solicitar presentación", "join.sending": "Enviando…", "join.req": "Completa este campo.", "join.badEmail": "Escribe un email válido.", "join.okT": "Solicitud recibida.", "join.okD": "Gracias. Nuestro equipo te contactará para agendar la presentación.", "join.err": "No pudimos enviarlo ahora. Inténtalo de nuevo en un momento.", "join.again": "Enviar otra solicitud", "core.l1t": "Decisión", "core.l1d": "Alertas, mapas y acciones para quien está en campo.", "core.l2t": "Modelos de IA", "core.l2d": "Detectan patrones, riesgos y cambios.", "core.l3t": "Base de datos", "core.l3d": "Cada lectura guardada, fechada y verificable.", "core.l4t": "Ingesta", "core.l4d": "Flujos en tiempo real, limpios y unificados.", "core.l5t": "Fuentes", "core.loop": "Las decisiones vuelven al campo", "man.eyebrow": "Manifiesto", "man.l1": "Existimos porque decisiones importantes todavía se toman a oscuras.", "man.l2": "Los datos llegan tarde, dispersos y sin contexto. Y quien protege personas y ciudades tiene que actuar ahora.", "man.l3": "OPRO reúne lo que está disperso, muestra lo que importa y devuelve el control a quien responde por la decisión.", "man.l4": "Tecnología al servicio de quienes sirven.", "cap.eyebrow": "Capacidades", "cap.title": "Lo que hace OPRO.", "cap.1t": "Detectar", "cap.1d": "Percibe lo que cambia en el territorio antes de que se vuelva un problema.", "cap.2t": "Conectar", "cap.2d": "Une fuentes que nunca dialogaron en una sola visión.", "cap.3t": "Decidir", "cap.3d": "Pone contexto y prioridad en manos de quien decide.", "cap.4t": "Actuar", "cap.4d": "Lleva la respuesta correcta al lugar correcto, en el momento correcto.", "dom.eyebrow": "Dominios", "dom.title": "Dónde actuamos.", "dom.1": "Seguridad pública", "dom.2": "Movilidad", "dom.3": "Fronteras", "dom.4": "Ciudades", "dom.5": "Infraestructura crítica", "pri.eyebrow": "Principios", "pri.title": "Lo que no negociamos.", "pri.1t": "El humano decide, la IA sostiene.", "pri.1d": "Ninguna acción crítica ocurre sin una persona responsable de ella.", "pri.2t": "Los datos pertenecen al cliente.", "pri.2d": "Quedan bajo la custodia y las reglas de quien los produjo.", "pri.3t": "Toda acción es rastreable.", "pri.3d": "Quién vio, quién decidió y cuándo. Todo queda registrado y puede auditarse.", "sec.eyebrow": "Seguridad y soberanía", "sec.title": "Hecha para entornos que no pueden fallar.", "sec.sub": "Estándares pensados para gobierno y operaciones críticas.", "sec.1t": "En el entorno del cliente", "sec.1d": "Implantación en la infraestructura del propio cliente o en nube soberana.", "sec.2t": "Cifrado", "sec.2d": "Datos protegidos en tránsito y en reposo.", "sec.3t": "Acceso por nivel", "sec.3d": "Cada persona ve solo lo que su función permite.", "sec.4t": "Auditoría completa", "sec.4d": "Registro permanente de cada acceso y de cada acción.", "join.org": "Organización", "join.phOrg": "Nombre de la organización", "join.role": "Cargo", "join.phRole": "Tu cargo", "foot.contact": "Contacto", "foot.nav": "Navegación", "foot.lang": "Idioma", "foot.rights": "Todos los derechos reservados.", "foot.privacy": "Política de privacidad", "dom.1d": "Conciencia situacional para quienes protegen.", "dom.2d": "Flujo, riesgo y respuesta en tiempo real.", "dom.3d": "Vigilancia continua de territorios extensos.", "dom.4d": "Una sola visión para operar la ciudad.", "dom.5d": "Protección de lo que no puede detenerse.", "tech.eyebrow": "Tecnología", "tech.title": "Precisión donde importa.", "tech.sub": "Cada señal llega con coordenada, hora y nivel de confianza. OPRO cruza fuentes distintas sobre el mismo punto para confirmar dónde está algo, no solo estimarlo.", "tech.1t": "Posición confirmada", "tech.1d": "Fuentes independientes validan el mismo punto.", "tech.2t": "Tiempo real", "tech.2d": "La ubicación acompaña el evento mientras ocurre.", "tech.3t": "Nivel de confianza", "tech.3d": "Cada punto muestra cuánto se puede confiar en él.", "vault.eyebrow": "Protección de datos", "vault.title": "Protegido antes, durante y después.", "vault.sub": "Todo dato que entra en OPRO se cifra, se aísla y se registra. Solo quien tiene permiso lo ve, y solo lo que necesita ver.", "vault.stA": "Cifrado", "vault.stB": "Acceso autorizado", "vault.1t": "Cifrado de extremo a extremo", "vault.1d": "Del sensor a la pantalla, el dato nunca viaja expuesto.", "vault.2t": "Aislado por cliente", "vault.2d": "Cada operación corre por separado. Ningún dato se mezcla.", "vault.3t": "No entrena otros modelos", "vault.3d": "Los datos de un cliente nunca alimentan la IA de otro.", "svc.title": "Software para el sector público y el sector privado.", "svc.sub": "Diseñamos, implementamos y damos soporte a sistemas que reúnen la información de una operación en un solo lugar. Cada proyecto parte de lo que el cliente ya tiene.", "svc.gov": "Gobiernos", "svc.ent": "Empresas privadas", "svc.gsub": "Para ministerios, fuerzas policiales, municipios y organismos públicos.", "svc.esub": "Para empresas que operan instalaciones, flotas, redes y activos críticos.", "g1t": "Seguridad pública", "g1d": "Salas de control, gestión de incidentes y coordinación en campo en una sola pantalla.", "g2t": "Fronteras y territorio", "g2d": "Monitoreo de pasos, ríos y zonas remotas.", "g3t": "Movilidad", "g3d": "Tránsito, vías y transporte público seguidos en tiempo real.", "g4t": "Gestión de ciudades", "g4d": "Áreas municipales trabajando con la misma información.", "g5t": "Infraestructura pública", "g5d": "Supervisión de energía, agua y servicios esenciales.", "e1t": "Logística y puertos", "e1d": "Flotas, cargas y terminales seguidos del origen a la entrega.", "e2t": "Energía y servicios", "e2d": "Redes y equipos monitoreados, con aviso anticipado de fallas.", "e3t": "Integración de datos", "e3d": "Sistemas separados conectados en una base confiable.", "e4t": "Protección de instalaciones", "e4d": "Cámaras, accesos y alertas de todas las sedes.", "e5t": "Software a medida", "e5d": "Paneles, aplicaciones y modelos de IA hechos para la operación.", "foot.cred": "Créditos de las imágenes", "foot.credn": "Las imágenes fueron recortadas, oscurecidas y recibieron marcas de color. Son ilustrativas y no muestran clientes, operaciones ni instalaciones de OPRO.", "nav.svc": "Servicios", "svc.eyebrow": "Servicios de software", "a.sec.1": "Pasillo de armarios de servidores", "a.sec.2": "Teclado de una máquina de cifrado Enigma", "a.sec.3": "Mano con tarjeta de acceso en el lector", "a.sec.4": "Lista de incidentes con horarios en el Centro de Comando de OPRO, datos simulados", "a.g1": "Patrulleros de policía de noche", "a.g2": "Embarcación en un río entre bosques, vista desde el aire", "a.g3": "Cruce de autopistas de noche, visto desde arriba", "a.g4": "Manzanas de una ciudad, vistas desde arriba", "a.g5": "Compuertas de una represa, vistas desde arriba", "a.e1": "Buques de carga fondeados, vistos desde el aire", "a.e2": "Subestación eléctrica", "a.e3": "Cables de fibra óptica conectados a un panel", "a.e4": "Dos cámaras de seguridad en una pared", "a.e5": "Centro de Comando de OPRO en pantalla, datos simulados", "a.core.l1": "Soldados caminando hacia un helicóptero", "a.core.l2": "Buques marcados con recuadros en una imagen aérea", "a.core.l3": "Pasillo de armarios de servidores", "a.core.l4": "Cables de fibra óptica conectados a un panel", "a.core.l5": "Antena de radar militar", "sec.1x": "El sistema puede instalarse dentro del centro de datos del propio cliente, sin necesidad de enviar información afuera. Cuando la nube tiene más sentido, funciona en una nube soberana, bajo las leyes del país del cliente.", "sec.1b1": "Instalación en los servidores del cliente o en una nube soberana", "sec.1b2": "Entorno separado para cada cliente", "sec.1b3": "El cliente mantiene el control de los datos", "sec.2x": "La información se cifra mientras viaja entre sensores, servidores y pantallas, y sigue cifrada cuando queda guardada. Quien intercepte la conexión o se lleve un disco no puede leer el contenido.", "sec.2b1": "Protección entre todos los puntos del sistema", "sec.2b2": "Protección de los archivos y registros guardados", "sec.2b3": "Claves de acceso separadas de los datos", "sec.3x": "Cada perfil abre solo los mapas, cámaras, registros y acciones necesarios para esa función. Un operador, un supervisor y un comandante trabajan en el mismo sistema y ven cosas diferentes.", "sec.3b1": "Perfiles por función, unidad y región", "sec.3b2": "Acciones sensibles reservadas a personas autorizadas", "sec.3b3": "Permisos modificados o retirados por el propio cliente", "sec.4x": "Cada ingreso, consulta, alerta y decisión queda registrada con fecha, hora y autor. El historial permite reconstruir un incidente paso a paso y responder a los organismos de control.", "sec.4b1": "Quién accedió, qué vio y cuándo", "sec.4b2": "Historial de cada incidente, de principio a fin", "sec.4b3": "Registros listos para auditoría y rendición de cuentas", "g1x": "Llamadas, cámaras, patrullas e incidentes se reúnen en un solo mapa. La central ve lo que está pasando, define prioridades y orienta al equipo más cercano.", "g1b1": "Incidentes en orden de prioridad", "g1b2": "Ubicación de los equipos en campo", "g1b3": "Historial para planificar el patrullaje", "g2x": "Ríos, puentes, rutas y áreas remotas se siguen con imágenes, sensores e informes de campo. Cuando algo sale del patrón, el sistema avisa a quien responde por ese tramo.", "g2b1": "Vigilancia de ríos, pasos y caminos", "g2b2": "Alertas de movimiento fuera de lo común", "g2b3": "Visión compartida entre distintos organismos", "g3x": "El sistema sigue el flujo de las calles y del transporte público y muestra dónde empieza un problema. El equipo puede actuar en el semáforo, la ruta o el aviso a la población antes de que el atasco crezca.", "g3b1": "Estado del tránsito en el mapa", "g3b2": "Accidentes y bloqueos identificados temprano", "g3b3": "Datos para planificar obras y rutas", "g4x": "Obras, alumbrado, limpieza, salud y defensa civil dejan de trabajar con planillas separadas. Cada secretaría cuida su área y el municipio ve el conjunto.", "g4b1": "Pedidos y servicios en un solo mapa", "g4b2": "Metas y plazos seguidos por área", "g4b3": "Informes para gestores y ciudadanos", "g5x": "Represas, subestaciones, plantas de tratamiento y redes envían sus lecturas a un solo panel. El equipo ve el estado de cada punto y recibe un aviso cuando un valor sale del rango seguro.", "g5b1": "Lecturas de los sensores en un solo lugar", "g5b2": "Avisos cuando se supera un límite", "g5b3": "Mantenimiento planificado con el historial", "e1x": "Buques, camiones, contenedores y patios aparecen en el mismo mapa, con posición y hora estimada de llegada. Los atrasos y desvíos se notan cuando todavía hay tiempo de actuar.", "e1b1": "Posición de vehículos y cargas", "e1b2": "Alertas de atraso y desvío de ruta", "e1b3": "Historial de cada entrega", "e2x": "Las lecturas de líneas, subestaciones y equipos se comparan con su comportamiento normal. Las señales de desgaste o sobrecarga aparecen antes de que el corte llegue al usuario.", "e2b1": "Estado de la red en tiempo real", "e2b2": "Señales tempranas de falla", "e2b3": "Equipos enviados al punto correcto", "e3x": "Sistemas antiguos y nuevos, planillas y sensores se conectan sin reemplazar lo que ya funciona. La información repetida o en conflicto se resuelve, y todos consultan la misma base.", "e3b1": "Conexión con los sistemas que ya están en uso", "e3b2": "Datos repetidos limpios y unificados", "e3b3": "Una única fuente para informes y decisiones", "e4x": "Las cámaras, accesos y alarmas de la propia empresa trabajan juntos. Un solo equipo sigue varias sedes, confirma una alerta con la imagen y registra lo que se hizo.", "e4b1": "Varias sedes en una sola pantalla", "e4b2": "Alertas confirmadas con imagen", "e4b3": "Registro de ingresos e incidentes", "e5x": "Cuando un sistema ya hecho no sirve, diseñamos uno alrededor de la operación. El trabajo empieza con un relevamiento, pasa por una primera versión probada con los usuarios y sigue con soporte.", "e5b1": "Relevamiento de la operación junto al equipo", "e5b2": "Primera versión probada por quienes la van a usar", "e5b3": "Soporte y mejoras después de la entrega", "core.l1x": "El resultado llega a las personas como una alerta, un punto en el mapa o una acción sugerida. La decisión final siempre es de una persona, y lo que pasó en campo vuelve a la base.", "core.l1b1": "Alertas con lugar, hora y prioridad", "core.l1b2": "Acciones sugeridas, decididas por personas", "core.l1b3": "Resultados que mejoran la próxima respuesta", "core.l2x": "Los modelos leen imágenes y señales en un volumen que ningún equipo podría seguir solo. Señalan objetos, los comparan con el historial y destacan lo que merece atención.", "core.l2b1": "Objetos ubicados en imágenes", "core.l2b2": "Comparación con el patrón habitual", "core.l2b3": "El motivo mostrado junto a cada alerta", "core.l3x": "Todo queda en una sola base, con origen, fecha y lugar. Así, una lectura de hoy puede compararse con la del año pasado, y cualquier información puede verificarse.", "core.l3b1": "Origen y fecha de cada dato", "core.l3b2": "Búsqueda por lugar, período y tema", "core.l3b3": "Historial disponible para comparar", "core.l4x": "Las señales llegan en formatos y velocidades diferentes. Esta capa las recibe, quita errores y repeticiones y pone todo en el mismo lenguaje antes de guardarlo.", "core.l4b1": "Formatos diferentes recibidos al mismo tiempo", "core.l4b2": "Errores y repeticiones eliminados", "core.l4b3": "Hora y posición ajustadas a un solo estándar", "core.l5x": "El sistema parte de lo que el cliente ya tiene: radares, cámaras, sensores y registros. Imágenes satelitales, drones y datos públicos completan la visión donde el suelo no alcanza.", "core.l5b1": "Equipos y registros del propio cliente", "core.l5b2": "Imágenes satelitales y de drones", "core.l5b3": "Datos públicos de clima, rutas y territorio", "core.l5d": "Radares, satélites, sensores, cámaras y drones.", "ui.more": "Más información", "ui.close": "Cerrar", "core.flow": "<button type=\"button\" data-k=\"core.l5\" data-img=\"radar\" aria-haspopup=\"dialog\">Fuentes</button> en tierra, en el aire y en órbita envían sus señales. La <button type=\"button\" data-k=\"core.l4\" data-img=\"fibra\" aria-haspopup=\"dialog\">ingesta</button> limpia todo y lo pone en un mismo lenguaje. La <button type=\"button\" data-k=\"core.l3\" data-img=\"servidores\" aria-haspopup=\"dialog\">base de datos</button> guarda cada lectura con fecha y lugar. Los <button type=\"button\" data-k=\"core.l2\" data-img=\"porto\" aria-haspopup=\"dialog\">modelos de IA</button> buscan patrones y riesgos. La <button type=\"button\" data-k=\"core.l1\" data-img=\"tropa\" aria-haspopup=\"dialog\">decisión</button> es de una persona.", "role.1": "Operador", "role.2": "Supervisor", "role.3": "Comandante", "perm.1": "Incidentes abiertos del sector", "perm.2": "Cámaras del sector", "perm.3": "Posición de todos los equipos", "perm.4": "Historial de incidentes", "perm.5": "Aprobación de acciones críticas", "perm.6": "Registro de quién accedió a qué", "log.1": "Abrió el incidente en el puente", "log.2": "Pidió otro ángulo de cámara", "log.3": "Aprobó el envío de un equipo", "log.4": "Confirmó el equipo en el lugar", "log.5": "Cerró el incidente con un informe", "log.note": "Ejemplo con datos simulados.", "perm.no": "Restringido"}};
var LANGS=['pt','en','es'],lang='en';
function T(k){return (I18N[lang]&&I18N[lang][k])||I18N.en[k]||k}
window.OPRO_T=T;
function setLang(l){
  if(LANGS.indexOf(l)<0)l='en';lang=l;
  root.lang=l==='pt'?'pt-BR':l;
  [].forEach.call(document.querySelectorAll('[data-i18n]'),function(el){el.textContent=T(el.getAttribute('data-i18n'))});
  [].forEach.call(document.querySelectorAll('[data-i18n-html]'),function(el){el.innerHTML=T(el.getAttribute('data-i18n-html'))});
  [].forEach.call(document.querySelectorAll('[data-i18n-ph]'),function(el){el.setAttribute('placeholder',T(el.getAttribute('data-i18n-ph')))});
  [].forEach.call(document.querySelectorAll('[data-i18n-alt]'),function(el){el.setAttribute('alt',T(el.getAttribute('data-i18n-alt')))});
  [].forEach.call(document.querySelectorAll('[data-i18n-aria]'),function(el){el.setAttribute('aria-label',T(el.getAttribute('data-i18n-aria')))});
  [].forEach.call(document.querySelectorAll('.lang button'),function(bt){bt.setAttribute('aria-pressed',bt.getAttribute('data-lang')===l)});
  document.title=T('meta.title');var md=document.querySelector('meta[name="description"]');if(md)md.setAttribute('content',T('meta.desc'));
  try{dispatchEvent(new Event('opro:lang'))}catch(e){}
}
(function(){
  /* sempre abre em inglês; a troca de idioma vale só até recarregar */
  setLang('en');
})();
document.addEventListener('click',function(e){var bt=e.target.closest('.lang button[data-lang]');if(bt)setLang(bt.getAttribute('data-lang'))});

function ready(){requestAnimationFrame(function(){root.classList.add('ready')})}
if(document.readyState==='complete')ready();else addEventListener('load',ready);
setTimeout(ready,1500);

/* digita o nome de novo ao passar o mouse na logo */
var brand=document.querySelector('#navpill .brand'),reT=Date.now()+3200;   /* não interrompe a digitação inicial */
brand.addEventListener('mouseenter',function(){
  if(Date.now()<reT)return;
  reT=Date.now()+1800;
  brand.classList.add('re');
  brand.querySelectorAll('.ch,.caret').forEach(function(el){el.style.animation='none';void el.offsetWidth;el.style.animation=''});
});

/* seção database + IA: anima o circuito quando aparece na tela */
(function(){var c=document.getElementById('data');if(!c)return;
  if(!('IntersectionObserver' in window)){c.classList.add('in');return}
  new IntersectionObserver(function(e,o){if(e[0].isIntersecting){c.classList.add('in');o.disconnect()}},{threshold:.2}).observe(c);
})();

/* presença global: fotos do planeta em .png; se faltar, tenta webp, jpg e jpeg */
(function(){var img=document.getElementById('planeta'),src=document.getElementById('planetaM');if(!img)return;
  var EXT=['png','webp','jpg','jpeg'],tries={d:0,m:0};
  function next(){
    var mob=src&&matchMedia(src.media).matches,k=mob?'m':'d';
    if(++tries[k]>=EXT.length)return;
    if(mob)src.srcset='media/opro-planeta-mobile.'+EXT[tries[k]]+'?v=20261119';else img.src='media/opro-planeta.'+EXT[tries[k]]+'?v=20261119';
  }
  img.addEventListener('error',next);
  /* o erro pode ter acontecido antes deste script rodar */
  if(img.complete&&!img.naturalWidth)next();
})();

/* título com efeito de embaralhar: caracteres aleatórios aparecem e se revelam letra por letra */
(function(){
  var CH='_!X$0+*#',SPEED=24;
  function rnd(p){var c;do{c=CH[Math.floor(Math.random()*CH.length)]}while(c===p);return c}
  [].forEach.call(document.querySelectorAll('.scramble'),function(el){
    var key=el.getAttribute('data-key'),timer=null,started=false,cells=[];
    function txt(){return (window.OPRO_T&&key)?window.OPRO_T(key):el.textContent}
    function build(text){
      el.setAttribute('aria-label',text);el.innerHTML='';cells=[];
      text.split(' ').forEach(function(word,wi,arr){
        var w=document.createElement('span');w.className='w';w.setAttribute('aria-hidden','true');
        for(var k=0;k<word.length;k++){var c=document.createElement('span');c.className='c';c.textContent=word[k];c.dataset.ch=word[k];w.appendChild(c);cells.push(c)}
        el.appendChild(w);if(wi<arr.length-1)el.appendChild(document.createTextNode(' '));
      });
      lock();
    }
    /* trava a largura de cada letra no tamanho final, para o título não tremer durante o efeito */
    function lock(){
      cells.forEach(function(c){c.style.width='';c.textContent=c.dataset.ch});
      var ws=cells.map(function(c){return c.getBoundingClientRect().width});
      cells.forEach(function(c,k){c.style.width=ws[k]+'px';c.textContent='\u00A0'});
    }
    function unlock(){cells.forEach(function(c){c.style.width=''})}
    function show(arr){for(var k=0;k<cells.length;k++){var v=arr[k];cells[k].textContent=v.ch;cells[k].classList.toggle('r',v.r)}}
    function run(){
      clearInterval(timer);lock();var L=cells.length,phase=1,step=0;
      timer=setInterval(function(){
        var out=[],k;
        if(phase===1){
          var n=Math.min(step+1,L),prev;
          for(k=0;k<L;k++){if(k<n){prev=rnd(prev);out.push({ch:prev,r:true})}else out.push({ch:' ',r:true})}
          if(++step>=L*2){phase=2;step=0}
        }else{
          var rev=Math.floor(step/2);
          for(k=0;k<L;k++){
            if(k<rev)out.push({ch:cells[k].dataset.ch,r:false});
            else if(k===rev)out.push({ch:step%2===0?'_':rnd(),r:true});
            else out.push({ch:rnd(),r:true});
          }
          if(++step>=L*2){clearInterval(timer);out=cells.map(function(c){return{ch:c.dataset.ch,r:false}});setTimeout(unlock,0)}
        }
        show(out);
      },SPEED);
    }
    function start(){if(started)return;started=true;run()}
    build(txt());
    show(cells.map(function(){return{ch:' ',r:true}}));
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(e,o){if(e[0].isIntersecting){start();o.disconnect()}},{rootMargin:'0px 0px -100px 0px'}).observe(el);
    }else start();
    /* troca de idioma: monta de novo e, se já tinha aparecido, roda o efeito outra vez */
    addEventListener('opro:lang',function(){clearInterval(timer);build(txt());if(started)run();else show(cells.map(function(){return{ch:' ',r:true}}))});
  });
})();

/* inscrição: países traduzidos, validação e envio */
(function(){
  /* ============================================================
     ENDEREÇO DE ENVIO DO FORMULÁRIO
     As solicitações chegam em force@mail.com pelo FormSubmit.
     No primeiro envio, o FormSubmit manda um email de confirmação para ativar.
     ============================================================ */
  var FORM_ENDPOINT='https://formsubmit.co/ajax/force@mail.com';

  var form=document.getElementById('joinForm');if(!form)return;
  var box=form.parentNode,done=box.querySelector('.done'),msg=form.querySelector('.form-msg'),sel=document.getElementById('jCountry'),btn=form.querySelector('.b-main');
  var T=window.OPRO_T||function(k){return k};
  var CODES='AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW'.split(' ');
  var DEF={pt:'BR',en:'US',es:'ES'};
  function lang(){return (document.documentElement.lang||'en').slice(0,2)}
  function fillCountries(){
    var cur=picked?sel.value:'',l=lang(),dn=null;
    try{dn=new Intl.DisplayNames([l],{type:'region'})}catch(e){}
    var list=CODES.map(function(c){var n=c;try{n=dn?dn.of(c):c}catch(e){}return{c:c,n:n}});
    try{list.sort(function(a,b){return a.n.localeCompare(b.n,l)})}catch(e){}
    sel.innerHTML='';
    list.forEach(function(o){var op=document.createElement('option');op.value=o.c;op.textContent=o.n;sel.appendChild(op)});
    sel.value=cur||DEF[l]||'US';
  }
  var picked=false;   /* o país padrão segue o idioma até a pessoa escolher um */
  sel.addEventListener('change',function(){picked=true});
  fillCountries();
  addEventListener('opro:lang',function(){fillCountries();[].forEach.call(form.querySelectorAll('.fld.bad'),check)});

  var EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function fieldOf(el){return el.closest('.fld')}
  function check(fld){
    var el=fld.querySelector('input,select'),err=fld.querySelector('.err'),v=(el.value||'').trim(),m='';
    if(el.required&&!v)m=T('join.req');
    else if(el.type==='email'&&v&&!EMAIL.test(v))m=T('join.badEmail');
    err.textContent=m;fld.classList.toggle('bad',!!m);el.setAttribute('aria-invalid',m?'true':'false');
    return !m;
  }
  [].forEach.call(form.querySelectorAll('input:not(.hp),select'),function(el){
    el.addEventListener('blur',function(){if(el.value)check(fieldOf(el))});
    el.addEventListener('input',function(){if(fieldOf(el).classList.contains('bad'))check(fieldOf(el))});
  });
  form.addEventListener('reset',function(){
    setTimeout(function(){[].forEach.call(form.querySelectorAll('.fld'),function(f){f.classList.remove('bad');f.querySelector('.err').textContent=''});msg.textContent='';picked=false;sel.value=DEF[lang()]||'US'},0);
  });
  form.addEventListener('submit',function(e){
    e.preventDefault();msg.textContent='';
    var flds=[].slice.call(form.querySelectorAll('.fld')),ok=flds.map(check).every(Boolean);
    if(!ok){var first=form.querySelector('.fld.bad input,.fld.bad select');if(first)first.focus();return}
    if(form.querySelector('.hp').value)return;   /* robô */
    var data={};[].forEach.call(form.elements,function(el){if(el.name&&el.name!=='_honey')data[el.name]=el.name==='pais'?el.options[el.selectedIndex].text:el.value.trim()});
    data._subject='Nova solicitação de apresentação pelo site OPRO';data._template='table';data._captcha='false';
    if(!FORM_ENDPOINT){console.warn('Formulário OPRO: configure FORM_ENDPOINT no index.html');msg.textContent=T('join.err');return}
    btn.disabled=true;var label=btn.textContent;btn.textContent=T('join.sending');
    fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json().catch(function(){return{}})})
      .then(function(){form.hidden=true;done.hidden=false;form.reset()})
      .catch(function(){msg.textContent=T('join.err')})
      .then(function(){btn.disabled=false;btn.textContent=T('join.submit')});
  });
  document.getElementById('joinAgain').addEventListener('click',function(){done.hidden=true;form.hidden=false;form.querySelector('input').focus()});
})();

/* revelar ao rolar */
(function(){
  var els=document.querySelectorAll('.sr');if(!els.length)return;
  if(!('IntersectionObserver' in window))return;
  root.classList.add('sr-ok');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px'});
  [].forEach.call(els,function(el){io.observe(el)});
})();

/* imagens com extensão desconhecida: tenta jpg, png, webp e jpeg; se nenhuma existir, some e fica o desenho */
(function(){
  var EXT=['jpg','png','webp','jpeg'];
  [].forEach.call(document.querySelectorAll('img[data-base]'),function(img){
    var i=0;function next(){if(++i<EXT.length)img.src=img.getAttribute('data-base')+'.'+EXT[i];else img.remove()}
    img.addEventListener('error',next);
    if(img.complete&&!img.naturalWidth&&img.getAttribute('src'))next();
  });
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
})();

/* domínios: linha ativa no centro da tela */
(function(){var list=document.getElementById('domList');if(!list||!('IntersectionObserver' in window))return;
  list.classList.add('dl-ok');var rows=[].slice.call(list.children),hover=false;
  function set(r){rows.forEach(function(x){x.classList.toggle('on',x===r)})}
  var io=new IntersectionObserver(function(es){if(hover)return;es.forEach(function(e){if(e.isIntersecting)set(e.target)})},{rootMargin:'-45% 0px -45% 0px'});
  rows.forEach(function(r){io.observe(r);r.addEventListener('mouseenter',function(){hover=true;set(r)})});
  list.addEventListener('mouseleave',function(){hover=false});
})();

/* manifesto: palavras acendem de acordo com a rolagem */
(function(){
  var sec=document.getElementById('manifesto'),box=document.getElementById('manTxt');if(!sec||!box)return;
  var words=[],ticking=false;
  function build(){
    words=[];
    [].forEach.call(box.querySelectorAll('p'),function(p){
      var txt=p.textContent;p.textContent='';
      txt.split(' ').forEach(function(w,i,arr){
        var s=document.createElement('span');s.className='w';s.textContent=w;p.appendChild(s);words.push(s);
        if(i<arr.length-1)p.appendChild(document.createTextNode(' '));
      });
    });
    update();
  }
  function update(){
    ticking=false;
    var r=sec.getBoundingClientRect(),run=sec.offsetHeight-innerHeight;
    /* começa um pouco antes da seção prender na tela e termina com folga antes de ela soltar */
    var p=(-r.top+innerHeight*.25)/(run*.78+innerHeight*.25);
    p=Math.max(0,Math.min(1,p));
    var n=words.length,lit=p*n*1.0;
    for(var i=0;i<n;i++){var a=Math.max(0,Math.min(1,lit-i));words[i].style.setProperty('--a',a.toFixed(3))}
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
  root.classList.add('man-ok');
  build();
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
  addEventListener('opro:lang',build);
})();

/* tecnologia: abertura do vídeo com a rolagem e reprodução automática no iPhone e no Android */
/* plano B do iPhone: quando o iOS se recusa a tocar o vídeo sozinho (ex.: modo Pouca Energia),
   o Safari ainda aceita o mesmo arquivo .mp4 como imagem, que toca sozinha e em loop, sem toque.
   Em navegadores que não aceitam, a imagem falha em silêncio e nada muda. */
window.oproVidImg=function(v,done){
  if(!v||v._imgTried)return;v._imgTried=true;
  var s=v.querySelector('source'),src=(s&&s.src)||v.currentSrc;if(!src)return;
  var im=new Image();im.className='vid-img';im.alt='';im.setAttribute('aria-hidden','true');im.decoding='async';
  im.onload=function(){if(!v.paused)return;v.parentNode.insertBefore(im,v);v.pause();v.style.display='none';v._asImg=true;if(done)done()};
  im.src=src;
};

/* proteção de dados: a varredura acompanha a rolagem e decifra o vídeo */
(function(){
  var sec=document.getElementById('protection');if(!sec)return;
  var frame=sec.querySelector('.vault-frame'),v=document.getElementById('vVault'),ciph=sec.querySelector('.vault-ciph'),ticking=false,open=false;
  /* texto cifrado de fundo, gerado uma vez (repetido para o loop não ter emenda) */
  var H='0123456789ABCDEF',rows=[];
  for(var r=0;r<34;r++){var s='';for(var c=0;c<26;c++){for(var q=0;q<4;q++)s+=H[Math.random()*16|0];s+=' '}rows.push(s)}
  var blk=rows.join('\n');var d=document.createElement('div');d.style.whiteSpace='pre';d.textContent=blk+'\n'+blk;ciph.appendChild(d);
  var btn=document.createElement('button');btn.type='button';btn.className='vault-play';
  btn.innerHTML='<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0l10 6-10 6z" fill="currentColor"/></svg><span>Play</span>';
  frame.appendChild(btn);
  function update(){
    ticking=false;
    var r=sec.getBoundingClientRect(),run=sec.offsetHeight-innerHeight;
    var p=Math.max(0,Math.min(1,(-r.top+innerHeight*.1)/(run*.75+innerHeight*.1)));
    var s=p*p*(3-2*p);
    frame.style.setProperty('--s',s.toFixed(4));
    var o=s>.97;if(o!==open){open=o;frame.classList.toggle('open',open)}
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);update();

  v.muted=true;v.defaultMuted=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');
  var visible=false;
  function play(){if(v._asImg)return;var pr=v.play();if(pr&&pr.then)pr.then(function(){frame.classList.remove('blocked')}).catch(function(){if(!visible)return;frame.classList.add('blocked');oproVidImg(v,function(){frame.classList.remove('blocked')})})}
  /* se ficar parado na tela por 2,5 s sem erro, também tenta o plano B */
  setInterval(function(){if(visible&&v.paused&&!v._asImg&&document.visibilityState==='visible'){v._still=(v._still||0)+1;if(v._still>=5)oproVidImg(v,function(){frame.classList.remove('blocked')})}else v._still=0},500);
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(e){visible=e.isIntersecting;
      if(visible){if(v.paused)play()}else v.pause()})},{rootMargin:'300px 0px'}).observe(sec);
  }else{visible=true;play()}
  v.addEventListener('loadeddata',function(){if(visible)play()});
  ['touchend','click','pointerup','keydown','scroll'].forEach(function(ev){addEventListener(ev,function(){if(visible&&v.paused)play()},{passive:true})});
  addEventListener('pageshow',function(){if(visible&&v.paused)play()});
  v.playsInline=true;v.addEventListener('loadedmetadata',function(){if(visible&&v.paused)play()});
  btn.addEventListener('click',play);
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&visible)play()});
})();

(function(){
  var sec=document.getElementById('technology');if(!sec)return;
  var frame=sec.querySelector('.tech-frame'),v=document.getElementById('vTech'),ticking=false,locked=false;
  /* botão de reserva, só aparece se o navegador bloquear o vídeo (ex.: economia de bateria no iPhone) */
  var btn=document.createElement('button');btn.type='button';btn.className='tech-play';
  btn.innerHTML='<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0l10 6-10 6z" fill="currentColor"/></svg><span>Play</span>';
  frame.appendChild(btn);
  function update(){
    ticking=false;
    var r=sec.getBoundingClientRect(),run=sec.offsetHeight-innerHeight;
    var p=Math.max(0,Math.min(1,(-r.top+innerHeight*.15)/(run*.7+innerHeight*.15)));
    var k=1-p;k=k*k*(3-2*k);                                  /* suaviza o começo e o fim */
    frame.style.setProperty('--k',k.toFixed(4));
    var nowLocked=k<.06;if(nowLocked!==locked){locked=nowLocked;frame.classList.toggle('lock',locked)}
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);update();

  /* o iPhone só toca sozinho se o vídeo estiver mudo e dentro da página */
  v.muted=true;v.defaultMuted=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');
  var visible=false;
  function play(){if(v._asImg)return;var pr=v.play();if(pr&&pr.then)pr.then(function(){frame.classList.remove('blocked')}).catch(function(){if(!visible)return;frame.classList.add('blocked');oproVidImg(v,function(){frame.classList.remove('blocked')})})}
  /* se ficar parado na tela por 2,5 s sem erro, também tenta o plano B */
  setInterval(function(){if(visible&&v.paused&&!v._asImg&&document.visibilityState==='visible'){v._still=(v._still||0)+1;if(v._still>=5)oproVidImg(v,function(){frame.classList.remove('blocked')})}else v._still=0},500);
  /* só carrega e toca quando a seção chega perto da tela; pausa fora dela para poupar bateria e dados */
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(e){visible=e.isIntersecting;
      if(visible){if(v.paused)play()}else v.pause()})},{rootMargin:'300px 0px'}).observe(sec);
  }else{visible=true;play()}
  v.addEventListener('loadeddata',function(){if(visible)play()});
  /* qualquer toque ou rolagem libera a reprodução nos navegadores mais restritos */
  ['touchend','click','pointerup','keydown','scroll'].forEach(function(ev){addEventListener(ev,function(){if(visible&&v.paused)play()},{passive:true})});
  addEventListener('pageshow',function(){if(visible&&v.paused)play()});
  v.playsInline=true;v.addEventListener('loadedmetadata',function(){if(visible&&v.paused)play()});
  btn.addEventListener('click',play);
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&visible)play()});
})();

/* abas de serviços: governos e empresas privadas */
(function(){
  var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));if(!tabs.length)return;
  function panel(t){return document.getElementById(t.getAttribute('aria-controls'))}
  function pick(t,focus){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;panel(x).hidden=!on});if(focus)t.focus()}
  pick(tabs[0]);
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){pick(t)});
    t.addEventListener('keydown',function(e){
      var n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];
      if(n===undefined)return;e.preventDefault();pick(tabs[(n+tabs.length)%tabs.length],true)});
  });
})();

/* serviços: troca a foto fixa conforme o texto que está sendo lido */
[].forEach.call(document.querySelectorAll('.story'),function(s){
  var im=s.querySelector('.story-ph').children,st=[].slice.call(s.querySelectorAll('.step')),on=0,q=0;
  function calc(){
    q=0;if(!s.offsetParent&&!s.clientHeight)return;
    var small=innerWidth<=860,line=innerHeight*(small?.66:.5),k=0;
    st.forEach(function(e,i){if(e.getBoundingClientRect().top<=line)k=i});
    if(k===on)return;
    im[on].classList.remove('on');st[on].classList.remove('on');on=k;im[on].classList.add('on');st[on].classList.add('on');
    try{dispatchEvent(new Event('opro:show'))}catch(e){}
  }
  function ask(){if(!q)q=requestAnimationFrame(calc)}
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
  [].forEach.call(document.querySelectorAll('[role=tab]'),function(t){t.addEventListener('click',ask)});calc();
});

/* fotos que surgem ao rolar */
(function(){
  var L=[].slice.call(document.querySelectorAll('.ph')),q=0;
  function see(){q=0;L=L.filter(function(f){if(!reduce&&f.getBoundingClientRect().top>innerHeight*.84)return true;f.classList.add('in')})}
  function ask(){if(!q&&L.length)q=requestAnimationFrame(see)}
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);see();
})();

/* acesso por nível: mostra o que cada função enxerga e encobre o resto */
(function(){
  var list=document.querySelector('.perm');if(!list)return;
  var bt=[].slice.call(document.querySelectorAll('.roles button')),li=[].slice.call(list.children),cur=1;
  function show(){
    bt.forEach(function(b){b.setAttribute('aria-pressed',+b.getAttribute('data-role')===cur)});
    li.forEach(function(l){var no=+l.getAttribute('data-min')>cur,sp=l.firstChild;l.classList.toggle('no',no);if(no){sp.setAttribute('role','img');sp.setAttribute('aria-label',T('perm.no'))}else{sp.removeAttribute('role');sp.removeAttribute('aria-label')}});
  }
  bt.forEach(function(b){b.addEventListener('click',function(){cur=+b.getAttribute('data-role');show()})});
  addEventListener('opro:lang',show);show();
})();

/* folha com a descrição completa do card */
(function(){
  var sh=document.getElementById('sheet');if(!sh||!sh.showModal)return;
  var im=document.getElementById('sheet-img'),inn=sh.querySelector('.sheet-in'),from=null;
  function q(s){return sh.querySelector(s)}
  function open(b){
    var k=b.getAttribute('data-k');from=b;
    im.src='media/mil-'+b.getAttribute('data-img')+'.jpg?v=20261230f';im.alt=T('a.'+k);
    q('h2').textContent=T(k+'t');q('.sheet-d').textContent=T(k+'d');q('.sheet-x1').textContent=T(k+'x');
    var ul=q('ul');ul.textContent='';
    [1,2,3].forEach(function(i){var l=document.createElement('li');l.textContent=T(k+'b'+i);ul.appendChild(l)});
    sh.showModal();inn.scrollTop=0;inn.focus({preventScroll:true});document.body.style.overflow='hidden';
  }
  document.addEventListener('click',function(e){
    var li=e.target.closest&&e.target.closest('[data-k]');if(li){open(li);return}
    if(e.target===sh||(e.target.closest&&e.target.closest('.sheet-x,.sheet-go')))sh.close();
  });
  sh.addEventListener('close',function(){document.body.style.overflow='';if(from)from.focus({preventScroll:true});from=null});
})();

/* vídeo do mapa: mudo, toca só quando está na tela. Com "reduzir movimento" ligado, fica a foto */
[].forEach.call(document.querySelectorAll('video[data-auto]'),function(v){
  if(reduce)return;
  var seen=false;
  v.muted=true;v.defaultMuted=true;v.playsInline=true;
  function idle(){var d=v.parentNode;return d&&d.parentNode.className==='story-ph'&&!d.classList.contains('on')}   /* em serviços, só toca o vídeo que está à vista */
  addEventListener('opro:show',function(){if(idle())v.pause();else play()});
  function play(){if(!seen||!v.paused||v._asImg||document.hidden||idle())return;var p=v.play();if(p&&p.catch)p.catch(function(e){if(seen&&e.name==='NotAllowedError')oproVidImg(v)})}
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[es.length-1].isIntersecting;if(seen)play();else v.pause()},{rootMargin:'200px 0px'}).observe(v);
  else{seen=true;play()}
  ['loadeddata','canplay'].forEach(function(n){v.addEventListener(n,play)});
  ['touchend','click','keydown'].forEach(function(n){addEventListener(n,play,{passive:true})});
  addEventListener('pageshow',play);document.addEventListener('visibilitychange',play);
});

/* header ganha fundo ao rolar */
function onScroll(){site.classList.toggle('scrolled',scrollY>40)}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* menu no celular */
var b=document.getElementById('burger'),menu=document.getElementById('menu');
function setMenu(o){site.classList.toggle('open',o);root.classList.toggle('menu-open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',T(o?'aria.menuClose':'aria.menuOpen'));document.body.style.overflow=o?'hidden':''}
b.addEventListener('click',function(){setMenu(!site.classList.contains('open'))});
menu.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
matchMedia('(min-width:861px)').addEventListener('change',function(){setMenu(false)});

/* vídeo de fundo: no iPhone só toca sozinho se estiver mudo, inline e na tela.
   Se o sistema bloquear (ex.: modo economia de bateria), toca no primeiro toque ou clique. */
var v=document.getElementById('vHero'),onScreen=true;
v.muted=true;v.defaultMuted=true;v.playsInline=true;
v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');
function tryPlay(){if(!onScreen||!v.paused||v._asImg)return;var p=v.play();if(p&&p.catch)p.catch(function(){oproVidImg(v)})}
setTimeout(function(){if(onScreen&&v.paused&&!v._asImg)oproVidImg(v)},2500);
['loadedmetadata','loadeddata','canplay'].forEach(function(ev){v.addEventListener(ev,tryPlay)});
/* toque, clique e tecla contam como gesto no iOS; os ouvintes ficam ativos até o vídeo tocar */
['touchend','click','pointerup','keydown','scroll'].forEach(function(ev){addEventListener(ev,tryPlay,{passive:true})});
addEventListener('pageshow',tryPlay);
document.addEventListener('visibilitychange',function(){if(!document.hidden)tryPlay()});
/* pausa fora da tela para poupar bateria */
if('IntersectionObserver' in window)new IntersectionObserver(function(e){onScreen=e[0].isIntersecting;if(onScreen)tryPlay();else if(!v._asImg)v.pause()},{threshold:.05}).observe(v);
tryPlay();

})();
