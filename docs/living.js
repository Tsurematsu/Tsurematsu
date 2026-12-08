/**
 * Diseño 2 — Organismo Hexagonal Vivo (Modo Claro)
 * - Constelación de hexágonos con latido cardiaco orgánico (lub-dub + random)
 * - Conexiones sinápticas dinámicas + pulsos luminosos en Canvas 2D
 * - Física reactiva al cursor con anticolisión suave
 * - Pensamiento flotante con fondo transparente que siempre se mantiene lejos del cursor
 * - Diccionario amplio de dudas y variantes contextuales según dónde esté el cursor
 * - Datos en vivo desde ./projects.json y ./organizations.json
 */
(() => {
  'use strict';

  /* ========================================================================
   * 1. Utilidades
   * ======================================================================== */
  const rand = (min, max) => min + Math.random() * (max - min);
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function interpolate(template, vars = {}) {
    return template.replace(/\{(\w+)\}/g, (_, key) =>
      vars[key] !== undefined && vars[key] !== null ? String(vars[key]) : ''
    );
  }

  /* ========================================================================
   * 2. Diccionario amplio de pensamientos y variantes contextuales
   * ======================================================================== */
  const THOUGHT_PREFIXES = [
    '',
    '',
    '',
    'Hmm… ',
    'A veces me pregunto: ',
    'Pensándolo bien… ',
    'Espera… ',
    'Curioso… ',
    'Dime algo: ',
  ];

  const THOUGHT_DICTIONARY = {
    idle: [
      '¿Un portafolio debería quedarse quieto o sentirse vivo mientras lo miras?',
      '¿Qué hace que un sistema siga siendo fácil de entender seis meses después?',
      'Cada línea que conecta estos hexágonos existe por una razón… aunque algunas solo nacieron de experimentar.',
      '¿Cuánto de lo que llamamos “complejidad” es realmente necesario y cuánto es solo inercia?',
      'Me pregunto qué estarás buscando hoy: ¿código limpio, criterio de arquitectura o alguien que resuelva sin drama?',
      'Si nada se rompiera nunca, ¿aprenderíamos de verdad cómo funciona lo que hay debajo?',
      'Los hexágonos encajan sin desperdiciar espacio… igual que las piezas buenas en una arquitectura.',
      '¿Qué pasa si pruebas primero hasta el límite y automatizas solo cuando ya encontraste la forma estable?',
      'Respira un segundo. Todo buen software empieza con una pregunta incómoda.',
      '¿Te has fijado en que cada nodo late a un ritmo distinto? Ningún proyecto vive exactamente igual que otro.',
      'Entre escribir rápido y escribir claro, casi siempre termina ganando lo claro.',
      '¿Será que la documentación que nadie lee es simplemente documentación escrita demasiado tarde?',
      'Si no se puede reconstruir desde cero, ¿de verdad está terminado?',
      'A veces el mejor refactor consiste en borrar la mitad de las abstracciones.',
      '¿Cuántas herramientas pequeñas y bien hechas valen más que una plataforma gigante que nadie entiende?',
      'Mueve el cursor sin prisa… cada hexágono tiene su propia historia detrás.',
    ],

    chase: [
      'Eh, no intentes atraparme… desde lejos se piensa mejor.',
      'Me corro para allá; si te acercas tanto me distraigo.',
      '¿Me estás persiguiendo? Yo solo soy el texto pensando en voz alta.',
      'Espacio personal, por favor… los pensamientos necesitan aire.',
      'Si me alcanzas me quedo sin ideas, mejor te observo desde el otro lado.',
      'Jaja, buena esa… pero siempre voy a buscar el rincón opuesto al cursor.',
      'Prometo no irme muy lejos, solo lo suficiente para no estorbar.',
      'Desde aquí veo mejor qué hexágono te llamó la atención.',
    ],

    core: [
      '¿Quién está detrás de todo esto? Jose Daniel: primero Backend sólido, luego Infraestructura y DX para quitar fricción.',
      '¿Por qué mezclar desarrollo Backend con Developer Experience? Porque sufrir un mal despliegue una vez basta para querer arreglarlo.',
      'Empezó preguntándose cómo funciona k3s… y terminó diseñando herramientas completas a su alrededor.',
      '¿Desarrollador Backend o ingeniero de plataforma? A veces la frontera entre ambos es más delgada de lo que parece.',
      'Detrás de la foto formal hay alguien que disfruta desarmar sistemas para entender cada engranaje.',
      '¿Qué prefieres: alguien que solo entrega endpoints o alguien que entiende desde la API hasta la red?',
      'Si haces clic aquí te cuento el resumen completo sin rodeos.',
      'Construir software portable no es moda: es respeto por el equipo que vendrá después.',
      'Curiosidad técnica + orden operativo… suena simple, pero cuesta disciplina sostenerlo.',
    ],

    'skill:backend': [
      '¿Un endpoint más o una arquitectura hexagonal que siga teniendo sentido dentro de dos años?',
      'TypeScript, Node.js, Java, Python, C#, PostgreSQL… ¿cuántos lenguajes hacen falta para pensar bien un dominio?',
      '¿Por qué tantos backends se rompen justo el día que cambias de base de datos o de proveedor?',
      'Una buena API se siente obvia cuando la consumes, aunque detrás haya decisiones muy pensadas.',
      'PostgreSQL bien modelado sigue resolviendo el 90% de los problemas que muchos complican de más.',
      '¿Microservicios porque sí o módulos claros que se pueden escalar cuando de verdad haga falta?',
      'En entornos empresariales la claridad en contratos y errores vale oro.',
      'Java, Node.js, Python… cambian la sintaxis, pero las buenas bases de arquitectura permanecen.',
      '¿Cuándo fue la última vez que viste un backend que se pudiera levantar en local en menos de cinco minutos?',
    ],

    'skill:infra': [
      '¿Realmente necesitabas un operador gigante para desplegar tres contenedores en k3s?',
      'Sin puertos públicos de entrada y con secretos fuera de los logs… ¿no debería ser ese el mínimo siempre?',
      'WireGuard, Headscale, Cloudflare Tunnel… las redes privadas dejan de dar miedo cuando entiendes cada salto.',
      '¿Y si el clúster pudiera migrarse sin perder datos ni cortar el servicio?',
      'Automatizar lo inestable solo hace que falle más rápido; mejor entender primero qué hay debajo.',
      'Podman, k3s, CloudNativePG, Garage S3… protocolos abiertos para no quedar atrapado en una sola nube.',
      'Un buen flujo de infraestructura se nota cuando el equipo deja de temerle a los viernes.',
      '¿Cuánta infraestructura sobra cuando el contrato de labels está bien pensado?',
    ],

    'skill:dx': [
      '¿Y si la IA preguntara dónde, qué y cómo antes de escribir una sola línea?',
      'Templates probados que se adaptan en lugar de improvisar desde cero cada semana… qué alivio mental.',
      'Developer Experience no es cosmética: es quitar la fricción silenciosa que agota a un equipo.',
      'En un monorepo, poder enfocarse por carpeta sin pisar el trabajo de otro cambia por completo el ritmo.',
      'La IA ejecuta rápido; el criterio humano decide el qué y el cómo.',
      '¿Cuánto tiempo pierde un equipo intentando reconstruir un entorno que “en mi máquina sí funciona”?',
      'Herramientas pequeñas, claras y predecibles: así se cuida la energía cognitiva de quienes programan.',
      'Si un flujo obliga a memorizar diez pasos ocultos, ese flujo todavía necesita mejor diseño.',
    ],

    'skill:realtime': [
      'WebRTC, WebSockets, MQTT… cuando la latencia importa, cada milisegundo cuenta una historia distinta.',
      'Señalizar una conexión P2P parece magia hasta que te toca depurar NATs y reconexiones.',
      '¿Polling cada cinco segundos o eventos reales cuando ocurren? El servidor siempre agradece la segunda.',
      'Bots, notificaciones Push y workers: hacer que el sistema responda incluso cuando nadie está mirando.',
      'Lo difícil del tiempo real no es abrir el socket, es mantenerlo cuerdo cuando la red parpadea.',
      '¿Qué pasa cuando decenas de clientes sincronizan estado a la vez sin bloquear la interfaz?',
    ],

    'skill:ai': [
      'MediaPipe, TensorFlow.js, Vosk… ¿qué tan lejos se puede llegar procesando visión y voz de forma práctica?',
      'Integrar IA tiene sentido cuando resuelve un problema concreto, no cuando solo adorna una presentación.',
      'Extracción de texto, transcripción, detección de gestos… convertir señales ruidosas en datos útiles.',
      '¿Y si mezclas software tradicional con pequeños modelos bien acotados en lugar de un bloque opaco?',
      'Incluso con hardware y Arduino: al final todo se trata de leer el mundo real y reaccionar con precisión.',
      'La mejor automatización con IA es la que sigue dejando el control técnico en manos del desarrollador.',
    ],

    project: [
      '¿Por qué existe {title}? Probablemente porque repetir esa tarea a mano dejó de tener sentido.',
      '¿{tools} juntos en {title}? Interesante combinación… se nota que eligió cada pieza con intención.',
      'Si abres {title}, ¿buscas ver cómo luce la presentación o entender qué problema ataca?',
      '{title} vive dentro de {owner}… me pregunto cuántas iteraciones tomó hasta sentirse estable.',
      'Detrás de “{descripcion}” seguro hubo más de una noche probando bordes raros.',
      '¿Qué pasaría si usaras {tool0} de otra manera? En {title} encontró una salida bastante directa.',
      'Me llama la atención {title}. Haz clic si quieres revisar su vista previa y abrir su página.',
      '¿Por qué publicar {title} con su propio portfolio.json? Porque los proyectos buenos merecen presentarse solos.',
      'En {title} conviven {tools}… parece construido para durar y no solo para una demo rápida.',
      '¿Será {title} el proyecto que mejor resume su forma de pensar, o solo una pieza del rompecabezas?',
      'A veces un proyecto como {title} empieza como un experimento de fin de semana y termina siendo indispensable.',
      'Curioso foco el de {title}: resolver algo puntual sin cargar dependencias innecesarias.',
    ],

    'project-placeholder': [
      'Este espacio espera proyectos públicos que publiquen su contrato portfolio.json en GitHub Pages.',
      '¿Cuál repositorio de k3stool o DevToolsCli será el primero en activar su portfolio.json?',
      'Aquí no entra cualquier repo al azar: solo los que tienen presentación propia y estructura validada.',
      'Me pregunto qué tarjeta aparecerá primero cuando el job diario detecte el próximo portfolio.json.',
      'Si haces clic aquí te muestro el esquema exacto que el robot busca cada mañana.',
      'Un contrato pequeño (descripcion, imagenTarget, Tools) y el portafolio se actualiza solo.',
    ],

    org: [
      '¿Por qué agrupar proyectos bajo {name}? Porque {repos} repositorios públicos ya pedían identidad propia.',
      'En {name} hay {repos} repositorios públicos… {dashboard_note}',
      'Organizar el trabajo en {name} dice mucho: no son scripts sueltos, es un ecosistema con intención.',
      '¿Qué tendrá en mente para los próximos repositorios de {name}?',
      '{name} se sincroniza solo cada día desde organizations.json. {dashboard_note}',
      'Si entras a {name}, ¿qué crees que encontrarás primero: documentación o herramientas de terminal?',
      'Me da curiosidad ver cómo evoluciona {name} con el tiempo; ahora mismo suma {repos} repos públicos.',
      '{dashboard_note} Haz clic en {name} para ir directo.',
    ],

    'contact:github': [
      'En GitHub casi todo deja rastro: commits limpios, experimentos y la evolución real del criterio.',
      '¿Quieres verificar si el código coincide con la historia? GitHub nunca miente.',
      'Ahí viven @Tsurematsu, k3stool, DevToolsCli y el historial detrás de estas ideas.',
      'Un perfil de GitHub dice mucho más cuando las herramientas realmente se usan.',
      '¿Abres el perfil o prefieres revisar primero una organización?',
    ],

    'contact:linkedin': [
      'LinkedIn: el lado formal donde el código se traduce a experiencia, equipos y proyectos reales.',
      '¿Buscas conectar por una oportunidad Backend o de plataforma? Este puente te lleva directo.',
      'A veces una conversación corta en LinkedIn abre proyectos que no esperabas.',
      'Perfil profesional a un clic, sin perder la esencia técnica de aquí.',
    ],

    'contact:email': [
      '¿Escribir un correo todavía se siente más directo y personal que un mensaje rápido?',
      'daniel120802@gmail.com — sin intermediarios ni formularios eternos.',
      'Si tienes un reto técnico, una vacante Backend o una idea de herramienta, un correo suele ser el mejor inicio.',
      'A veces las mejores conversaciones técnicas empiezan con un asunto sencillo.',
    ],

    switch: [
      '¿Volver al Diseño 1? Entiendo… a veces la calma estructurada de Fluent 2 se agradece.',
      'Del organismo vivo a la cuadrícula minimalista en un clic. Dos caras de la misma persona.',
      'Si prefieres leer con filtros, pestañas y orden clásico, Diseño 1 te espera intacto.',
      '¿Cambiando de piel? Prometo seguir latiendo por aquí cuando regreses.',
    ],

    brand: [
      'Un clic en Tsurematsu te devuelve al diseño principal sin perder nada.',
      'Dos diseños completamente separados para que ninguno corrompa al otro.',
    ],

    recenter: [
      '¿Reordenar el pulso? Un pequeño empujón aleatorio y la constelación busca nuevo equilibrio.',
      'Cambiar el orden también cambia las conexiones que alcanzas a ver.',
    ],

    reorganize: [
      'Me acomodo un poco… quedarse quieto tanto rato le quita vida a esto.',
      'Cambiando de postura; a veces mover las piezas revela otras conexiones.',
      'Reorganizando la constelación mientras no estás sosteniendo ningún nodo.',
      'Un pequeño respiro y nuevo equilibrio… así se sienten los sistemas que evolucionan.',
      'Las ideas rara vez se quedan en el mismo sitio demasiado tiempo.',
      'Probando otra geometría; si algún hexágono te llama la atención, solo acerca el cursor y me quedo quieto.',
    ],

    stress: [
      '¡Ey, más despacio! Demasiados saltos a la vez… nos estás estresando.',
      'Espera, espera… uno por uno, que así nos mareamos todos.',
      'Demasiados cambios de contexto en tres segundos. Necesitamos aire.',
      '¡Calma! Así es como se satura un servidor en producción… déjame respirar.',
      'Uf, demasiados estímulos juntos… nos separamos un momento hasta que baje el pulso.',
      '¡Alto ahí! El multitarea extremo también estresa a los hexágonos.',
    ],

    stressRecover: [
      'Uf… ya pasó. Pulso estable otra vez.',
      'Listo, volvemos a la normalidad… más despacio esta vez.',
      'Respiración normal restaurada. Ahora sí, ¿cuál querías mirar con calma?',
      'Ya bajó el estrés… volvemos a acercarnos poco a poco.',
    ],
  };

  /* ========================================================================
   * 3. Datos base (Perfil, Habilidades, Contactos) + Carga JSON en vivo
   * ======================================================================== */
  const SKILL_NODES = [
    {
      id: 'skill-backend',
      kind: 'skill',
      thoughtKey: 'skill:backend',
      kicker: 'Enfoque 1',
      title: 'Backend',
      sub: 'Node · Java · Python',
      size: 112,
      ring: 1,
      drawerEyebrow: 'Enfoque principal · Desarrollo Backend',
      drawerDesc:
        'Diseño y desarrollo de APIs REST, servicios escalables y arquitecturas limpias/hexagonales con lenguajes de entorno empresarial y bases de datos relacionales.',
      tags: ['TypeScript', 'Node.js', 'Java', 'Python (Django)', 'C# (.NET)', 'PHP (Laravel)', 'PostgreSQL', 'Express', 'Arquitectura Hexagonal', 'Nx'],
    },
    {
      id: 'skill-infra',
      kind: 'skill',
      thoughtKey: 'skill:infra',
      kicker: 'Enfoque 2',
      title: 'Infra & k3s',
      sub: 'Contenedores · Redes',
      size: 110,
      ring: 1,
      drawerEyebrow: 'Segundo enfoque · Infraestructura',
      drawerDesc:
        'Clústeres k3s livianos sin operadores pesados, redes segmentadas con WireGuard/Headscale, túneles Cloudflare sin puertos públicos y almacenamiento S3.',
      tags: ['Kubernetes / k3s', 'Podman', 'Docker', 'Headscale / Tailscale', 'Cloudflare Tunnel', 'WireGuard', 'CloudNativePG', 'Garage (S3)', 'Linux / Shell'],
    },
    {
      id: 'skill-dx',
      kind: 'skill',
      thoughtKey: 'skill:dx',
      kicker: 'Enfoque 2',
      title: 'DX & CLI',
      sub: 'Templates · IA guiada',
      size: 108,
      ring: 1,
      drawerEyebrow: 'Segundo enfoque · Developer Experience',
      drawerDesc:
        'Herramientas de terminal (TUI), templates probados, skills donde la IA pregunta antes de actuar, enfoque modular en monorepos y documentación reproducible.',
      tags: ['Ink TUI', 'CLI Tools', 'Git Plugins', 'Templates', 'Skills IA', 'GitHub Actions', 'Lit', 'Astro'],
    },
    {
      id: 'skill-realtime',
      kind: 'skill',
      thoughtKey: 'skill:realtime',
      kicker: 'Área',
      title: 'Tiempo Real',
      sub: 'WebRTC · Sockets',
      size: 100,
      ring: 1,
      drawerEyebrow: 'Comunicaciones e Integraciones',
      drawerDesc:
        'Módulos de señalización WebRTC, mensajería con WebSockets y MQTT, Web Workers, notificaciones Push y servicios de automatización.',
      tags: ['WebRTC', 'WebSockets', 'MQTT', 'Web Workers', 'Push Notifications', 'Bots / WhatsApp API'],
    },
    {
      id: 'skill-ai',
      kind: 'skill',
      thoughtKey: 'skill:ai',
      kicker: 'Área',
      title: 'IA & IoT',
      sub: 'Visión · Voz · C++',
      size: 100,
      ring: 1,
      drawerEyebrow: 'IA Práctica, Procesamiento y Hardware',
      drawerDesc:
        'Integración de visión por computador (MediaPipe), TensorFlow.js, transcripción y voz (Vosk), extracción de texto/NLP y prototipado con Arduino / C++.',
      tags: ['IA Guiada', 'MediaPipe', 'TensorFlow.js', 'Vosk', 'NLP', 'Arduino / C++', 'Rust / WASM'],
    },
  ];

  const CONTACT_NODES = [
    {
      id: 'contact-github',
      kind: 'contact',
      thoughtKey: 'contact:github',
      kicker: 'Código',
      title: 'GitHub',
      sub: '@Tsurematsu',
      size: 92,
      ring: 2,
      drawerEyebrow: 'Contacto · Código',
      drawerDesc: 'Repositorios públicos, herramientas CLI/TUI, organizaciones y actividad diaria.',
      primaryAction: { label: 'Abrir GitHub', url: 'https://github.com/Tsurematsu' },
    },
    {
      id: 'contact-linkedin',
      kind: 'contact',
      thoughtKey: 'contact:linkedin',
      kicker: 'Perfil',
      title: 'LinkedIn',
      sub: 'Conectar',
      size: 92,
      ring: 2,
      drawerEyebrow: 'Contacto · Profesional',
      drawerDesc: 'Trayectoria profesional, contacto directo y oportunidades en desarrollo Backend, Infraestructura o DX.',
      primaryAction: {
        label: 'Abrir LinkedIn',
        url: 'https://www.linkedin.com/in/jose-daniel-solano-garcia-751634246/',
      },
    },
    {
      id: 'contact-email',
      kind: 'contact',
      thoughtKey: 'contact:email',
      kicker: 'Directo',
      title: 'Correo',
      sub: 'Escribir',
      size: 92,
      ring: 2,
      drawerEyebrow: 'Contacto · Correo directo',
      drawerDesc: 'Puedes escribirme directamente a daniel120802@gmail.com para proyectos, consultoría o vacantes Backend / DX.',
      primaryAction: { label: 'Enviar correo', url: 'mailto:daniel120802@gmail.com' },
    },
  ];

  /* ========================================================================
   * 4. Motor de Pensamiento en Voz Alta (transparente y lejos del cursor)
   * ======================================================================== */
  const thoughtEl = document.getElementById('thought-stream');
  const thoughtCueEl = document.getElementById('thought-cue');
  const thoughtTextEl = document.getElementById('thought-text');

  const thoughtState = {
    x: window.innerWidth * 0.65,
    y: window.innerHeight * 0.72,
    tx: window.innerWidth * 0.65,
    ty: window.innerHeight * 0.72,
    recent: [],
    typingTimer: null,
    idleTimer: null,
    lastKey: null,
    lastSpokenAt: 0,
    chaseCount: 0,
    lastChaseAt: 0,
  };

  function chooseThought(key, vars = {}) {
    const pool = THOUGHT_DICTIONARY[key] || THOUGHT_DICTIONARY.idle;
    const candidates = pool.filter((item) => !thoughtState.recent.includes(item));
    const chosen = pick(candidates.length > 0 ? candidates : pool);

    thoughtState.recent.push(chosen);
    if (thoughtState.recent.length > 12) thoughtState.recent.shift();

    const prefix = key === 'chase' ? '' : pick(THOUGHT_PREFIXES);
    const rendered = interpolate(chosen, vars);
    if (prefix && rendered[0] && rendered[0] !== '¿' && rendered[0] !== '¡') {
      return prefix + rendered[0].toLowerCase() + rendered.slice(1);
    }
    return prefix + rendered;
  }

  function speakThought(key, vars = {}, cueLabel = 'pensando en voz alta', force = false) {
    const now = performance.now();
    if (!force && key === thoughtState.lastKey && now - thoughtState.lastSpokenAt < 4200) {
      return;
    }
    if (!force && now - thoughtState.lastSpokenAt < 950) {
      return;
    }

    thoughtState.lastKey = key;
    thoughtState.lastSpokenAt = now;

    if (thoughtState.typingTimer) {
      clearTimeout(thoughtState.typingTimer);
      thoughtState.typingTimer = null;
    }

    const fullText = chooseThought(key, vars);
    if (thoughtCueEl) thoughtCueEl.textContent = cueLabel;

    let idx = 0;
    function step() {
      if (!thoughtTextEl) return;
      idx += 1;
      const slice = fullText.slice(0, idx);
      thoughtTextEl.innerHTML = `${escapeHtml(slice)}<span class="thought-stream__cursor" aria-hidden="true"></span>`;

      if (idx < fullText.length) {
        const ch = fullText[idx - 1];
        let delay = rand(18, 42);
        if (ch === ',' || ch === ';') delay = rand(140, 230);
        else if (ch === '.' || ch === '?' || ch === '…' || ch === ':') delay = rand(220, 340);
        thoughtState.typingTimer = setTimeout(step, delay);
      }
    }
    step();
  }

  function scheduleIdleThought() {
    if (thoughtState.idleTimer) clearInterval(thoughtState.idleTimer);
    thoughtState.idleTimer = setInterval(() => {
      const now = performance.now();
      if (!hoveredNode && now - thoughtState.lastSpokenAt > 7800) {
        speakThought('idle', {}, 'divagando en voz alta', true);
      } else if (hoveredNode && now - thoughtState.lastSpokenAt > 6800) {
        speakForNode(hoveredNode, true);
      }
    }, 2600);
  }

  function speakForNode(node, force = false) {
    if (!node) return;
    if (node.kind === 'core') {
      speakThought('core', {}, 'sobre el núcleo', force);
    } else if (node.kind === 'skill') {
      speakThought(node.thoughtKey, {}, `cuestionando · ${node.title.toLowerCase()}`, force);
    } else if (node.kind === 'project') {
      if (node.isPlaceholder) {
        speakThought('project-placeholder', {}, 'esperando proyectos', force);
      } else {
        const toolsList = (node.project.Tools || []).slice(0, 3).join(', ');
        speakThought(
          'project',
          {
            title: node.project.title || node.project.repo,
            owner: node.project.owner || 'Tsurematsu',
            tools: toolsList || 'su stack',
            tool0: (node.project.Tools && node.project.Tools[0]) || 'esta herramienta',
            descripcion: node.project.descripcion,
          },
          `pensando en · ${node.title}`,
          force
        );
      }
    } else if (node.kind === 'org') {
      const hasDash = Boolean(node.org.has_dashboard && node.org.dashboard_url);
      speakThought(
        'org',
        {
          name: node.org.name || node.org.login,
          login: node.org.login,
          repos: node.org.public_repos ?? 0,
          dashboard_note: hasDash
            ? 'Ya tiene su propio dashboard publicado.'
            : 'Todavía espera su dashboard de presentación general.',
        },
        `observando · ${node.org.login}`,
        force
      );
    } else if (node.kind === 'contact') {
      speakThought(node.thoughtKey, {}, `contacto · ${node.title.toLowerCase()}`, force);
    }
  }

  /* ========================================================================
   * 5. Escenario Hexagonal, Física Orgánica y Sinapsis en Canvas
   * ======================================================================== */
  const stageEl = document.getElementById('living-stage');
  const canvas = document.getElementById('synapse-canvas');
  const ctx = canvas?.getContext('2d');
  const hexLayer = document.getElementById('hex-layer');
  const recenterBtn = document.getElementById('living-recenter');

  const drawerEl = document.getElementById('node-drawer');
  const drawerEyebrow = document.getElementById('drawer-eyebrow');
  const drawerTitle = document.getElementById('drawer-title');
  const drawerBody = document.getElementById('drawer-body');
  const drawerActions = document.getElementById('drawer-actions');
  const drawerClose = document.getElementById('drawer-close');

  const pointer = {
    x: window.innerWidth * 0.25,
    y: window.innerHeight * 0.28,
    active: false,
  };

  let nodes = [];
  let edges = [];
  let pulses = [];
  let ambientHexes = [];
  let neuralParticles = [];
  let hoveredNode = null;
  let selectedNode = null;
  let autoReorgTimer = null;
  let harmonyInnerEdges = [];
  let harmonyOuterMap = new Map();
  let harmonyStep = 0;

  const stressState = {
    hops: [],
    lastNodeId: null,
    level: 0,
    activeUntil: 0,
    cooldownUntil: 0,
    wasStressed: false,
  };

  function triggerStress(now) {
    stressState.hops = [];
    stressState.level = 1;
    stressState.activeUntil = now + rand(4200, 5600);
    stressState.cooldownUntil = stressState.activeUntil + 3200;
    stressState.wasStressed = true;
    stageEl?.classList.add('is-stressed');

    for (let i = 0; i < 12; i += 1) {
      if (edges.length === 0) break;
      const edge = pick(edges);
      pulses.push({
        edge,
        t: rand(0, 0.25),
        speed: rand(0.02, 0.036),
        reverse: Math.random() > 0.5,
        color: '#e11d48',
        halo: 'rgba(225, 29, 72, 0.25)',
        radius: 3.3,
      });
    }

    speakThought('stress', {}, 'pulso alterado · estrés', true);
  }

  function recordNodeHop(node) {
    const now = performance.now();
    if (node.id === stressState.lastNodeId) return false;
    stressState.lastNodeId = node.id;

    if (now < stressState.activeUntil) return true;
    if (now < stressState.cooldownUntil) return false;

    stressState.hops = stressState.hops.filter((t) => now - t <= 3200);
    stressState.hops.push(now);

    if (stressState.hops.length >= 5) {
      triggerStress(now);
      return true;
    }
    return false;
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbientHexes() {
    ambientHexes = Array.from({ length: 16 }, () => ({
      x: rand(0, window.innerWidth),
      y: rand(54, window.innerHeight - 40),
      r: rand(16, 44),
      vx: rand(-0.14, 0.14),
      vy: rand(-0.12, 0.12),
      rot: rand(0, Math.PI * 2),
      vrot: rand(-0.0018, 0.0018),
      alpha: rand(0.035, 0.085),
    }));
  }

  function initNeuralParticles() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const count = clamp(Math.round((w * h) / 22000), 26, 62);
    neuralParticles = Array.from({ length: count }, () => {
      const z = rand(0.35, 1.0);
      return {
        x: rand(0, w),
        y: rand(54, h),
        z,
        vx: rand(-0.22, 0.22) * z,
        vy: rand(-0.18, 0.18) * z,
        r: (1.15 + z * 1.45),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.8, 2.1),
        fire: 0,
      };
    });
  }

  function drawSpatialNeurons(t, w, h, sLevel, isHarmony) {
    const speedMult = isHarmony ? 0.72 : 1 + sLevel * 1.9;
    const linkRadius = 138;
    const pxNorm = pointer.active ? (pointer.x / Math.max(w, 1) - 0.5) : 0;
    const pyNorm = pointer.active ? (pointer.y / Math.max(h, 1) - 0.5) : 0;

    // Color base de las neuronas espaciales anclado a modo claro según estado
    const rgb = isHarmony
      ? '16, 185, 129'
      : sLevel > 0.15
        ? '225, 29, 72'
        : '37, 99, 175';

    // Disparo sináptico aleatorio de neuronas espaciales
    const fireChance = sLevel > 0.15 ? 0.12 : isHarmony ? 0.045 : 0.03;
    if (neuralParticles.length > 0 && Math.random() < fireChance) {
      pick(neuralParticles).fire = 1;
    }

    // Actualizar posiciones con profundidad espacial y ligero paralaje del cursor
    for (let i = 0; i < neuralParticles.length; i += 1) {
      const p = neuralParticles[i];
      p.x += p.vx * speedMult;
      p.y += p.vy * speedMult;

      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;
      if (p.y < 34) p.y = h + 16;
      if (p.y > h + 20) p.y = 38;

      if (p.fire > 0) {
        p.fire *= 0.94;
        if (p.fire < 0.02) p.fire = 0;
      }

      p.rx = p.x - pxNorm * 22 * p.z;
      p.ry = p.y - pyNorm * 18 * p.z;
    }

    // Filamentos dendríticos entre neuronas cercanas
    for (let i = 0; i < neuralParticles.length; i += 1) {
      const a = neuralParticles[i];
      for (let j = i + 1; j < neuralParticles.length; j += 1) {
        const b = neuralParticles[j];
        const dx = a.rx - b.rx;
        const dy = a.ry - b.ry;
        const dist = Math.hypot(dx, dy);
        if (dist > linkRadius) continue;

        const depth = (a.z + b.z) * 0.5;
        const fireBoost = Math.max(a.fire, b.fire) * 0.24;
        const alpha = (1 - dist / linkRadius) * (0.14 * depth + fireBoost);

        ctx.beginPath();
        ctx.moveTo(a.rx, a.ry);
        ctx.lineTo(b.rx, b.ry);
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.75 + depth * 0.45 + Math.max(a.fire, b.fire) * 0.6;
        ctx.stroke();
      }
    }

    // Somas neuronales con brillo respiratorio y destello al disparar
    for (let i = 0; i < neuralParticles.length; i += 1) {
      const p = neuralParticles[i];
      const twinkle = 0.55 + 0.45 * Math.sin(t * p.speed + p.phase);
      const baseAlpha = (0.16 + p.z * 0.24) * twinkle + p.fire * 0.45;
      const radius = p.r + p.fire * 1.4;

      if (p.fire > 0.08 || p.z > 0.72) {
        ctx.beginPath();
        ctx.arc(p.rx, p.ry, radius * (2.6 + p.fire * 1.8), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${(baseAlpha * 0.24).toFixed(3)})`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(p.rx, p.ry, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${clamp(baseAlpha, 0.08, 0.85).toFixed(3)})`;
      ctx.fill();
    }
  }

  function layoutConstellation(randomizeJitter = false, shuffleOrder = false) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const minDim = Math.min(w, h - 90);
    const scale = clamp(minDim / 780, 0.62, 1.12);

    const rawRing1 = nodes.filter((n) => n.ring === 1);
    const rawRing2 = nodes.filter((n) => n.ring === 2);
    const ring1 = shuffleOrder ? shuffle(rawRing1) : rawRing1;
    const ring2 = shuffleOrder ? shuffle(rawRing2) : rawRing2;

    const core = nodes.find((n) => n.kind === 'core');
    if (core) {
      core.homeX = cx;
      core.homeY = cy;
      if (core.x === undefined) {
        core.x = cx;
        core.y = cy;
      }
    }

    const r1x = Math.min(w * 0.24, 215 * scale);
    const r1y = Math.min((h - 140) * 0.25, 175 * scale);
    const r1Offset = shuffleOrder
      ? rand(0, Math.PI * 2)
      : randomizeJitter
        ? rand(-0.35, 0.35)
        : -Math.PI / 2;

    ring1.forEach((node, i) => {
      const angle = r1Offset + (i / ring1.length) * Math.PI * 2 + rand(-0.08, 0.08);
      const jitter = rand(0.93, 1.07);
      node.homeX = clamp(cx + Math.cos(angle) * r1x * jitter, 76, w - 76);
      node.homeY = clamp(cy + Math.sin(angle) * r1y * jitter, 110, h - 95);
      if (node.x === undefined) {
        node.x = node.homeX;
        node.y = node.homeY;
      }
    });

    const r2x = Math.min(w * 0.41, 395 * scale);
    const r2y = Math.min((h - 135) * 0.39, 295 * scale);
    const r2Offset = shuffleOrder
      ? rand(0, Math.PI * 2)
      : randomizeJitter
        ? rand(-0.4, 0.4)
        : -Math.PI / 2 + Math.PI / Math.max(ring2.length, 4);

    ring2.forEach((node, i) => {
      const angle = r2Offset + (i / Math.max(ring2.length, 1)) * Math.PI * 2 + rand(-0.07, 0.07);
      const jitter = rand(0.92, 1.06);
      node.homeX = clamp(cx + Math.cos(angle) * r2x * jitter, 74, w - 74);
      node.homeY = clamp(cy + Math.sin(angle) * r2y * jitter, 108, h - 92);
      if (node.x === undefined) {
        node.x = node.homeX;
        node.y = node.homeY;
      }
    });
  }

  function scheduleAutoReorganize(customDelayMs = null) {
    if (autoReorgTimer) {
      clearTimeout(autoReorgTimer);
      autoReorgTimer = null;
    }
    const waitMs = customDelayMs !== null ? customDelayMs : rand(12000, 24000);
    autoReorgTimer = setTimeout(() => {
      if (hoveredNode || selectedNode || document.hidden || stressState.level > 0.05) {
        // Si el cursor está sobre un hexágono, hay panel abierto o está estresado, pospone suavemente
        scheduleAutoReorganize(rand(3500, 6000));
        return;
      }

      layoutConstellation(true, true);
      buildEdges();
      for (let i = 0; i < 4; i += 1) spawnPulse();

      if (performance.now() - thoughtState.lastSpokenAt > 3500) {
        speakThought('reorganize', {}, 'reorganizando el pulso', true);
      }

      scheduleAutoReorganize();
    }, waitMs);
  }

  function buildEdges() {
    edges = [];
    harmonyInnerEdges = [];
    harmonyOuterMap = new Map();
    const core = nodes.find((n) => n.kind === 'core');
    const ring1 = nodes.filter((n) => n.ring === 1);
    const ring2 = nodes.filter((n) => n.ring === 2);

    if (core) {
      ring1.forEach((n) => edges.push({ a: core, b: n, strength: 0.72 }));
    }

    // Conexiones orgánicas entre vecinos del anillo interior
    for (let i = 0; i < ring1.length; i += 1) {
      edges.push({ a: ring1[i], b: ring1[(i + 1) % ring1.length], strength: 0.35 });
    }

    // Cada nodo exterior se conecta al nodo del anillo 1 más cercano y a su vecino
    ring2.forEach((outer, idx) => {
      let nearest = ring1[0];
      let bestDist = Infinity;
      ring1.forEach((inner) => {
        const d = Math.hypot(outer.homeX - inner.homeX, outer.homeY - inner.homeY);
        if (d < bestDist) {
          bestDist = d;
          nearest = inner;
        }
      });
      if (nearest) edges.push({ a: nearest, b: outer, strength: 0.55 });
      if (ring2.length > 2) {
        edges.push({ a: outer, b: ring2[(idx + 1) % ring2.length], strength: 0.24 });
      }
    });
  }

  function layoutHarmony(centerNode) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const drawerOffset = w > 980 ? 185 : 0;
    const cx = (w - drawerOffset * 2) * 0.5;
    const cy = h * 0.52;
    const usableW = w - drawerOffset * 2;
    const minDim = Math.min(usableW, h - 100);
    const scale = clamp(minDim / 740, 0.58, 1.05);

    centerNode.homeX = cx;
    centerNode.homeY = cy;

    const others = nodes.filter((n) => n !== centerNode);
    const innerCount = Math.min(6, others.length);
    const inner = others.slice(0, innerCount);
    const outer = others.slice(innerCount);

    const r1 = Math.min(usableW * 0.25, 200 * scale);
    const r2 = Math.min(usableW * 0.43, 345 * scale);

    inner.forEach((node, i) => {
      const angle = -Math.PI / 2 + (i / inner.length) * Math.PI * 2;
      node.homeX = clamp(cx + Math.cos(angle) * r1, 74, w - (w > 980 ? 410 : 74));
      node.homeY = clamp(cy + Math.sin(angle) * r1 * 0.88, 108, h - 92);
    });

    outer.forEach((node, i) => {
      const angle = -Math.PI / 2 + Math.PI / Math.max(outer.length, 1) + (i / Math.max(outer.length, 1)) * Math.PI * 2;
      node.homeX = clamp(cx + Math.cos(angle) * r2, 74, w - (w > 980 ? 410 : 74));
      node.homeY = clamp(cy + Math.sin(angle) * r2 * 0.84, 108, h - 92);
    });

    edges = [];
    harmonyInnerEdges = [];
    harmonyOuterMap = new Map();

    inner.forEach((node, i) => {
      const radialEdge = { a: centerNode, b: node, strength: 0.85, harmonyLayer: 1 };
      edges.push(radialEdge);
      harmonyInnerEdges.push(radialEdge);
      edges.push({ a: node, b: inner[(i + 1) % inner.length], strength: 0.42, harmonyLayer: 0 });
    });

    outer.forEach((node, i) => {
      let nearest = inner[0];
      let bestDist = Infinity;
      inner.forEach((inn) => {
        const d = Math.hypot(node.homeX - inn.homeX, node.homeY - inn.homeY);
        if (d < bestDist) {
          bestDist = d;
          nearest = inn;
        }
      });
      if (nearest) {
        const outEdge = { a: nearest, b: node, strength: 0.65, harmonyLayer: 2 };
        edges.push(outEdge);
        if (!harmonyOuterMap.has(nearest.id)) harmonyOuterMap.set(nearest.id, []);
        harmonyOuterMap.get(nearest.id).push(outEdge);
      }
      if (outer.length > 2) {
        edges.push({ a: node, b: outer[(i + 1) % outer.length], strength: 0.28, harmonyLayer: 0 });
      }
    });
  }

  function spawnPulse(fromEdge = null, opts = {}) {
    if (edges.length === 0) return;
    const edge = fromEdge || pick(edges);
    const reverse = opts.reverse !== undefined ? opts.reverse : Math.random() > 0.5;
    pulses.push({
      edge,
      t: 0,
      speed: opts.speed || rand(0.007, 0.016),
      reverse,
      color: opts.color || edge.b.color || '#0f6cbd',
      halo: opts.halo || 'rgba(15, 108, 189, 0.16)',
      radius: opts.radius || 3,
      cascadeToOuter: Boolean(opts.cascadeToOuter),
    });
  }

  function openDrawer(node) {
    if (!drawerEl || !drawerTitle || !drawerEyebrow || !drawerBody || !drawerActions) return;
    selectedNode = node;
    nodes.forEach((n) => n.el?.classList.toggle('is-active', n === node));

    // Entrar en modo armonía: calma cualquier estrés y lleva el nodo seleccionado al centro
    stressState.level = 0;
    stressState.activeUntil = 0;
    stressState.wasStressed = false;
    stageEl?.classList.remove('is-stressed');
    stageEl?.classList.add('is-harmony');

    pulses = [];
    harmonyStep = 0;
    layoutHarmony(node);

    // Primera oleada armónica sincronizada en verde saliendo desde el centro
    harmonyInnerEdges.forEach((edge, idx) => {
      setTimeout(() => {
        if (selectedNode !== node) return;
        spawnPulse(edge, {
          reverse: false,
          speed: 0.015,
          color: '#10b981',
          halo: 'rgba(16, 185, 129, 0.26)',
          radius: 3.4,
          cascadeToOuter: true,
        });
      }, idx * 120);
    });

    drawerEyebrow.textContent = node.drawerEyebrow || node.kicker || 'Nodo';
    drawerTitle.textContent = node.title;
    drawerBody.innerHTML = '';
    drawerActions.innerHTML = '';

    if (node.kind === 'core') {
      drawerBody.innerHTML = `
        <p><strong>Desarrollador Backend · Infraestructura &amp; Developer Experience (DX)</strong></p>
        <p>Construyo APIs, servicios escalables y arquitecturas limpias y portables con <strong>TypeScript / Node.js, Java, Python, C# y PostgreSQL</strong>, complementado con plataformas <strong>k3s</strong>, contenedores y flujos sin fricción para equipos.</p>
        <div class="drawer-tags">
          <span class="drawer-tag">Backend Empresarial</span>
          <span class="drawer-tag">Arquitectura Hexagonal</span>
          <span class="drawer-tag">k3s &amp; Contenedores</span>
          <span class="drawer-tag">Developer Experience</span>
        </div>
      `;
      drawerActions.innerHTML = `
        <a class="drawer-btn drawer-btn--primary" href="./index.html">Ver perfil completo (Diseño 1)</a>
        <a class="drawer-btn" href="https://github.com/Tsurematsu" target="_blank" rel="noopener">GitHub</a>
      `;
    } else if (node.kind === 'skill') {
      const tagsHtml = (node.tags || [])
        .map((t) => `<span class="drawer-tag">${escapeHtml(t)}</span>`)
        .join('');
      drawerBody.innerHTML = `
        <p>${escapeHtml(node.drawerDesc)}</p>
        <div class="drawer-tags">${tagsHtml}</div>
      `;
      drawerActions.innerHTML = `
        <a class="drawer-btn drawer-btn--primary" href="./index.html#habilidades">Ver detalle en Diseño 1</a>
      `;
    } else if (node.kind === 'project') {
      if (node.isPlaceholder) {
        drawerBody.innerHTML = `
          <p>Este nodo refleja automáticamente los repositorios públicos con GitHub Pages que incluyan un archivo <code>portfolio.json</code> válido:</p>
          <pre class="drawer-code">{
  "descripcion": "Qué resuelve el proyecto",
  "imagenTarget": "./preview.png",
  "Tools": ["TypeScript", "k3s"]
}</pre>
        `;
        drawerActions.innerHTML = `
          <a class="drawer-btn drawer-btn--primary" href="./projects.json" target="_blank" rel="noopener">Ver projects.json</a>
        `;
      } else {
        const p = node.project;
        const tagsHtml = (p.Tools || [])
          .map((t) => `<span class="drawer-tag">${escapeHtml(t)}</span>`)
          .join('');
        drawerBody.innerHTML = `
          <img class="drawer-cover" src="${escapeHtml(p.imagenTarget)}" alt="${escapeHtml(p.title)}" />
          <p>${escapeHtml(p.descripcion)}</p>
          <div class="drawer-tags">${tagsHtml}</div>
        `;
        drawerActions.innerHTML = `
          <a class="drawer-btn drawer-btn--primary" href="${escapeHtml(p.pages_url)}" target="_blank" rel="noopener">Abrir presentación</a>
          <a class="drawer-btn" href="${escapeHtml(p.repo_url)}" target="_blank" rel="noopener">Repositorio</a>
        `;
      }
    } else if (node.kind === 'org') {
      const o = node.org;
      const hasDash = Boolean(o.has_dashboard && o.dashboard_url);
      drawerBody.innerHTML = `
        <p>${escapeHtml(o.description || 'Organización pública sincronizada diariamente desde docs/organizations.json.')}</p>
        <div class="drawer-tags">
          <span class="drawer-tag">${Number(o.public_repos || 0)} repos públicos</span>
          <span class="drawer-tag">${hasDash ? 'Dashboard activo' : 'Sin dashboard aún'}</span>
        </div>
      `;
      drawerActions.innerHTML = hasDash
        ? `<a class="drawer-btn drawer-btn--primary" href="${escapeHtml(o.dashboard_url)}" target="_blank" rel="noopener">Abrir dashboard</a>
           <a class="drawer-btn" href="${escapeHtml(o.html_url)}" target="_blank" rel="noopener">Ver en GitHub</a>`
        : `<a class="drawer-btn drawer-btn--primary" href="${escapeHtml(o.html_url)}" target="_blank" rel="noopener">Ver en GitHub</a>`;
    } else if (node.kind === 'contact') {
      drawerBody.innerHTML = `<p>${escapeHtml(node.drawerDesc)}</p>`;
      drawerActions.innerHTML = `
        <a class="drawer-btn drawer-btn--primary" href="${escapeHtml(node.primaryAction.url)}" target="_blank" rel="noopener">${escapeHtml(node.primaryAction.label)}</a>
      `;
    }

    drawerEl.classList.add('is-open');
    drawerEl.setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    if (!drawerEl) return;
    const wasSelected = Boolean(selectedNode);
    drawerEl.classList.remove('is-open');
    drawerEl.setAttribute('aria-hidden', 'true');
    selectedNode = null;
    nodes.forEach((n) => n.el?.classList.remove('is-active'));
    stageEl?.classList.remove('is-harmony');

    if (wasSelected) {
      pulses = [];
      layoutConstellation(false, false);
      buildEdges();
      scheduleAutoReorganize();
    }
  }

  drawerClose?.addEventListener('click', closeDrawer);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  function renderHexNodes() {
    if (!hexLayer) return;
    hexLayer.innerHTML = '';

    nodes.forEach((node) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hex-node hex-node--${node.kind}`;
      btn.setAttribute('aria-label', `${node.title} — ${node.kicker || node.kind}`);

      const sizeFactor = window.innerWidth <= 720 ? 0.78 : 1;
      const computedSize = Math.round((node.size || 104) * sizeFactor);
      btn.style.setProperty('--hex-size', `${computedSize}px`);
      btn.style.setProperty('--beat-duration', `${rand(2.15, 3.65).toFixed(2)}s`);
      btn.style.setProperty('--beat-delay', `${rand(-3.2, 0).toFixed(2)}s`);

      if (node.kind === 'core') {
        btn.innerHTML = `
          <span class="hex-shell">
            <span class="hex-aura" aria-hidden="true"></span>
            <span class="hex-border" aria-hidden="true"></span>
            <span class="hex-body hex-body--core">
              <img class="hex-core-photo" src="./assets/profile.jpg" alt="Jose Daniel Solano" width="62" height="62" />
              <span class="hex-title">Jose Daniel</span>
              <span class="hex-sub">Backend · DX</span>
            </span>
          </span>
        `;
      } else if (node.kind === 'org' && node.org?.avatar_url) {
        const sep = node.org.avatar_url.includes('?') ? '&' : '?';
        btn.innerHTML = `
          <span class="hex-shell">
            <span class="hex-aura" aria-hidden="true"></span>
            <span class="hex-border" aria-hidden="true"></span>
            <span class="hex-body">
              <img class="hex-avatar" src="${escapeHtml(node.org.avatar_url + sep + 's=64')}" alt="" width="24" height="24" />
              <span class="hex-title">${escapeHtml(node.title)}</span>
              <span class="hex-sub">${escapeHtml(node.sub)}</span>
            </span>
          </span>
        `;
      } else {
        btn.innerHTML = `
          <span class="hex-shell">
            <span class="hex-aura" aria-hidden="true"></span>
            <span class="hex-border" aria-hidden="true"></span>
            <span class="hex-body">
              <span class="hex-kicker">${escapeHtml(node.kicker || '')}</span>
              <span class="hex-title">${escapeHtml(node.title)}</span>
              ${node.sub ? `<span class="hex-sub">${escapeHtml(node.sub)}</span>` : ''}
            </span>
          </span>
        `;
      }

      btn.addEventListener('mouseenter', () => {
        hoveredNode = node;
        const stressedNow = recordNodeHop(node);
        if (!stressedNow) {
          speakForNode(node);
        }
        // Lanza impulsos sinápticos en las aristas conectadas a este nodo
        edges
          .filter((e) => e.a === node || e.b === node)
          .slice(0, 3)
          .forEach((e) => spawnPulse(e));
      });

      btn.addEventListener('mouseleave', () => {
        if (hoveredNode === node) hoveredNode = null;
      });

      btn.addEventListener('focus', () => {
        hoveredNode = node;
        speakForNode(node);
      });

      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        openDrawer(node);
        speakForNode(node, true);
      });

      node.el = btn;
      hexLayer.appendChild(btn);
    });
  }

  /* ========================================================================
   * 6. Bucle de animación (Hexágonos vivos + Sinapsis + Cuadro que huye)
   * ======================================================================== */
  function drawAmbientHex(h) {
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(h.rot);
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = Math.cos(a) * h.r;
      const py = Math.sin(a) * h.r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = `rgba(15, 108, 189, ${h.alpha})`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function updateThoughtPosition() {
    if (!thoughtEl) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const rect = thoughtEl.getBoundingClientRect();
    const boxW = rect.width || 320;
    const boxH = rect.height || 86;

    const padX = 28;
    const padTop = 74;
    const padBottom = 56;
    const rightLimit = drawerEl?.classList.contains('is-open')
      ? Math.max(padX, w - boxW - 404)
      : Math.max(padX, w - boxW - padX);

    // Cuadrante opuesto al cursor
    const targetX = pointer.x < w * 0.5 ? rightLimit : padX;
    const targetY = pointer.y < h * 0.5 ? h - boxH - padBottom : padTop;

    thoughtState.tx = clamp(targetX, padX, Math.max(padX, rightLimit));
    thoughtState.ty = clamp(targetY, padTop, Math.max(padTop, h - boxH - padBottom));

    // Si el cursor igual se acerca al cuadro de pensamiento, lo repele al lado contrario
    const centerX = thoughtState.x + boxW * 0.5;
    const centerY = thoughtState.y + boxH * 0.5;
    const distToPointer = Math.hypot(pointer.x - centerX, pointer.y - centerY);

    if (pointer.active && distToPointer < 230) {
      const dx = centerX - pointer.x;
      const dy = centerY - pointer.y;
      const push = (230 - distToPointer) * 0.85;
      const norm = Math.max(distToPointer, 1);
      thoughtState.tx = clamp(
        thoughtState.tx + (dx / norm) * push,
        padX,
        Math.max(padX, rightLimit)
      );
      thoughtState.ty = clamp(
        thoughtState.ty + (dy / norm) * push,
        padTop,
        Math.max(padTop, h - boxH - padBottom)
      );

      const now = performance.now();
      if (distToPointer < 155 && now - thoughtState.lastChaseAt > 2600) {
        thoughtState.lastChaseAt = now;
        thoughtState.chaseCount += 1;
        if (!hoveredNode && thoughtState.chaseCount >= 1) {
          speakThought('chase', {}, 'guardando distancia', true);
        }
      }
    }

    thoughtState.x += (thoughtState.tx - thoughtState.x) * 0.065;
    thoughtState.y += (thoughtState.ty - thoughtState.y) * 0.065;
    thoughtEl.style.transform = `translate3d(${thoughtState.x.toFixed(1)}px, ${thoughtState.y.toFixed(1)}px, 0)`;
  }

  let frame = 0;
  function tick(time) {
    frame += 1;
    const t = time * 0.001;
    const w = window.innerWidth;
    const h = window.innerHeight;

    const now = performance.now();
    if (now < stressState.activeUntil) {
      stressState.level = 1;
    } else if (stressState.level > 0) {
      stressState.level *= 0.945;
      if (stressState.level < 0.03) {
        stressState.level = 0;
        if (stressState.wasStressed) {
          stressState.wasStressed = false;
          stageEl?.classList.remove('is-stressed');
          speakThought('stressRecover', {}, 'volviendo a la calma', true);
        }
      }
    }
    const sLevel = stressState.level;
    const isHarmony = Boolean(selectedNode);
    const cx = w * 0.5;
    const cy = h * 0.52;

    // 1. Física de nodos hexagonales
    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      // Respiración / deriva orgánica (en armonía se sincroniza suavemente)
      const driftScale = isHarmony ? (n === selectedNode ? 0 : 0.22) : 1;
      const driftX = Math.sin(t * (isHarmony ? 0.7 : n.driftSpeedX) + n.phaseX) * n.driftAmp * driftScale;
      const driftY = Math.cos(t * (isHarmony ? 0.7 : n.driftSpeedY) + n.phaseY) * n.driftAmp * driftScale;

      let goalX = n.homeX + driftX;
      let goalY = n.homeY + driftY;

      // En estrés, los nodos se separan radialmente del centro buscando espacio
      if (!isHarmony && sLevel > 0.01 && n.kind !== 'core') {
        const odx = n.homeX - cx;
        const ody = n.homeY - cy;
        const odist = Math.hypot(odx, ody) || 1;
        const spread = (n.ring === 1 ? 82 : 110) * sLevel;
        goalX += (odx / odist) * spread;
        goalY += (ody / odist) * spread;
      }

      // Respuesta viva al cursor: en calma atrae, en estrés repele, en armonía respeta la simetría
      if (pointer.active && !isHarmony) {
        const dx = pointer.x - n.x;
        const dy = pointer.y - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < 290) {
          if (sLevel > 0.15) {
            const flee = (1 - dist / 290) * 68 * sLevel;
            goalX -= (dx / dist) * flee;
            goalY -= (dy / dist) * flee;
          } else {
            const factor = (1 - dist / 290) * (n.kind === 'core' ? 10 : 22);
            goalX += (dx / dist) * factor;
            goalY += (dy / dist) * factor;
          }
        }
      }

      // Anticolisión suave entre hexágonos (se amplifica durante el estrés para separarse entre sí)
      for (let j = 0; j < nodes.length; j += 1) {
        if (i === j) continue;
        const other = nodes[j];
        const rx = n.x - other.x;
        const ry = n.y - other.y;
        const dist = Math.hypot(rx, ry) || 1;
        const baseSpace = ((n.size + other.size) * 0.54) * (w <= 720 ? 0.78 : 1);
        const minSpace = baseSpace * (1 + 0.58 * sLevel);
        if (dist < minSpace) {
          const push = (minSpace - dist) * (0.12 + 0.14 * sLevel);
          goalX += (rx / dist) * push;
          goalY += (ry / dist) * push;
        }
      }

      n.vx = (n.vx + (goalX - n.x) * (0.045 + 0.03 * sLevel)) * 0.82;
      n.vy = (n.vy + (goalY - n.y) * (0.045 + 0.03 * sLevel)) * 0.82;
      n.x = clamp(n.x + n.vx, 58, w - 58);
      n.y = clamp(n.y + n.vy, 92, h - 72);

      // Vibración rápida de estrés
      const vibX =
        sLevel > 0.02
          ? (Math.sin(t * 62 + n.phaseX * 7) + rand(-0.45, 0.45)) * 5.4 * sLevel
          : 0;
      const vibY =
        sLevel > 0.02
          ? (Math.cos(t * 58 + n.phaseY * 7) + rand(-0.45, 0.45)) * 5.4 * sLevel
          : 0;

      if (n.el) {
        n.el.style.transform = `translate3d(${(n.x + vibX).toFixed(1)}px, ${(n.y + vibY).toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
    }

    // 2. Canvas sináptico en modo claro
    if (ctx) {
      ctx.clearRect(0, 0, w, h);

      // Partículas de fondo tipo neuronas espaciales con profundidad y sinapsis
      drawSpatialNeurons(t, w, h, sLevel, isHarmony);

      // Micro-hexágonos de fondo flotando
      ambientHexes.forEach((ah) => {
        ah.x += ah.vx;
        ah.y += ah.vy;
        ah.rot += ah.vrot;
        if (ah.x < -50) ah.x = w + 50;
        if (ah.x > w + 50) ah.x = -50;
        if (ah.y < 30) ah.y = h - 20;
        if (ah.y > h - 20) ah.y = 30;
        drawAmbientHex(ah);
      });

      // Conexiones dinámicas entre hexágonos
      edges.forEach((e) => {
        const isHighlighted = hoveredNode && (e.a === hoveredNode || e.b === hoveredNode);
        const mx = (e.a.x + e.b.x) * 0.5;
        const my = (e.a.y + e.b.y) * 0.5;
        const pDist = pointer.active ? Math.hypot(pointer.x - mx, pointer.y - my) : 999;
        const proximityBoost = pDist < 220 ? (1 - pDist / 220) * 0.35 : 0;

        ctx.beginPath();
        ctx.moveTo(e.a.x, e.a.y);
        // Curva orgánica muy sutil (en armonía es casi recta y simétrica; en estrés vibra)
        const bend = isHarmony
          ? Math.sin(t * 0.65) * 2.5
          : Math.sin(t * (0.9 + sLevel * 14) + (e.a.phaseX || 0)) * (8 + sLevel * 9);
        ctx.quadraticCurveTo(mx + bend, my - bend, e.b.x, e.b.y);

        if (isHarmony) {
          const isRadial = e.harmonyLayer === 1 || e.harmonyLayer === 2;
          ctx.strokeStyle = isRadial
            ? 'rgba(16, 185, 129, 0.34)'
            : 'rgba(16, 185, 129, 0.16)';
          ctx.lineWidth = isRadial ? 1.45 : 1;
        } else if (sLevel > 0.15) {
          const stressAlpha = clamp(0.18 + sLevel * 0.34, 0.15, 0.55);
          ctx.strokeStyle = `rgba(225, 29, 72, ${stressAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.4;
        } else if (isHighlighted) {
          ctx.strokeStyle = 'rgba(15, 108, 189, 0.55)';
          ctx.lineWidth = 1.9;
        } else {
          const alpha = clamp(0.12 + e.strength * 0.16 + proximityBoost, 0.1, 0.48);
          ctx.strokeStyle = `rgba(30, 64, 118, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
        }
        ctx.stroke();
      });

      // Conexiones efímeras desde el cursor a los 2 nodos más cercanos
      if (pointer.active && !isHarmony) {
        const near = nodes
          .map((n) => ({ n, d: Math.hypot(pointer.x - n.x, pointer.y - n.y) }))
          .filter((item) => item.d < 210)
          .sort((a, b) => a.d - b.d)
          .slice(0, 2);

        near.forEach(({ n, d }) => {
          const alpha = (1 - d / 210) * 0.28;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(n.x, n.y);
          ctx.strokeStyle =
            sLevel > 0.15
              ? `rgba(225, 29, 72, ${(alpha * 1.2).toFixed(3)})`
              : `rgba(15, 108, 189, ${alpha.toFixed(3)})`;
          ctx.setLineDash([4, 5]);
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.setLineDash([]);
        });
      }

      // Generación de paquetes según estado:
      // 1) Armonía: danza ordenada en verde saliendo en rotación desde el nodo central
      if (isHarmony && harmonyInnerEdges.length > 0) {
        if (frame % 16 === 0 && pulses.length < 24) {
          const edge = harmonyInnerEdges[harmonyStep % harmonyInnerEdges.length];
          harmonyStep += 1;
          spawnPulse(edge, {
            reverse: false,
            speed: 0.015,
            color: '#10b981',
            halo: 'rgba(16, 185, 129, 0.26)',
            radius: 3.4,
            cascadeToOuter: true,
          });
        }
      } else if (sLevel > 0.15) {
        // 2) Estrés: ráfaga intensa de paquetes rojos muy frecuentes entre todos los nodos
        if (frame % 5 === 0 && pulses.length < 32) {
          const burst = sLevel > 0.6 ? 2 : 1;
          for (let k = 0; k < burst; k += 1) {
            spawnPulse(null, {
              speed: rand(0.02, 0.036),
              color: '#e11d48',
              halo: 'rgba(225, 29, 72, 0.26)',
              radius: 3.3,
            });
          }
        }
      } else if (frame % 48 === 0 && pulses.length < 10) {
        // 3) Normal: impulsos suaves periódicos
        spawnPulse();
      }

      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        p.t += p.speed;
        if (p.t >= 1) {
          // En armonía, cuando el paquete verde llega al anillo interior, continúa su danza hacia afuera
          if (p.cascadeToOuter && isHarmony) {
            const targetNode = p.reverse ? p.edge.a : p.edge.b;
            const nextEdges = harmonyOuterMap.get(targetNode.id) || [];
            nextEdges.forEach((outEdge) => {
              spawnPulse(outEdge, {
                reverse: false,
                speed: 0.015,
                color: '#059669',
                halo: 'rgba(16, 185, 129, 0.22)',
                radius: 3,
                cascadeToOuter: false,
              });
            });
          }
          pulses.splice(i, 1);
          continue;
        }
        const u = p.reverse ? 1 - p.t : p.t;
        const a = p.edge.a;
        const b = p.edge.b;
        const px = a.x + (b.x - a.x) * u;
        const py = a.y + (b.y - a.y) * u;

        ctx.beginPath();
        ctx.arc(px, py, p.radius || 3, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, (p.radius || 3) * 2.35, 0, Math.PI * 2);
        ctx.fillStyle = p.halo || 'rgba(15, 108, 189, 0.16)';
        ctx.fill();
      }
    }

    // 3. Mover cuadro de pensamiento lejos del cursor
    updateThoughtPosition();

    requestAnimationFrame(tick);
  }

  /* ========================================================================
   * 7. Eventos globales y arranque cargando JSONs
   * ======================================================================== */
  window.addEventListener('pointermove', (ev) => {
    pointer.x = ev.clientX;
    pointer.y = ev.clientY;
    pointer.active = true;
  });

  window.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  document.getElementById('living-stage')?.addEventListener('click', () => {
    if (selectedNode) closeDrawer();
  });

  document.querySelectorAll('[data-thought-zone]').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      const zone = el.dataset.thoughtZone;
      if (zone) speakThought(zone, {}, zone === 'switch' ? 'cambiando de vista' : 'navegación');
    });
  });

  recenterBtn?.addEventListener('click', () => {
    if (selectedNode) closeDrawer();
    layoutConstellation(true, true);
    buildEdges();
    for (let i = 0; i < 4; i += 1) spawnPulse();
    speakThought('recenter', {}, 'reordenando', true);
    scheduleAutoReorganize();
  });

  document.getElementById('design-switch-link')?.addEventListener('click', () => {
    try {
      localStorage.setItem('tsurematsu_portfolio_design_v1', 'design-1');
    } catch {
      // Ignore storage errors
    }
  });

  window.addEventListener('resize', () => {
    resizeCanvas();
    initNeuralParticles();
    if (selectedNode) {
      layoutHarmony(selectedNode);
    } else {
      layoutConstellation(false);
      buildEdges();
    }
  });

  function makeNode(config) {
    return {
      ...config,
      vx: 0,
      vy: 0,
      phaseX: rand(0, Math.PI * 2),
      phaseY: rand(0, Math.PI * 2),
      driftSpeedX: rand(0.42, 0.95),
      driftSpeedY: rand(0.38, 0.88),
      driftAmp: config.kind === 'core' ? 4 : rand(6, 13),
    };
  }

  async function bootstrap() {
    try {
      localStorage.setItem('tsurematsu_portfolio_design_v1', 'design-2');
    } catch {
      // Ignore storage errors
    }

    const [orgsRes, projectsRes] = await Promise.allSettled([
      fetch('./organizations.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)),
      fetch('./projects.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)),
    ]);

    const orgsData = orgsRes.status === 'fulfilled' && orgsRes.value ? orgsRes.value : { organizations: [] };
    const projectsData = projectsRes.status === 'fulfilled' && projectsRes.value ? projectsRes.value : { projects: [] };

    const orgs = Array.isArray(orgsData.organizations) ? orgsData.organizations : [];
    const projects = (Array.isArray(projectsData.projects) ? projectsData.projects : []).filter(
      (p) =>
        p &&
        typeof p.descripcion === 'string' &&
        p.descripcion.trim() &&
        typeof p.imagenTarget === 'string' &&
        p.imagenTarget.trim() &&
        Array.isArray(p.Tools) &&
        p.Tools.length > 0
    );

    nodes = [
      makeNode({
        id: 'core-profile',
        kind: 'core',
        title: 'Jose Daniel Solano',
        kicker: 'Núcleo',
        size: 146,
        ring: 0,
        color: '#0f6cbd',
        drawerEyebrow: 'Perfil · Núcleo del organismo',
      }),
      ...SKILL_NODES.map((s) => makeNode({ ...s, color: '#0284c7' })),
    ];

    orgs.forEach((org) => {
      nodes.push(
        makeNode({
          id: `org-${org.login}`,
          kind: 'org',
          org,
          kicker: 'Org',
          title: org.name || org.login,
          sub: `${Number(org.public_repos || 0)} repos`,
          size: 112,
          ring: 2,
          color: '#4f46e5',
          drawerEyebrow: `Organización · @${org.login}`,
        })
      );
    });

    if (projects.length > 0) {
      projects.forEach((project) => {
        nodes.push(
          makeNode({
            id: `proj-${project.owner}-${project.repo}`,
            kind: 'project',
            project,
            isPlaceholder: false,
            kicker: project.owner || 'Proyecto',
            title: project.title || project.repo,
            sub: (project.Tools || []).slice(0, 2).join(' · '),
            size: project.destacado ? 112 : 102,
            ring: 2,
            color: '#0d9488',
            drawerEyebrow: `Proyecto · ${project.owner}/${project.repo}`,
          })
        );
      });
    } else {
      nodes.push(
        makeNode({
          id: 'proj-placeholder',
          kind: 'project',
          isPlaceholder: true,
          kicker: 'Proyectos',
          title: 'portfolio.json',
          sub: 'Contrato activo',
          size: 112,
          ring: 2,
          color: '#0d9488',
          drawerEyebrow: 'Proyectos públicos · Contrato',
        })
      );
    }

    CONTACT_NODES.forEach((c) => nodes.push(makeNode({ ...c, color: '#be185d' })));

    resizeCanvas();
    initAmbientHexes();
    initNeuralParticles();
    layoutConstellation(false);
    buildEdges();
    renderHexNodes();

    speakThought('idle', {}, 'despertando en voz alta', true);
    scheduleIdleThought();
    scheduleAutoReorganize();
    requestAnimationFrame(tick);
  }

  bootstrap();
})();
