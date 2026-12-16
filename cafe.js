(() => {
  'use strict';

  const pagina = document.getElementById('pagina-juego');
  if (!pagina || document.getElementById('rabanito-cafe')) return;

  // ------------------------------------------------------------
  // Datos del juego
  // ------------------------------------------------------------

  // Medidas internas del recuadro. Todo se dibuja con estas
  // medidas y se escala al tamano real de la pantalla.

  const ANCHO = 320;
  const ALTO = 430;

  const ingredientes = [
    { id: 'leche', nombre: 'Leche', emoji: '🥛', color: [255, 250, 240] },
    { id: 'chocolate', nombre: 'Chocolate', emoji: '🍫', color: [122, 74, 50] },
    { id: 'harina', nombre: 'Harina', emoji: '🌾', color: [243, 227, 195] },
    { id: 'cafe', nombre: 'Café', emoji: '☕', color: [140, 90, 60] },
    { id: 'azucar', nombre: 'Azúcar', emoji: '🍬', color: [255, 253, 248] }
  ];

  const recetas = [
    {
      nombre: 'Chocolate del Polo Norte',
      emoji: '🍫',
      tipo: 'bebida',
      precio: 35,
      pasos: ['leche', 'chocolate']
    },
    {
      nombre: 'Galletitas de Santa',
      emoji: '🍪',
      tipo: 'postre',
      forma: 'galletas',
      precio: 25,
      pasos: ['harina', 'azucar']
    },
    {
      nombre: 'Latte de Nochebuena',
      emoji: '☕',
      tipo: 'bebida',
      precio: 32,
      pasos: ['cafe', 'leche']
    },
    {
      nombre: 'Pastel de Navidad',
      emoji: '🍰',
      tipo: 'postre',
      forma: 'pastel',
      precio: 55,
      pasos: ['harina', 'harina', 'chocolate', 'azucar']
    },
    {
      nombre: 'Moca del reno',
      emoji: '🧋',
      tipo: 'bebida',
      precio: 50,
      pasos: ['cafe', 'chocolate', 'leche']
    }
  ];

  // El "punto" es que tan caliente u horneado lo quiere el cliente.

  const puntos = {
    bebida: {
      verbo: 'Calentar',
      nombres: ['Tibio', 'Caliente', 'Muy caliente'],
      colores: ['#f6d9a8', '#f0a35e', '#d9534f'],
      claro: [false, false, true]
    },
    postre: {
      verbo: 'Hornear',
      nombres: ['Suave', 'Dorado', 'Crujiente'],
      colores: ['#f3ddb0', '#d9a05b', '#9a6232'],
      claro: [false, false, true]
    }
  };

  const coberturas = [
    { id: 'crema', nombre: 'Crema' },
    { id: 'canela', nombre: 'Canela' },
    { id: 'malvavisco', nombre: 'Malvavisco' },
    { id: 'chispas', nombre: 'Chispas' },
    { id: 'baston', nombre: 'Bastón' }
  ];

  // Cada dia es un poco mas dificil que el anterior.
  //   recetas:    cuantas recetas pueden pedir
  //   coberturas: minimo y maximo de coberturas por pedido
  //   barrido:    segundos que tarda la flecha en cruzar la barra
  //   paciencia:  segundos que espera el cliente (0 = sin prisa)
  //   memoria:    que parte de la nota se tapa al cocinar:
  //               '' nada, 'parcial' el punto y las coberturas,
  //               'total' tambien los ingredientes
  //   novedad:    lo nuevo del dia; se anuncia la vispera

  const dias = [
    {
      clientes: 3, recetas: 3, coberturas: [1, 1],
      barrido: 2.6, paciencia: 0, pistas: true,
      memoria: '',
      novedad: ''
    },
    {
      clientes: 4, recetas: 3, coberturas: [1, 1],
      barrido: 2.2, paciencia: 50, pistas: false,
      memoria: '',
      novedad: 'clientes con prisa y sin pistas.'
    },
    {
      clientes: 4, recetas: 5, coberturas: [1, 2],
      barrido: 1.9, paciencia: 46, pistas: false,
      memoria: 'parcial',
      novedad: 'la nota tapa el punto y las coberturas.'
    },
    {
      clientes: 5, recetas: 5, coberturas: [1, 2],
      barrido: 1.6, paciencia: 42, pistas: false,
      memoria: 'parcial',
      novedad: 'más clientes y la flecha más rápida.'
    },
    {
      clientes: 5, recetas: 5, coberturas: [2, 2],
      barrido: 1.35, paciencia: 40, pistas: false,
      memoria: 'total',
      novedad: 'se tapa toda la nota. ¡Último día!'
    }
  ];

  const nombres = [
    'Mochi', 'Jengibre', 'Bombón', 'Copito',
    'Rodolfo', 'Fresita', 'Miel', 'Nuez',
    'Trufa', 'Pompón', 'Lulú', 'Galletita'
  ];

  const bufandas = [
    '#b52f45', '#497c65', '#c68aaf',
    '#829bc5', '#a97950', '#d45065'
  ];

  const COL = {
    vino: '#873044',
    crema: '#fff3df',
    tarjeta: '#fffdf8',
    texto: '#593b35',
    suave: '#8a6f66',
    verde: '#497c65',
    verdeOscuro: '#365e4b',
    rojo: '#b52f45',
    rojoOscuro: '#8a2134',
    oro: '#f5d17d',
    oroOscuro: '#c9973a',
    linea: '#e9d5c0',
    gris: '#cdbfb5',
    grisOscuro: '#b3a59b'
  };

  // Segundos que tarda el cliente en llegar al mostrador.

  const LLEGADA = 0.7;

  // Segundos que dura un vistazo a la nota tapada.

  const VISTAZO = 2.5;

  // Parte extra del pago por entregar bien un pedido de memoria.

  const BONO_MEMORIA = .25;

  // ------------------------------------------------------------
  // Seccion en la pagina
  // ------------------------------------------------------------

  const seccion = document.createElement('section');
  seccion.id = 'rabanito-cafe';

  seccion.innerHTML = `
    <style>
      #rabanito-cafe {
        background:#873044;
        color:#fff3df;
        padding:16px;
        border-radius:22px;
        margin:24px 0;
        box-sizing:border-box;
      }

      #rabanito-cafe h2 {
        color:#fff3df;
        text-align:center;
        margin:4px 0;
      }

      #rabanito-cafe .cafe-sub {
        text-align:center;
        margin:0 0 12px;
        font-size:14px;
      }

      #rabanito-cafe .cafe-marco {
        max-width:420px;
        max-width:min(420px,62vh);
        margin:0 auto;
        border:4px solid #fff3df;
        border-radius:18px;
        overflow:hidden;
        background:#fff3df;
        line-height:0;
      }

      #rabanito-cafe canvas {
        display:block;
        width:100%;
        height:auto;
        aspect-ratio:320 / 430;
        touch-action:manipulation;
        -webkit-tap-highlight-color:transparent;
        user-select:none;
        -webkit-user-select:none;
        -webkit-touch-callout:none;
      }

      #rabanito-cafe .cafe-vivo {
        position:absolute;
        width:1px;
        height:1px;
        margin:-1px;
        overflow:hidden;
        clip:rect(0 0 0 0);
        white-space:nowrap;
      }

      #rabanito-cafe .cafe-opciones {
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:8px;
        max-width:428px;
        margin:10px auto 0;
      }

      #rabanito-cafe .cafe-opciones button {
        background:#497c65;
        color:#fff;
        border:0;
        border-radius:10px;
        padding:10px 4px;
        font-size:12px;
        cursor:pointer;
        touch-action:manipulation;
      }

      #rabanito-cafe .cafe-card {
        background:#fff3df;
        color:#593b35;
        border-radius:14px;
        padding:12px 14px;
        max-width:400px;
        margin:10px auto 0;
      }

      #rabanito-cafe summary {
        cursor:pointer;
        font-weight:bold;
      }

      #rabanito-cafe details p {
        font-size:14px;
        line-height:1.5;
        margin:8px 0;
      }

      @media(max-width:420px) {
        #rabanito-cafe {
          padding:10px 6px;
          margin-left:-9px;
          margin-right:-9px;
        }

        #rabanito-cafe .cafe-opciones {gap:6px;}

        #rabanito-cafe .cafe-opciones button {font-size:11px;}
      }
    </style>

    <h2>☕ Rabanito Café</h2>

    <p class="cafe-sub">
      Atiende los pedidos de tu cafetería navideña
    </p>

    <div class="cafe-marco">
      <canvas width="320" height="430"
        aria-label="Rabanito Café: juego de pedidos">
        <span class="cafe-espejo"></span>
      </canvas>
    </div>

    <p class="cafe-vivo" role="status" aria-live="polite"></p>

    <div class="cafe-opciones">
      <button id="cafe-musica" type="button">🎵 Música: ON</button>
      <button id="cafe-efectos" type="button">🔔 Sonidos: ON</button>
      <button id="cafe-reiniciar" type="button">↺ Reiniciar</button>
    </div>

    <details class="cafe-card">
      <summary>📖 ¿Cómo jugar?</summary>

      <p><b>1. Toma el pedido.</b>
      Cada Rabanito te dice qué quiere, en qué punto
      y con qué cobertura.</p>

      <p><b>2. Prepara.</b>
      Toca los ingredientes en el orden que indica
      la nota del pedido.</p>

      <p><b>3. Calienta u hornea.</b>
      Toca "¡Listo!" cuando la flecha esté sobre
      el punto que pidió el cliente.</p>

      <p><b>4. Decora y entrega.</b>
      Elige la cobertura pedida y toca "Entregar".</p>

      <p>Cada pedido recibe de una a cinco estrellas.
      Mientras mejor quede y menos espere el cliente,
      más monedas ganas.</p>

      <p>Son cinco días. El primero es de práctica,
      con pistas y sin prisa; después llegan más
      clientes y con menos paciencia.</p>

      <p><b>Pedidos de memoria.</b>
      Desde el día 3 la nota tapa el punto y las
      coberturas mientras cocinas, y el último día
      se tapa completa. Si no la recuerdas, toca la
      nota para verla un momento. Si entregas un buen
      pedido (4 estrellas o más) sin mirarla, ganas
      un bono de monedas.</p>

      <p>Las monedas de la cafetería no son
      los copitos de tu villa.
      Esta versión es de práctica:
      no entrega copitos reales.</p>
    </details>
  `;

  pagina.append(seccion);

  const canvas = seccion.querySelector('canvas');
  const espejo = seccion.querySelector('.cafe-espejo');
  const vivo = seccion.querySelector('.cafe-vivo');
  const ctx = canvas.getContext('2d');

  if (!ctx) return;

  // ------------------------------------------------------------
  // Sonido y musica
  // ------------------------------------------------------------

  let audio = null;
  let musica = true;
  let efectos = true;
  let temporizador = null;
  let notaActual = 0;

  // Musica navidena instrumental.
  // We Wish You a Merry Christmas.

  const melodia = [
    67, 72, 72, 74, 72, 71, 69, 69,
    69, 74, 74, 76, 74, 72, 71, 67,
    67, 76, 76, 77, 76, 74, 72, 69,
    67, 67, 69, 74, 71, 72
  ];

  function activarAudio() {
    try {
      if (!audio) {
        const Audio = window.AudioContext ||
          window.webkitAudioContext;

        if (!Audio) return;

        audio = new Audio();
      }

      if (audio.state === 'suspended') {
        audio.resume().catch(() => {});
      }
    } catch (e) {}
  }

  function tono(nota, duracion, volumen) {
    if (!audio || audio.state !== 'running') return;

    try {
      const oscilador = audio.createOscillator();
      const ganancia = audio.createGain();
      const ahora = audio.currentTime;

      oscilador.type = 'triangle';
      oscilador.frequency.value =
        440 * Math.pow(2, (nota - 69) / 12);

      ganancia.gain.setValueAtTime(.001, ahora);

      ganancia.gain.exponentialRampToValueAtTime(
        volumen, ahora + .02
      );

      ganancia.gain.exponentialRampToValueAtTime(
        .001, ahora + duracion
      );

      oscilador.connect(ganancia);
      ganancia.connect(audio.destination);

      oscilador.start(ahora);
      oscilador.stop(ahora + duracion + .03);
    } catch (e) {}
  }

  function sonido(tipo) {
    if (!efectos) return;

    activarAudio();

    const notas = {
      toque: [76],
      bien: [76, 84],
      pedido: [72, 76, 79],
      dia: [67, 72, 76],
      premio: [72, 76, 79, 84],
      error: [55, 48]
    }[tipo] || [72];

    notas.forEach((nota, i) => {
      setTimeout(() => {
        if (efectos && enPantalla()) {
          tono(nota, .16, .06);
        }
      }, i * 100);
    });
  }

  function iniciarMusica() {
    activarAudio();

    if (temporizador) return;

    temporizador = setInterval(() => {
      if (!musica || !enPantalla() || !jugando()) return;

      tono(melodia[notaActual % melodia.length], .32, .025);

      notaActual++;
    }, 360);
  }

  function detenerMusica() {
    clearInterval(temporizador);
    temporizador = null;
  }

  // ------------------------------------------------------------
  // Dibujos en pixel art (se preparan una sola vez)
  // ------------------------------------------------------------

  function lienzo(ancho, alto) {
    const c = document.createElement('canvas');
    c.width = ancho;
    c.height = alto;
    return c;
  }

  function pincel(g) {
    g.imageSmoothingEnabled = false;

    return (x, y, w, h, color) => {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    };
  }

  // Fondo de la cafeteria.

  const escena = lienzo(320, 130);

  (() => {
    const rect = pincel(escena.getContext('2d'));

    rect(0, 0, 320, 130, '#e6b6a5');
    rect(0, 88, 320, 42, '#b78470');

    for (let i = 0; i < 320; i += 32) {
      rect(i, 90, 2, 40, '#936557');
    }

    // Ventana nevada.

    rect(16, 12, 84, 66, '#815044');
    rect(21, 17, 74, 56, '#9bb4d5');
    rect(21, 59, 74, 14, '#fffaff');

    for (let i = 0; i < 15; i++) {
      rect(23 + i * 17 % 68, 20 + i * 11 % 37, 2, 2, '#ffffff');
    }

    rect(56, 17, 4, 56, '#815044');
    rect(21, 43, 74, 4, '#815044');

    // Guirnalda y luces.

    for (let i = 0; i < 20; i++) {
      rect(i * 16, 3 + i % 2 * 3, 16, 5, '#497c65');

      rect(
        i * 16 + 6, 8 + i % 2 * 3, 4, 4,
        i % 2 ? '#f6d27a' : '#c84655'
      );
    }

    // Mostrador.

    rect(110, 76, 125, 44, '#94634e');
    rect(106, 72, 133, 8, '#69453d');

    for (let i = 118; i < 230; i += 20) {
      rect(i, 86, 3, 28, '#bd8c6e');
    }

    // Cafetera.

    rect(122, 42, 35, 30, '#63474d');
    rect(125, 45, 29, 7, '#c4b8bb');
    rect(130, 54, 19, 12, '#302c35');
    rect(135, 60, 9, 8, '#fff3df');

    // Pasteles.

    rect(174, 65, 42, 7, '#f5e3cf');
    rect(179, 57, 15, 8, '#c77e79');
    rect(179, 54, 15, 4, '#fff3df');
    rect(201, 58, 11, 7, '#a87952');

    // Arbol navideno.

    rect(274, 85, 9, 20, '#815044');

    for (let i = 0; i < 4; i++) {
      const ancho = 18 + i * 12;

      rect(278 - ancho / 2, 32 + i * 13, ancho, 16, '#497c65');
      rect(274 + i % 2 * 10, 38 + i * 13, 4, 4, '#f5d17d');
    }

    rect(275, 23, 7, 10, '#f5d17d');
    rect(271, 27, 15, 3, '#f5d17d');

    // Regalos.

    rect(250, 101, 17, 17, '#b52f45');
    rect(257, 101, 3, 17, '#f5d17d');

    rect(286, 103, 20, 15, '#829bc5');
    rect(294, 103, 3, 15, '#fff3df');
  })();

  // Rabanitos clientes: seis disfraces, serios o felices.

  function crearAvatar(tipo, feliz) {
    const dibujo = lienzo(24, 26);
    const r = pincel(dibujo.getContext('2d'));
    const color = bufandas[tipo % bufandas.length];

    // Hojitas.

    r(10, 1, 3, 6, '#648c56');
    r(14, 2, 4, 4, '#648c56');

    // Cuerpo del rabanito.

    r(7, 6, 10, 2, '#a74c70');
    r(4, 8, 16, 3, '#a74c70');
    r(2, 11, 20, 7, '#a74c70');
    r(5, 18, 14, 3, '#a74c70');
    r(9, 21, 6, 2, '#a74c70');
    r(11, 23, 2, 2, '#a74c70');

    r(7, 8, 10, 2, '#ed9ab5');
    r(4, 11, 16, 7, '#ed9ab5');
    r(7, 18, 10, 3, '#ed9ab5');
    r(11, 21, 2, 2, '#ed9ab5');

    r(5, 11, 4, 2, '#ffc8d7');

    // Carita.

    r(7, 13, 2, feliz ? 1 : 3, '#503344');
    r(15, 13, 2, feliz ? 1 : 3, '#503344');
    r(5, 16, 3, 1, '#f5b6cb');
    r(16, 16, 3, 1, '#f5b6cb');
    r(10, 17, 4, 1, '#503344');

    // Bufanda.

    r(5, 19, 14, 2, color);
    r(14, 21, 3, 4, color);

    // Accesorios navidenos.

    if (tipo % 6 === 0) {
      r(7, 2, 9, 2, color);
      r(5, 4, 14, 4, color);
      r(4, 7, 16, 2, '#ffffff');
      r(17, 3, 3, 3, '#ffffff');
    } else if (tipo % 6 === 1) {
      r(5, 4, 14, 4, color);
      r(4, 8, 16, 2, '#c9d7b7');
    } else if (tipo % 6 === 2) {
      r(5, 2, 5, 5, color);
      r(14, 2, 5, 5, color);
      r(10, 4, 4, 2, color);
    } else if (tipo % 6 === 3) {
      r(5, 5, 14, 2, color);
      r(3, 7, 3, 9, color);
      r(18, 7, 3, 9, color);
    } else if (tipo % 6 === 4) {
      r(5, 1, 2, 8, '#a97950');
      r(2, 1, 5, 2, '#a97950');
      r(17, 1, 2, 8, '#a97950');
      r(17, 1, 5, 2, '#a97950');
      r(11, 15, 3, 2, '#d84650');
    } else {
      r(8, 2, 8, 3, '#497c65');
      r(5, 5, 14, 4, '#497c65');
      r(11, 0, 2, 2, '#f5d17d');
    }

    return dibujo;
  }

  const avatares = [];

  for (let tipo = 0; tipo < 6; tipo++) {
    avatares.push([
      crearAvatar(tipo, false),
      crearAvatar(tipo, true)
    ]);
  }

  // Iconos de las coberturas.

  const iconos = {};

  coberturas.forEach(c => {
    const dibujo = lienzo(12, 12);
    const r = pincel(dibujo.getContext('2d'));
    const blanco = '#fffdf8';
    const sombra = '#e8d6c5';
    const rojo = '#d84650';

    if (c.id === 'crema') {
      r(5, 1, 2, 2, blanco);
      r(4, 3, 4, 2, blanco);
      r(3, 5, 6, 2, blanco);
      r(2, 7, 8, 2, blanco);
      r(1, 9, 10, 2, blanco);
      r(3, 6, 6, 1, sombra);
      r(2, 8, 8, 1, sombra);
    } else if (c.id === 'canela') {
      r(2, 3, 9, 2, '#c58a55');
      r(1, 7, 10, 2, '#a86b3c');
      r(9, 3, 2, 2, '#8a5a3a');
      r(1, 7, 2, 2, '#8a5a3a');
      r(4, 10, 2, 1, '#c58a55');
      r(8, 0, 2, 1, '#c58a55');
    } else if (c.id === 'malvavisco') {
      r(2, 3, 8, 7, '#ffffff');
      r(2, 3, 8, 2, '#f7cdd8');
      r(2, 9, 8, 1, sombra);
    } else if (c.id === 'chispas') {
      r(1, 2, 3, 2, rojo);
      r(7, 1, 3, 2, '#f5d17d');
      r(4, 5, 3, 2, '#9fd8b8');
      r(9, 6, 2, 3, '#a9c1ea');
      r(1, 8, 3, 2, '#f5d17d');
      r(6, 9, 3, 2, rojo);
    } else {
      r(4, 1, 5, 2, rojo);
      r(8, 2, 2, 3, rojo);
      r(4, 2, 2, 9, rojo);
      r(6, 1, 1, 2, blanco);
      r(4, 4, 2, 1, blanco);
      r(4, 7, 2, 1, blanco);
      r(4, 10, 2, 1, blanco);
    }

    iconos[c.id] = dibujo;
  });

  // Bebida o postre que se esta preparando.

  const lienzoProducto = lienzo(150, 104);
  const pincelProducto = pincel(lienzoProducto.getContext('2d'));
  let firmaProducto = '';

  const tonosHorneado = {
    galletas: ['#e2b77e', '#c98f4e', '#9a6232'],
    pastel: ['#b9805a', '#96603f', '#6f4229']
  };

  function colorMezcla(pasos) {
    if (!pasos.length) return '#fff3df';

    const suma = [0, 0, 0];

    pasos.forEach(id => {
      const color = ingredientes.find(i => i.id === id).color;

      suma[0] += color[0];
      suma[1] += color[1];
      suma[2] += color[2];
    });

    return 'rgb(' + suma.map(
      v => Math.round(v / pasos.length)
    ).join(',') + ')';
  }

  function dibujarCoberturas(r, elegidas, cx, cima) {
    const tiene = id => elegidas.includes(id);
    const blanco = '#fffdf8';
    const sombra = '#e8d6c5';

    if (tiene('crema')) {
      r(cx - 22, cima - 7, 44, 8, blanco);
      r(cx - 16, cima - 12, 32, 6, blanco);
      r(cx - 8, cima - 16, 16, 5, blanco);
      r(cx - 16, cima - 7, 32, 1, sombra);
      r(cx - 8, cima - 12, 16, 1, sombra);
    }

    if (tiene('malvavisco')) {
      [[-24, -6], [-5, -9], [14, -6]].forEach(([dx, dy]) => {
        r(cx + dx, cima + dy, 10, 8, '#ffffff');
        r(cx + dx, cima + dy, 10, 2, '#f7cdd8');
        r(cx + dx, cima + dy + 7, 10, 1, sombra);
      });
    }

    if (tiene('canela')) {
      [
        [-18, -3], [-9, -10], [2, -4],
        [10, -11], [17, -3], [-2, -14]
      ].forEach(([dx, dy]) => {
        r(cx + dx, cima + dy, 3, 2, '#8a5a3a');
      });
    }

    if (tiene('chispas')) {
      const colores = ['#d84650', '#f5d17d', '#6fb08c', '#829bc5'];

      [
        [-20, -5], [-12, -11], [-4, -4], [5, -13],
        [12, -5], [19, -9], [-1, -9]
      ].forEach(([dx, dy], i) => {
        r(cx + dx, cima + dy, 3, 2, colores[i % 4]);
      });
    }

    if (tiene('baston')) {
      const x = cx + 22;

      for (let i = 0; i < 9; i++) {
        r(x, cima - 30 + i * 4, 5, 4, i % 2 ? blanco : '#d84650');
      }

      r(x - 8, cima - 30, 8, 4, '#d84650');
      r(x - 8, cima - 26, 4, 4, blanco);
    }
  }

  function actualizarProducto(orden) {
    const firma = [
      orden.receta, orden.agregados,
      orden.detenido ? orden.puntoLogrado : '-',
      orden.elegidas.join('+')
    ].join('|');

    if (firma === firmaProducto) return;

    firmaProducto = firma;

    const r = pincelProducto;
    const receta = recetas[orden.receta];
    const nivel = orden.agregados / receta.pasos.length;

    const mezcla = colorMezcla(
      receta.pasos.slice(0, orden.agregados)
    );

    // Pared y mesa.

    r(0, 0, 150, 104, '#ead1bb');
    r(0, 86, 150, 18, '#b78470');
    r(0, 86, 150, 2, '#936557');

    let cima = null;
    let cx = 75;

    if (receta.tipo === 'bebida') {
      // Taza.

      r(37, 28, 66, 56, '#873044');
      r(103, 40, 16, 30, '#873044');
      r(103, 47, 9, 16, '#ead1bb');
      r(43, 34, 54, 44, '#fff3df');

      const alto = Math.round(38 * nivel);

      if (alto > 0) {
        r(43, 78 - alto, 54, alto, mezcla);
        r(43, 78 - alto, 54, 2, '#ffffff55');
      }

      // Vapor segun que tan caliente quedo.

      if (orden.detenido) {
        const hilos = orden.puntoLogrado + 1;

        for (let i = 0; i < hilos; i++) {
          const x = 70 + (i - (hilos - 1) / 2) * 16;

          r(x - 2, 4 + i % 2 * 4, 4, 9, '#fffdf8');
          r(x + 1, 13 + i % 2 * 4, 4, 7, '#fffdf8');
        }
      }

      cima = 40;
      cx = 70;
    } else if (!orden.detenido) {
      // Tazon con la mezcla, antes de hornear.

      if (nivel > 0) {
        const alto = 6 + Math.round(14 * nivel);

        r(47, 43 - alto, 56, 3, mezcla);
        r(41, 46 - alto, 68, alto, mezcla);
      }

      r(29, 44, 92, 6, '#aebdcc');
      r(33, 50, 84, 26, '#c9d6e3');
      r(39, 76, 72, 5, '#c9d6e3');
      r(57, 81, 36, 5, '#aebdcc');
    } else {
      // Plato con el postre ya horneado.

      const tono = tonosHorneado[receta.forma][orden.puntoLogrado];

      r(22, 79, 106, 7, '#fffdf8');
      r(22, 85, 106, 1, '#d9c3b0');

      if (receta.forma === 'galletas') {
        [28, 61, 94].forEach(x => {
          r(x + 2, 62, 24, 17, tono);
          r(x, 65, 28, 11, tono);
          r(x + 6, 66, 3, 3, '#5a3a2a');
          r(x + 17, 69, 3, 3, '#5a3a2a');
          r(x + 11, 74, 3, 2, '#5a3a2a');
        });

        cima = 62;
      } else {
        r(40, 46, 70, 33, tono);
        r(40, 60, 70, 4, '#fff3df');
        r(38, 41, 74, 7, '#fff3df');
        r(46, 48, 4, 5, '#fff3df');
        r(70, 48, 4, 7, '#fff3df');
        r(98, 48, 4, 4, '#fff3df');

        cima = 41;
      }
    }

    if (cima !== null && orden.elegidas.length) {
      dibujarCoberturas(r, orden.elegidas, cx, cima);
    }
  }

  // ------------------------------------------------------------
  // Estado de la partida
  // ------------------------------------------------------------

  const juego = {
    pantalla: 'menu',
    dia: 0,
    indice: 0,
    clientes: [],
    orden: null,
    monedas: 0,
    pedidos: 0,
    estrellas: 0,
    perfectos: 0,
    memoria: 0,
    memoriaPosible: 0,
    monedasDia: 0,
    estrellasDia: 0,
    t: 0
  };

  let reloj = 0;

  function azar(maximo) {
    return Math.floor(Math.random() * maximo);
  }

  function barajar(lista) {
    const copia = [...lista];

    for (let i = copia.length - 1; i > 0; i--) {
      const j = azar(i + 1);

      [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    return copia;
  }

  function jugando() {
    return juego.pantalla !== 'menu' &&
      juego.pantalla !== 'fin';
  }

  function ir(pantalla) {
    juego.pantalla = pantalla;
    juego.t = 0;
  }

  function nuevaOrden(cliente) {
    return {
      cliente,
      receta: cliente.receta,
      punto: cliente.punto,
      coberturas: cliente.coberturas,

      // Preparar.
      agregados: 0,
      errores: 0,
      fallo: 0,

      // Calentar u hornear.
      marcador: 0,
      sentido: 1,
      detenido: false,
      puntoLogrado: 0,
      notaPunto: 0,
      textoPunto: '',

      // Decorar.
      elegidas: [],

      // Vistazos a la nota en los dias de memoria.
      vistazo: 0,
      vistazos: 0,

      // Espera del cliente, en segundos.
      espera: 0,

      // Cambio de pantalla pendiente.
      cambio: null,

      // Resultado.
      notas: null,
      total: 0,
      estrellas: 0,
      pago: 0,
      bono: 0
    };
  }

  function iniciar() {
    juego.dia = 0;
    juego.monedas = 0;
    juego.pedidos = 0;
    juego.estrellas = 0;
    juego.perfectos = 0;
    juego.memoria = 0;
    juego.memoriaPosible = 0;

    notaActual = 0;

    iniciarDia();
    iniciarMusica();

    if (seccion.scrollIntoView) {
      seccion.querySelector('.cafe-marco').scrollIntoView({
        block: 'nearest'
      });
    }
  }

  function iniciarDia() {
    const nivel = dias[juego.dia];
    const lista = barajar(nombres);

    juego.clientes = [];

    for (let i = 0; i < nivel.clientes; i++) {
      const [minimo, maximo] = nivel.coberturas;
      const cuantas = minimo + azar(maximo - minimo + 1);

      // Dos clientes seguidos nunca piden la misma receta.

      let receta = azar(nivel.recetas);

      if (i > 0 && receta === juego.clientes[i - 1].receta) {
        receta = (receta + 1 + azar(nivel.recetas - 1)) %
          nivel.recetas;
      }

      juego.clientes.push({
        nombre: lista[i],
        tipo: azar(6),
        receta,
        punto: azar(3),
        coberturas: barajar(coberturas)
          .slice(0, cuantas)
          .map(c => c.id)
      });
    }

    juego.indice = 0;
    juego.monedasDia = 0;
    juego.estrellasDia = 0;

    abrirCliente();
  }

  function abrirCliente() {
    juego.orden = nuevaOrden(juego.clientes[juego.indice]);
    firmaProducto = '';
    ir('pedido');
  }

  function volverAlMenu() {
    juego.orden = null;
    detenerMusica();
    ir('menu');
  }

  // --- Acciones de cada estacion ---

  function tomarPedido() {
    if (juego.pantalla !== 'pedido' || juego.t < LLEGADA) return;

    sonido('pedido');
    ir('preparar');
  }

  function agregar(id) {
    const o = juego.orden;

    if (juego.pantalla !== 'preparar' || o.cambio) return;

    const pasos = recetas[o.receta].pasos;

    if (id !== pasos[o.agregados]) {
      o.errores++;
      o.fallo = .8;
      sonido('error');
      return;
    }

    o.agregados++;
    o.fallo = 0;
    sonido('bien');

    if (o.agregados === pasos.length) {
      o.cambio = { a: 'coccion', en: .7 };
    }
  }

  function detener() {
    const o = juego.orden;

    if (juego.pantalla !== 'coccion' || o.detenido) return;

    const centro = (o.punto + .5) / 3;
    const distancia = Math.abs(o.marcador - centro);
    const mitad = 1 / 6;

    const nota = distancia <= mitad
      ? 100 - 20 * distancia / mitad
      : Math.max(0, 75 - (distancia - mitad) * 300);

    o.detenido = true;
    o.puntoLogrado = Math.min(2, Math.floor(o.marcador * 3));
    o.notaPunto = Math.round(nota);

    if (o.notaPunto >= 95) {
      o.textoPunto = '¡Punto perfecto!';
    } else if (o.notaPunto >= 80) {
      o.textoPunto = '¡Muy bien!';
    } else if (o.marcador > centro) {
      o.textoPunto = 'Se pasó un poco';
    } else {
      o.textoPunto = 'Le faltó un poco';
    }

    sonido(o.notaPunto >= 80 ? 'bien' : 'error');

    o.cambio = { a: 'decorar', en: 1.2 };
  }

  function alternarCobertura(id) {
    const o = juego.orden;

    if (juego.pantalla !== 'decorar') return;

    if (o.elegidas.includes(id)) {
      o.elegidas = o.elegidas.filter(c => c !== id);
    } else {
      o.elegidas = [...o.elegidas, id];
    }

    sonido('toque');
  }

  // Que parte de la nota esta tapada ahora mismo:
  // '' nada, 'parcial' o 'total'. Durante un vistazo, nada.

  function tapado(o) {
    return o.vistazo > 0 ? '' : dias[juego.dia].memoria;
  }

  function verNota() {
    const o = juego.orden;

    const cocinando =
      juego.pantalla === 'preparar' ||
      juego.pantalla === 'coccion' ||
      juego.pantalla === 'decorar';

    if (!o || !cocinando || !tapado(o)) return;

    o.vistazo = VISTAZO;
    o.vistazos++;

    sonido('toque');
  }

  function notaEspera(o) {
    const paciencia = dias[juego.dia].paciencia;

    if (!paciencia) return 100;

    const usado = o.espera / paciencia;

    if (usado <= .5) return 100;

    return Math.round(Math.max(20, 100 - (usado - .5) * 160));
  }

  function entregar() {
    const o = juego.orden;

    if (juego.pantalla !== 'decorar') return;

    const correctas = o.elegidas.filter(
      c => o.coberturas.includes(c)
    ).length;

    const sobran = o.elegidas.length - correctas;

    o.notas = {
      preparacion: Math.max(0, 100 - 25 * o.errores),
      punto: o.notaPunto,
      decoracion: Math.max(0, Math.round(
        100 * correctas / o.coberturas.length
      ) - 30 * sobran),
      espera: notaEspera(o)
    };

    o.total = Math.round((
      o.notas.preparacion + o.notas.punto +
      o.notas.decoracion + o.notas.espera
    ) / 4);

    // Con una parte en cero no se pasa de tres estrellas.

    o.estrellas = o.total >= 90 ? 5
      : o.total >= 76 ? 4
        : o.total >= 58 ? 3
          : o.total >= 40 ? 2 : 1;

    o.pago = Math.round(
      recetas[o.receta].precio * (.4 + .6 * o.total / 100)
    );

    // Bono por hacerlo de memoria: sin mirar la nota
    // y con cuatro estrellas o mas.

    const memoria = dias[juego.dia].memoria;

    o.bono = memoria && !o.vistazos && o.estrellas >= 4
      ? Math.round(o.pago * BONO_MEMORIA) : 0;

    if (memoria) {
      juego.memoriaPosible++;

      if (o.bono) juego.memoria++;
    }

    juego.monedas += o.pago + o.bono;
    juego.monedasDia += o.pago + o.bono;
    juego.estrellas += o.estrellas;
    juego.estrellasDia += o.estrellas;
    juego.pedidos++;

    if (o.estrellas === 5) juego.perfectos++;

    sonido(o.estrellas >= 4 ? 'premio' : 'pedido');
    ir('entrega');
  }

  function continuar() {
    if (juego.pantalla !== 'entrega') return;

    if (juego.indice + 1 < juego.clientes.length) {
      juego.indice++;
      abrirCliente();
    } else {
      sonido('dia');
      ir('resumen');
    }
  }

  function siguienteDia() {
    if (juego.pantalla !== 'resumen') return;

    if (juego.dia + 1 < dias.length) {
      juego.dia++;
      iniciarDia();
    } else {
      sonido('premio');
      detenerMusica();
      ir('fin');
    }
  }

  function actualizar(dt) {
    reloj += dt;
    juego.t += dt;

    const o = juego.orden;

    if (!o) return;

    if (o.fallo > 0) o.fallo = Math.max(0, o.fallo - dt);
    if (o.vistazo > 0) o.vistazo = Math.max(0, o.vistazo - dt);

    const nivel = dias[juego.dia];

    const atendiendo =
      juego.pantalla === 'preparar' ||
      juego.pantalla === 'coccion' ||
      juego.pantalla === 'decorar' ||
      (juego.pantalla === 'pedido' && juego.t >= LLEGADA);

    if (atendiendo && nivel.paciencia) o.espera += dt;

    if (juego.pantalla === 'coccion' && !o.detenido) {
      o.marcador += o.sentido * dt / nivel.barrido;

      if (o.marcador >= 1) {
        o.marcador = 2 - o.marcador;
        o.sentido = -1;
      } else if (o.marcador <= 0) {
        o.marcador = -o.marcador;
        o.sentido = 1;
      }
    }

    if (o.cambio) {
      o.cambio.en -= dt;

      if (o.cambio.en <= 0) {
        const destino = o.cambio.a;

        o.cambio = null;
        ir(destino);
      }
    }
  }

  // ------------------------------------------------------------
  // Herramientas de dibujo
  // ------------------------------------------------------------

  let escala = 1;
  let botones = [];
  let anuncio = '';
  let presion = null;

  const calma = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function trazo(x, y, w, h, radio) {
    ctx.beginPath();
    ctx.moveTo(x + radio, y);
    ctx.arcTo(x + w, y, x + w, y + h, radio);
    ctx.arcTo(x + w, y + h, x, y + h, radio);
    ctx.arcTo(x, y + h, x, y, radio);
    ctx.arcTo(x, y, x + w, y, radio);
    ctx.closePath();
  }

  function caja(x, y, w, h, radio, color) {
    trazo(x, y, w, h, radio);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function borde(x, y, w, h, radio, color, grosor) {
    trazo(x, y, w, h, radio);
    ctx.strokeStyle = color;
    ctx.lineWidth = grosor;
    ctx.stroke();
  }

  function fuente(tam, peso) {
    return (peso || 700) + ' ' + tam +
      'px Nunito, system-ui, sans-serif';
  }

  // Escribe una linea. Con "max", el texto se achica para caber
  // y, si aun asi no cabe, se recorta.

  function texto(cadena, x, y, o = {}) {
    let tam = o.tam || 12;

    ctx.textAlign = o.alin || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = o.color || COL.texto;
    ctx.font = fuente(tam, o.peso);

    if (o.max) {
      const ancho = ctx.measureText(cadena).width;

      if (ancho > o.max) {
        tam = Math.max(tam * o.max / ancho, tam * .72);
        ctx.font = fuente(tam, o.peso);

        while (
          cadena.length > 1 &&
          ctx.measureText(cadena).width > o.max
        ) {
          cadena = cadena.slice(0, -2) + '…';
        }
      }
    }

    ctx.fillText(cadena, x, y);
  }

  function pulso() {
    return calma ? 1 : .55 + .45 * Math.sin(reloj * 6);
  }

  // Dibuja un boton y lo deja registrado para los toques.
  //   icono:  emoji sobre el texto
  //   dibujo: imagen en pixel art sobre el texto

  function boton(o) {
    const apagado = !!o.apagado;
    const etiqueta = o.etiqueta || o.texto;

    const hundido = !apagado && presion &&
      presion.etiqueta === etiqueta && reloj < presion.hasta;

    const alto = o.h - 4;
    const y = o.y + (hundido ? 3 : 0);

    caja(o.x, o.y + 4, o.w, alto, 10,
      apagado ? COL.grisOscuro : (o.sombra || COL.verdeOscuro));

    caja(o.x, y, o.w, alto, 10,
      apagado ? COL.gris : (o.color || COL.verde));

    if (o.elegido) {
      borde(o.x + 2, y + 2, o.w - 4, alto - 4, 8, COL.oro, 3);
    }

    if (o.resaltar && !apagado) {
      ctx.globalAlpha = pulso();
      borde(o.x - 2, o.y - 2, o.w + 4, o.h + 4, 12, COL.oroOscuro, 3);
      ctx.globalAlpha = 1;
    }

    const color = apagado ? '#f4ece6' : '#ffffff';
    const cx = o.x + o.w / 2;

    if (o.icono || o.dibujo) {
      if (o.dibujo) {
        ctx.drawImage(o.dibujo, cx - 11, y + 4, 22, 22);
      } else {
        texto(o.icono, cx, y + 16, { tam: 18, alin: 'center' });
      }

      texto(o.texto, cx, y + alto - 11, {
        tam: 11, peso: 800, color, alin: 'center', max: o.w - 8
      });
    } else {
      texto(o.texto, cx, y + alto / 2 + 1, {
        tam: o.tam || 15, peso: 800, color,
        alin: 'center', max: o.w - 16
      });
    }

    if (o.elegido) {
      ctx.fillStyle = COL.oro;
      ctx.beginPath();
      ctx.arc(o.x + o.w - 11, y + 11, 8, 0, Math.PI * 2);
      ctx.fill();

      texto('✓', o.x + o.w - 11, y + 12, {
        tam: 11, peso: 900, color: COL.texto, alin: 'center'
      });
    }

    botones.push({
      x: o.x, y: o.y, w: o.w, h: o.h,
      etiqueta, accion: o.accion, apagado
    });
  }

  function estrellas(cx, y, cuantas, tam, visibles) {
    for (let i = 0; i < 5; i++) {
      const llena = i < cuantas && i < visibles;

      texto('★', cx + (i - 2) * (tam + 4), y, {
        tam, peso: 900, alin: 'center',
        color: llena ? COL.oroOscuro : '#e2d3c4'
      });
    }
  }

  function buscarIngrediente(id) {
    return ingredientes.find(i => i.id === id);
  }

  function lista(ids) {
    return ids.map(
      id => coberturas.find(c => c.id === id).nombre
    ).join(' y ');
  }

  // ------------------------------------------------------------
  // Partes fijas de la pantalla
  // ------------------------------------------------------------

  function dibujarEncabezado() {
    rect(0, 0, ANCHO, 28, COL.vino);

    const claro = { color: COL.crema, peso: 800, tam: 12 };

    if (!jugando()) {
      texto('☕ Rabanito Café', ANCHO / 2, 15, {
        ...claro, tam: 13, alin: 'center'
      });

      return;
    }

    texto('Día ' + (juego.dia + 1) + '/' + dias.length, 10, 15, claro);

    texto(
      'Cliente ' + (juego.indice + 1) + '/' + juego.clientes.length,
      ANCHO / 2, 15, { ...claro, alin: 'center' }
    );

    texto('🪙 ' + juego.monedas, ANCHO - 10, 15, {
      ...claro, alin: 'right'
    });
  }

  function globo(emoji) {
    caja(48, 34, 38, 28, 9, '#ffffff');

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(60, 60);
    ctx.lineTo(72, 60);
    ctx.lineTo(64, 69);
    ctx.closePath();
    ctx.fill();

    texto(emoji, 67, 49, { tam: 17, alin: 'center' });
  }

  function dibujarEscena() {
    ctx.drawImage(escena, 0, 28, 320, 130);

    const o = juego.orden;
    const salto = calma ? 0 : Math.round(Math.sin(reloj * 3));

    if (!o || !jugando() || juego.pantalla === 'resumen') {
      // Anfitrion de la cafeteria.

      ctx.drawImage(avatares[0][1], 30, 74 + salto, 72, 78);

      globo(juego.pantalla === 'menu' ? '👋'
        : juego.pantalla === 'fin' ? '🏆' : '🌙');

      return;
    }

    const entrega = juego.pantalla === 'entrega';
    const contento = entrega && o.estrellas >= 4;

    let x = 30;
    let y = 74 + salto;

    if (juego.pantalla === 'pedido' && juego.t < LLEGADA) {
      const avance = juego.t / LLEGADA;

      x = -80 + 110 * (1 - Math.pow(1 - avance, 3));
    }

    if (contento && !calma) {
      y = 74 - Math.abs(Math.sin(reloj * 7)) * 8;
    }

    ctx.drawImage(
      avatares[o.cliente.tipo][contento ? 1 : 0],
      Math.round(x), Math.round(y), 72, 78
    );

    // Globo sobre el cliente.

    const paciencia = dias[juego.dia].paciencia;

    const queda = paciencia
      ? Math.max(0, 1 - o.espera / paciencia) : 1;

    const llego = juego.pantalla !== 'pedido' || juego.t >= LLEGADA;

    if (llego) {
      globo(entrega
        ? (o.estrellas >= 4 ? '😋' : o.estrellas === 3 ? '🙂' : '😕')
        : queda < .25 ? '⏰' : recetas[o.receta].emoji);
    }

    // Paciencia y fila.

    if (paciencia && !entrega) {

      caja(196, 33, 116, 16, 8, '#3b2228cc');
      texto('⏳', 206, 42, { tam: 9, alin: 'center' });
      caja(216, 37, 90, 8, 4, '#ffffff44');

      if (queda > 0) {
        caja(216, 37, Math.max(8, 90 * queda), 8, 4,
          queda > .5 ? '#8fd3a8' : queda > .25 ? COL.oro : '#f08a8a');
      }
    }

    const fila = juego.clientes.length - juego.indice - 1;

    if (fila > 0) {
      const yFila = paciencia && !entrega ? 53 : 33;

      caja(244, yFila, 68, 16, 8, '#3b2228cc');

      texto('En fila: ' + fila, 278, yFila + 9, {
        tam: 10, peso: 800, color: COL.crema, alin: 'center'
      });
    }
  }

  function dibujarPasos() {
    const o = juego.orden;

    if (!o || !jugando() || juego.pantalla === 'resumen') return;

    rect(0, 158, ANCHO, 24, '#f1dcc0');

    const verbo = puntos[recetas[o.receta].tipo].verbo;
    const nombresPasos = ['Pedido', 'Preparar', verbo, 'Decorar'];

    const actual = {
      pedido: 0, preparar: 1, coccion: 2, decorar: 3, entrega: 4
    }[juego.pantalla];

    nombresPasos.forEach((nombre, i) => {
      const x = 8 + i * 77;
      const hecho = i < actual;
      const activo = i === actual;

      caja(x, 162, 73, 16, 8,
        activo ? COL.verde : hecho ? '#cfe0d2' : '#fff8ec');

      texto((hecho ? '✓ ' : (i + 1) + ' ') + nombre, x + 36.5, 171, {
        tam: 10, peso: 800, alin: 'center', max: 66,
        color: activo ? '#ffffff' : hecho ? COL.verdeOscuro : COL.suave
      });
    });
  }

  // Producto a la izquierda y nota del pedido a la derecha.

  let notaTocable = false;

  function dibujarMesa(o, estacion) {
    const receta = recetas[o.receta];
    const punto = puntos[receta.tipo];
    const oculta = tapado(o);

    actualizarProducto(o);

    const temblor = o.fallo > 0 && !calma
      ? Math.round(Math.sin(reloj * 60) * 3) : 0;

    ctx.save();
    trazo(10, 188, 150, 104, 10);
    ctx.clip();
    ctx.drawImage(lienzoProducto, 10 + temblor, 188, 150, 104);
    ctx.restore();

    borde(10, 188, 150, 104, 10, COL.linea, 2);

    // Nota del pedido.

    caja(168, 188, 142, 104, 10, COL.tarjeta);

    ctx.save();
    trazo(168, 188, 142, 104, 10);
    ctx.clip();
    rect(168, 188, 142, 19, COL.rojo);
    ctx.restore();

    borde(168, 188, 142, 104, 10, COL.oro, 2);

    texto('Pedido · ' + o.cliente.nombre, 239, 198, {
      tam: 10, peso: 800, color: '#ffffff', alin: 'center', max: 130
    });

    texto(receta.nombre, 239, 219, {
      tam: 12, peso: 800, alin: 'center', max: 132
    });

    // Ingredientes en orden.

    const ancho = 26;
    const inicio = 239 - (receta.pasos.length - 1) * ancho / 2;

    receta.pasos.forEach((id, i) => {
      const ingrediente = ingredientes.find(n => n.id === id);
      const x = inicio + i * ancho;
      const hecho = i < o.agregados;
      const toca = estacion === 'preparar' && i === o.agregados;

      if (toca) {
        caja(x - 12, 229, 24, 24, 7, '#f8e6bd');
        borde(x - 12, 229, 24, 24, 7, COL.oroOscuro, 1.5);
      }

      if (oculta === 'total' && !hecho) {
        texto('?', x, 242, {
          tam: 14, peso: 900, color: COL.suave, alin: 'center'
        });

        return;
      }

      ctx.globalAlpha = hecho ? .35 : 1;
      texto(ingrediente.emoji, x, 242, { tam: 15, alin: 'center' });
      ctx.globalAlpha = 1;

      if (hecho) {
        texto('✓', x + 7, 249, {
          tam: 11, peso: 900, color: COL.verde, alin: 'center'
        });
      }
    });

    // En los dias de memoria toda la nota se puede tocar
    // para verla un momento.

    notaTocable = !!dias[juego.dia].memoria;

    if (oculta) {
      caja(178, 257, 122, 28, 9, '#f8e6bd');
      borde(178, 257, 122, 28, 9, COL.oroOscuro, 1.5);

      texto('👀 Ver nota', 239, 272, {
        tam: 12, peso: 800, alin: 'center'
      });

      return;
    }

    const marca = !o.detenido ? ''
      : o.puntoLogrado === o.punto ? '✓ ' : '✗ ';

    texto(
      marca + 'Punto: ' + punto.nombres[o.punto],
      176, 264, {
        tam: 11, max: 128,
        peso: estacion === 'coccion' ? 900 : 700,
        color: estacion === 'coccion' ? COL.rojo : COL.texto
      }
    );

    texto('Con: ' + lista(o.coberturas), 176, 280, {
      tam: 11, max: 128,
      peso: estacion === 'decorar' ? 900 : 700,
      color: estacion === 'decorar' ? COL.rojo : COL.texto
    });

    // Tiempo que queda del vistazo.

    if (o.vistazo > 0) {
      caja(178, 287, Math.max(3, 122 * o.vistazo / VISTAZO), 3, 1.5,
        COL.oroOscuro);
    }
  }

  function indicacion(cadena, color) {
    texto(cadena, ANCHO / 2, 305, {
      tam: 12, peso: 800, alin: 'center', max: 300,
      color: color || COL.vino
    });
  }

  // ------------------------------------------------------------
  // Pantallas
  // ------------------------------------------------------------

  const pantallas = {
    menu() {
      anuncio = 'Rabanito Café. Toca Abrir la cafetería para empezar.';

      texto('¡Atiende tu cafetería!', ANCHO / 2, 202, {
        tam: 17, peso: 900, alin: 'center', color: COL.vino
      });

      [
        'Toma el pedido del cliente',
        'Agrega los ingredientes en orden',
        'Detén la flecha en el punto pedido',
        'Decora y entrega para ganar estrellas'
      ].forEach((paso, i) => {
        const y = 230 + i * 24;

        ctx.fillStyle = COL.verde;
        ctx.beginPath();
        ctx.arc(30, y, 9, 0, Math.PI * 2);
        ctx.fill();

        texto(String(i + 1), 30, y + 1, {
          tam: 11, peso: 900, color: '#ffffff', alin: 'center'
        });

        texto(paso, 46, y + 1, { tam: 12, max: 264 });
      });

      texto(
        'Cinco días. El primero es de práctica, sin prisa.',
        ANCHO / 2, 332,
        { tam: 11, color: COL.suave, alin: 'center', max: 300 }
      );

      boton({
        x: 20, y: 350, w: 280, h: 58,
        texto: '▶ Abrir la cafetería',
        etiqueta: 'Abrir la cafetería',
        tam: 16,
        resaltar: true,
        accion: iniciar
      });

      texto(
        'Modo práctica: no entrega copitos.',
        ANCHO / 2, 419,
        { tam: 10, color: COL.suave, alin: 'center' }
      );
    },

    pedido() {
      const o = juego.orden;
      const receta = recetas[o.receta];
      const punto = puntos[receta.tipo];
      const llego = juego.t >= LLEGADA;
      const memoria = dias[juego.dia].memoria;
      const pasos = receta.pasos.map(buscarIngrediente);

      caja(10, 188, 300, 150, 12, COL.tarjeta);
      borde(10, 188, 300, 150, 12, COL.linea, 2);

      if (!llego) {
        anuncio = 'Llega un cliente.';

        texto('Llega un cliente…', ANCHO / 2, 262, {
          tam: 14, peso: 800, color: COL.suave, alin: 'center'
        });
      } else {
        anuncio = o.cliente.nombre + ' pide: ' + receta.nombre +
          '. Lleva: ' + pasos.map(i => i.nombre).join(', ') +
          '. Punto: ' + punto.nombres[o.punto] +
          '. Con: ' + lista(o.coberturas) + '.' +
          (memoria ? ' Memorízalo: la nota se tapará.' : '');

        texto(o.cliente.nombre + ' dice: ¡Hola! Quisiera…', 24, 206, {
          tam: 11, peso: 800, color: COL.suave, max: 274
        });

        texto(receta.emoji + '  ' + receta.nombre, 24, 229, {
          tam: 15, peso: 900, color: COL.vino, max: 274
        });

        texto(
          '🥄  Lleva: ' + pasos.map(i => i.emoji).join(' → '),
          24, 254, { tam: 13, peso: 800, max: 274 }
        );

        texto('♨️  Punto: ' + punto.nombres[o.punto], 24, 278, {
          tam: 13, peso: 800, max: 274
        });

        texto('✨  Con: ' + lista(o.coberturas), 24, 302, {
          tam: 13, peso: 800, max: 274
        });

        texto('Paga hasta ' + receta.precio + ' 🪙', 24, 324, {
          tam: 10, color: COL.suave
        });
      }

      if (dias[juego.dia].pistas && llego) {
        texto('Toca el botón para anotar el pedido', ANCHO / 2, 351, {
          tam: 11, peso: 800, color: COL.vino, alin: 'center'
        });
      } else if (memoria && llego) {
        texto(
          memoria === 'total'
            ? '🧠 Memoriza todo: la nota se tapará'
            : '🧠 Memoriza el punto y las coberturas',
          ANCHO / 2, 351,
          { tam: 11, peso: 800, color: COL.vino, alin: 'center' }
        );
      }

      boton({
        x: 20, y: 364, w: 280, h: 58,
        texto: '📝 Tomar pedido',
        etiqueta: 'Tomar pedido',
        tam: 16,
        apagado: !llego,
        resaltar: dias[juego.dia].pistas,
        accion: tomarPedido
      });
    },

    preparar() {
      const o = juego.orden;
      const receta = recetas[o.receta];
      const pistas = dias[juego.dia].pistas;
      const completo = o.agregados === receta.pasos.length;

      const siguiente = completo ? null : ingredientes.find(
        i => i.id === receta.pasos[o.agregados]
      );

      // El ultimo dia los ingredientes tambien estan tapados.

      const oculta = tapado(o) === 'total';

      dibujarMesa(o, 'preparar');

      if (completo) {
        anuncio = 'Ingredientes listos.';
        indicacion('¡Ingredientes listos!', COL.verde);
      } else if (o.fallo > 0) {
        anuncio = oculta
          ? 'Ese no era. Si no recuerdas la receta, toca Ver nota.'
          : 'Ese no era. Siguiente ingrediente: ' +
            siguiente.nombre + '.';

        indicacion(oculta
          ? '¡Ese no era! Toca la nota para verla'
          : '¡Ese no era! Mira la nota del pedido', COL.rojo);
      } else {
        anuncio = oculta
          ? 'Preparar de memoria: ' + receta.nombre +
            '. Ingrediente ' + (o.agregados + 1) +
            ' de ' + receta.pasos.length + '.'
          : 'Preparar. Siguiente ingrediente: ' +
            siguiente.nombre + '.';

        indicacion(pistas
          ? 'Toca: ' + siguiente.emoji + ' ' + siguiente.nombre
          : oculta ? 'Prepara la receta de memoria'
            : 'Agrega los ingredientes en orden');
      }

      const lugares = [
        [10, 318], [113, 318], [216, 318], [61, 374], [164, 374]
      ];

      ingredientes.forEach((ingrediente, i) => {
        boton({
          x: lugares[i][0], y: lugares[i][1], w: 94, h: 52,
          texto: ingrediente.nombre,
          icono: ingrediente.emoji,
          apagado: completo,
          resaltar: pistas && siguiente &&
            siguiente.id === ingrediente.id,
          accion: () => agregar(ingrediente.id)
        });
      });
    },

    coccion() {
      const o = juego.orden;
      const punto = puntos[recetas[o.receta].tipo];

      // En los dias de memoria la barra no dice cual es el punto
      // pedido hasta que se detiene la flecha.

      const oculta = !!tapado(o) && !o.detenido;

      dibujarMesa(o, 'coccion');

      if (o.detenido) {
        anuncio = o.textoPunto + ' ' + o.notaPunto + ' de 100.';

        indicacion(o.textoPunto,
          o.notaPunto >= 80 ? COL.verde : COL.rojo);
      } else if (oculta) {
        anuncio = punto.verbo + '. Toca Listo cuando la flecha ' +
          'esté en el punto que pidió el cliente.';

        indicacion('Detén la flecha en el punto que pidió');
      } else {
        anuncio = punto.verbo + '. Toca Listo cuando la flecha ' +
          'esté en ' + punto.nombres[o.punto] + '.';

        indicacion(
          'Toca ¡Listo! con la flecha en: ' + punto.nombres[o.punto]
        );
      }

      // Barra con las tres zonas.

      const x0 = 20;
      const y0 = 328;
      const ancho = 280;
      const tercio = ancho / 3;

      ctx.save();
      trazo(x0, y0, ancho, 28, 9);
      ctx.clip();

      punto.nombres.forEach((nombre, i) => {
        rect(x0 + i * tercio, y0, tercio + 1, 28, punto.colores[i]);

        if (!oculta && i !== o.punto) {
          rect(x0 + i * tercio, y0, tercio + 1, 28, '#fff3df99');
        }
      });

      ctx.restore();

      punto.nombres.forEach((nombre, i) => {
        const pedido = !oculta && i === o.punto;
        const encendida = oculta || pedido;

        texto(nombre, x0 + (i + .5) * tercio, y0 + 15, {
          tam: 10, alin: 'center', max: tercio - 8,
          peso: pedido ? 900 : oculta ? 800 : 700,
          color: !encendida ? COL.suave
            : punto.claro[i] ? '#ffffff' : COL.texto
        });
      });

      borde(x0, y0, ancho, 28, 9, COL.linea, 2);

      if (!oculta) {
        borde(
          x0 + o.punto * tercio + 1.5, y0 + 1.5,
          tercio - 3, 25, 8, COL.texto, 3
        );
      }

      // Flecha.

      const xf = x0 + o.marcador * ancho;

      rect(xf - 1.5, y0 - 2, 3, 32, COL.texto);

      ctx.fillStyle = COL.texto;
      ctx.beginPath();
      ctx.moveTo(xf - 8, y0 - 13);
      ctx.lineTo(xf + 8, y0 - 13);
      ctx.lineTo(xf, y0 - 2);
      ctx.closePath();
      ctx.fill();

      boton({
        x: 20, y: 368, w: 280, h: 56,
        texto: '¡Listo!',
        etiqueta: 'Listo',
        tam: 18,
        color: COL.rojo,
        sombra: COL.rojoOscuro,
        apagado: o.detenido,
        accion: detener
      });
    },

    decorar() {
      const o = juego.orden;
      const pistas = dias[juego.dia].pistas;

      const faltan = o.coberturas.filter(
        c => !o.elegidas.includes(c)
      );

      const sobran = o.elegidas.filter(
        c => !o.coberturas.includes(c)
      );

      const exacto = !faltan.length && !sobran.length;

      dibujarMesa(o, 'decorar');

      anuncio = tapado(o)
        ? 'Decorar con lo que pidió el cliente. Después toca Entregar.'
        : 'Decorar con: ' + lista(o.coberturas) +
          '. Después toca Entregar.';

      if (!pistas) {
        indicacion('Elige lo que pidió y toca Entregar');
      } else if (exacto) {
        indicacion('¡Así es! Ahora toca Entregar', COL.verde);
      } else if (sobran.length) {
        indicacion('Quita: ' + lista(sobran), COL.rojo);
      } else {
        indicacion('Agrega: ' + lista(faltan));
      }

      coberturas.forEach((cobertura, i) => {
        boton({
          x: 10 + i % 3 * 103,
          y: 318 + Math.floor(i / 3) * 56,
          w: 94, h: 52,
          texto: cobertura.nombre,
          dibujo: iconos[cobertura.id],
          elegido: o.elegidas.includes(cobertura.id),
          resaltar: pistas && faltan.includes(cobertura.id),
          accion: () => alternarCobertura(cobertura.id)
        });
      });

      boton({
        x: 216, y: 374, w: 94, h: 52,
        texto: 'Entregar',
        icono: '🍽️',
        color: COL.rojo,
        sombra: COL.rojoOscuro,
        resaltar: pistas && exacto,
        accion: entregar
      });
    },

    entrega() {
      const o = juego.orden;
      const ultimo = juego.indice + 1 === juego.clientes.length;

      const memoria = dias[juego.dia].memoria;

      anuncio = 'Pedido de ' + o.cliente.nombre + ': ' +
        o.estrellas + ' de 5 estrellas. Ganaste ' +
        (o.pago + o.bono) + ' monedas.' +
        (o.bono
          ? ' Incluye ' + o.bono + ' de bono de memoria.' : '');

      caja(10, 188, 300, 170, 12, COL.tarjeta);
      borde(10, 188, 300, 170, 12, COL.linea, 2);

      texto('Pedido de ' + o.cliente.nombre, ANCHO / 2, 205, {
        tam: 13, peso: 900, color: COL.vino, alin: 'center', max: 280
      });

      const filas = [
        ['Preparación', o.notas.preparacion],
        ['Punto', o.notas.punto],
        ['Decoración', o.notas.decoracion],
        [
          dias[juego.dia].paciencia ? 'Espera' : 'Espera (sin prisa)',
          o.notas.espera
        ]
      ];

      filas.forEach(([nombre, nota], i) => {
        const y = 228 + i * 21;
        const crece = calma ? 1 : Math.min(1, juego.t / .5);

        texto(nombre, 24, y, { tam: 11, peso: 800, max: 100 });

        caja(130, y - 4, 130, 8, 4, '#eadfd3');

        if (nota > 0) {
          caja(130, y - 4, Math.max(8, 130 * nota / 100 * crece), 8, 4,
            nota >= 80 ? COL.verde : nota >= 50 ? COL.oroOscuro : COL.rojo);
        }

        texto(String(nota), 296, y, {
          tam: 11, peso: 900, alin: 'right'
        });
      });

      const visibles = calma ? 5 : Math.floor((juego.t - .3) / .15);

      estrellas(ANCHO / 2, memoria ? 312 : 316, o.estrellas, 20, visibles);

      texto('+' + (o.pago + o.bono) + ' 🪙', ANCHO / 2,
        memoria ? 333 : 342,
        { tam: 14, peso: 900, color: COL.verde, alin: 'center' });

      if (memoria) {
        texto(
          o.bono ? '🧠 Incluye +' + o.bono + ' por hacerlo de memoria'
            : o.vistazos ? 'Sin bono de memoria: miraste la nota'
              : 'Sin bono de memoria: hacen falta 4 estrellas',
          ANCHO / 2, 349,
          {
            tam: 10, peso: 800, alin: 'center', max: 280,
            color: o.bono ? COL.verde : COL.suave
          }
        );
      }

      boton({
        x: 20, y: 368, w: 280, h: 56,
        texto: ultimo ? 'Cerrar el día ›' : 'Siguiente cliente ›',
        etiqueta: ultimo ? 'Cerrar el día' : 'Siguiente cliente',
        tam: 16,
        accion: continuar
      });
    },

    resumen() {
      const atendidos = juego.clientes.length;
      const promedio = juego.estrellasDia / atendidos;
      const ultimo = juego.dia + 1 === dias.length;

      const manana = ultimo ? ''
        : 'Mañana: ' + dias[juego.dia + 1].novedad;

      anuncio = 'Día ' + (juego.dia + 1) + ' terminado. ' +
        atendidos + ' clientes atendidos. Promedio de ' +
        promedio.toFixed(1) + ' estrellas. ' + manana;

      caja(10, 190, 300, 166, 12, COL.tarjeta);
      borde(10, 190, 300, 166, 12, COL.linea, 2);

      texto('¡Día ' + (juego.dia + 1) + ' terminado!', ANCHO / 2, 210, {
        tam: 16, peso: 900, color: COL.vino, alin: 'center'
      });

      estrellas(ANCHO / 2, 238, Math.round(promedio), 20, 5);

      const filas = [
        ['Clientes atendidos', String(atendidos)],
        ['Promedio del día', promedio.toFixed(1) + ' ★'],
        ['Ganancia del día', '+' + juego.monedasDia + ' 🪙'],
        ['Total acumulado', juego.monedas + ' 🪙']
      ];

      filas.forEach(([nombre, valor], i) => {
        const y = 266 + i * 20;

        texto(nombre, 26, y, { tam: 12 });
        texto(valor, 294, y, { tam: 12, peso: 900, alin: 'right' });
      });

      texto(
        ultimo ? '¡Completaste la temporada!' : manana,
        ANCHO / 2, 344,
        {
          tam: 11, peso: 800, alin: 'center', max: 284,
          color: ultimo ? COL.suave : COL.vino
        }
      );

      boton({
        x: 20, y: 368, w: 280, h: 56,
        texto: ultimo
          ? 'Ver resultado final ›'
          : 'Empezar el día ' + (juego.dia + 2) + ' ›',
        etiqueta: ultimo ? 'Ver resultado final' : 'Empezar el siguiente día',
        tam: 16,
        accion: siguienteDia
      });
    },

    fin() {
      const promedio = juego.pedidos
        ? juego.estrellas / juego.pedidos : 0;

      const rango = promedio >= 4.5 ? 'Maestro del café navideño'
        : promedio >= 3.8 ? 'Barista estrella'
          : promedio >= 3 ? 'Barista en camino'
            : 'Aprendiz con entusiasmo';

      anuncio = 'Temporada terminada. ' + rango + '. Promedio de ' +
        promedio.toFixed(1) + ' estrellas y ' +
        juego.monedas + ' monedas.';

      caja(10, 190, 300, 166, 12, COL.tarjeta);
      borde(10, 190, 300, 166, 12, COL.oro, 2);

      texto('🏆 ¡Temporada terminada!', ANCHO / 2, 208, {
        tam: 16, peso: 900, color: COL.vino, alin: 'center'
      });

      texto(rango, ANCHO / 2, 229, {
        tam: 13, peso: 900, color: COL.verde, alin: 'center', max: 280
      });

      estrellas(ANCHO / 2, 252, Math.round(promedio), 20, 5);

      const filas = [
        ['Pedidos perfectos',
          juego.perfectos + ' de ' + juego.pedidos],
        ['Hechos de memoria',
          juego.memoria + ' de ' + juego.memoriaPosible],
        ['Promedio', promedio.toFixed(1) + ' ★'],
        ['Monedas ganadas', juego.monedas + ' 🪙']
      ];

      filas.forEach(([nombre, valor], i) => {
        const y = 275 + i * 17;

        texto(nombre, 26, y, { tam: 12 });
        texto(valor, 294, y, { tam: 12, peso: 900, alin: 'right' });
      });

      texto(
        'Modo práctica: no se depositaron copitos.',
        ANCHO / 2, 347,
        { tam: 10, color: COL.suave, alin: 'center' }
      );

      boton({
        x: 20, y: 368, w: 280, h: 56,
        texto: '🎮 Volver a jugar',
        etiqueta: 'Volver a jugar',
        tam: 16,
        accion: iniciar
      });
    }
  };

  // ------------------------------------------------------------
  // Dibujo general, tamano y ciclo
  // ------------------------------------------------------------

  let firmaBotones = '';
  let anuncioPrevio = '';

  // Copia los botones del recuadro a botones reales (invisibles)
  // para que se pueda jugar con teclado o lector de pantalla.

  function sincronizar() {
    const firma = botones.map(
      b => b.etiqueta + (b.apagado ? '\u0000' : '')
    ).join('\u0001');

    if (firma !== firmaBotones) {
      firmaBotones = firma;

      const foco = document.activeElement;
      const conFoco = !!foco && foco.parentNode === espejo;

      botones.forEach((b, i) => {
        let copia = espejo.children[i];

        if (!copia) {
          copia = document.createElement('button');
          copia.type = 'button';
          espejo.append(copia);
        }

        // aria-disabled en vez de disabled: asi el boton
        // no pierde el foco del teclado mientras espera.

        copia.hidden = false;
        copia.textContent = b.etiqueta;
        copia.setAttribute('aria-disabled', String(b.apagado));
      });

      for (let i = botones.length; i < espejo.children.length; i++) {
        espejo.children[i].hidden = true;
      }

      if (conFoco && foco.hidden && espejo.firstElementChild) {
        espejo.firstElementChild.focus();
      }
    }

    if (anuncio !== anuncioPrevio) {
      anuncioPrevio = anuncio;
      vivo.textContent = anuncio;
    }
  }

  function dibujarFoco() {
    const foco = document.activeElement;

    if (!foco || foco.parentNode !== espejo) return;

    const b = botones.find(x => x.etiqueta === foco.textContent);

    if (b) borde(b.x - 3, b.y - 3, b.w + 6, b.h + 6, 13, '#1d6fd6', 3);
  }

  function dibujar() {
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 1;

    botones = [];
    anuncio = '';
    notaTocable = false;

    rect(0, 0, ANCHO, ALTO, COL.crema);

    dibujarEncabezado();
    dibujarEscena();
    dibujarPasos();

    pantallas[juego.pantalla]();

    // La nota va al final de la lista para que los demas
    // botones no cambien de lugar para quien usa teclado.

    if (notaTocable) {
      botones.push({
        x: 168, y: 188, w: 142, h: 104,
        etiqueta: 'Ver nota',
        accion: verNota,
        apagado: juego.orden.vistazo > 0
      });
    }

    dibujarFoco();
    sincronizar();
  }

  let aLaVista = true;

  function enPantalla() {
    return aLaVista &&
      !document.hidden &&
      !pagina.hidden &&
      canvas.clientWidth > 0;
  }

  // Ajusta la resolucion interna al tamano real en pantalla
  // para que el texto se vea nitido.

  function ajustar() {
    const ancho = canvas.clientWidth;

    if (!ancho) return false;

    const densidad = Math.min(window.devicePixelRatio || 1, 3);
    const w = Math.round(ancho * densidad);
    const h = Math.round(w * ALTO / ANCHO);

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    escala = w / ANCHO;

    return true;
  }

  let animacion = 0;
  let ultimo = 0;

  function cuadro(marca) {
    animacion = 0;

    if (!enPantalla()) return;

    const dt = ultimo
      ? Math.min((marca - ultimo) / 1000, .05) : 0;

    ultimo = marca;

    actualizar(dt);
    dibujar();

    animacion = requestAnimationFrame(cuadro);
  }

  function asegurarCiclo() {
    if (animacion || !enPantalla()) return;

    if (!ajustar()) return;

    ultimo = 0;
    animacion = requestAnimationFrame(cuadro);
  }

  // ------------------------------------------------------------
  // Toques, teclado y botones de la pagina
  // ------------------------------------------------------------

  function posicion(evento) {
    const marco = canvas.getBoundingClientRect();

    return {
      x: (evento.clientX - marco.left) * ANCHO / marco.width,
      y: (evento.clientY - marco.top) * ALTO / marco.height
    };
  }

  function botonEn(x, y) {
    for (let i = botones.length - 1; i >= 0; i--) {
      const b = botones[i];

      if (
        !b.apagado &&
        x >= b.x && x <= b.x + b.w &&
        y >= b.y && y <= b.y + b.h
      ) {
        return b;
      }
    }

    return null;
  }

  function ejecutar(b) {
    activarAudio();

    b.accion();

    if (jugando()) iniciarMusica();

    asegurarCiclo();
  }

  canvas.addEventListener('pointerdown', e => {
    if (e.target !== canvas) return;

    activarAudio();

    const p = posicion(e);
    const b = botonEn(p.x, p.y);

    if (b) presion = { etiqueta: b.etiqueta, hasta: reloj + .18 };
  });

  canvas.addEventListener('click', e => {
    if (e.target !== canvas) return;

    const p = posicion(e);
    const b = botonEn(p.x, p.y);

    if (b) ejecutar(b);
  });

  canvas.addEventListener('pointermove', e => {
    if (e.target !== canvas || e.pointerType !== 'mouse') return;

    const p = posicion(e);

    canvas.style.cursor = botonEn(p.x, p.y) ? 'pointer' : 'default';
  });

  espejo.addEventListener('click', e => {
    const copia = e.target.closest('button');

    if (!copia) return;

    const b = botones.find(
      x => x.etiqueta === copia.textContent && !x.apagado
    );

    if (b) ejecutar(b);
  });

  seccion.querySelector('#cafe-musica').onclick = e => {
    activarAudio();
    musica = !musica;

    e.currentTarget.textContent =
      musica ? '🎵 Música: ON' : '🎵 Música: OFF';
  };

  seccion.querySelector('#cafe-efectos').onclick = e => {
    activarAudio();
    efectos = !efectos;

    e.currentTarget.textContent =
      efectos ? '🔔 Sonidos: ON' : '🔔 Sonidos: OFF';
  };

  // Reiniciar pide tocar dos veces para no perder la partida
  // por accidente.

  const botonReiniciar = seccion.querySelector('#cafe-reiniciar');
  let esperaReinicio = null;

  function restaurarReinicio() {
    clearTimeout(esperaReinicio);
    esperaReinicio = null;
    botonReiniciar.textContent = '↺ Reiniciar';
  }

  botonReiniciar.onclick = () => {
    if (!jugando()) {
      restaurarReinicio();
      volverAlMenu();
      asegurarCiclo();
      return;
    }

    if (!esperaReinicio) {
      botonReiniciar.textContent = '¿Seguro? Toca otra vez';
      esperaReinicio = setTimeout(restaurarReinicio, 3000);
      return;
    }

    restaurarReinicio();
    volverAlMenu();
    asegurarCiclo();
  };

  // El ciclo se detiene solo cuando el juego no esta a la vista
  // y vuelve a arrancar cuando reaparece.

  if (window.ResizeObserver) {
    new ResizeObserver(() => {
      if (ajustar()) {
        if (animacion) return;

        dibujar();
        asegurarCiclo();
      }
    }).observe(canvas);
  }

  // Si el recuadro sale de la vista (por ejemplo, mientras se
  // juega Rabanito Saltarin), la partida queda en pausa.

  if (window.IntersectionObserver) {
    new IntersectionObserver(entradas => {
      aLaVista = entradas[entradas.length - 1].isIntersecting;
      asegurarCiclo();
    }).observe(canvas);
  }

  window.addEventListener('resize', asegurarCiclo);

  document.addEventListener('visibilitychange', asegurarCiclo);

  document.querySelectorAll('[data-pagina]').forEach(b => {
    b.addEventListener('click', () => {
      setTimeout(asegurarCiclo, 0);
    });
  });

  // Evitar que suenen los dos minijuegos a la vez.

  ['iniciar-juego', 'practicar-juego'].forEach(id => {
    document.getElementById(id)
      ?.addEventListener('click', detenerMusica);
  });

  // Al cerrar sesion, la partida no queda abierta para otra persona.

  document.getElementById('cerrar-sesion')
    ?.addEventListener('click', () => {
      restaurarReinicio();
      volverAlMenu();
    });

  asegurarCiclo();

})();
