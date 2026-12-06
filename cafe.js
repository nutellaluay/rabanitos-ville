(() => {
  'use strict';

  const pagina = document.getElementById('pagina-juego');
  if (!pagina || document.getElementById('rabanito-cafe')) return;

  const ingredientes = [
    { nombre: 'Leche', emoji: '🥛', precio: 8 },
    { nombre: 'Chocolate', emoji: '🍫', precio: 12 },
    { nombre: 'Harina', emoji: '🌾', precio: 6 },
    { nombre: 'Café', emoji: '☕', precio: 10 },
    { nombre: 'Azúcar', emoji: '🍬', precio: 4 }
  ];

  const recetas = [
    {
      nombre: 'Chocolate del Polo Norte',
      emoji: '🍫',
      precio: 35,
      requiere: [1, 1, 0, 0, 0]
    },
    {
      nombre: 'Galletitas de Santa',
      emoji: '🍪',
      precio: 25,
      requiere: [0, 0, 1, 0, 1]
    },
    {
      nombre: 'Latte de Nochebuena',
      emoji: '☕',
      precio: 32,
      requiere: [1, 0, 0, 1, 0]
    },
    {
      nombre: 'Pastel de Navidad',
      emoji: '🍰',
      precio: 55,
      requiere: [0, 1, 2, 0, 1]
    },
    {
      nombre: 'Moca del reno',
      emoji: '🧋',
      precio: 50,
      requiere: [1, 1, 0, 1, 0]
    }
  ];

  const nombres = [
    'Mochi', 'Canela', 'Bombón', 'Copito',
    'Rodolfo', 'Fresita', 'Miel', 'Nuez',
    'Trufa', 'Pompón', 'Lulú', 'Galletita'
  ];

  const colores = [
    '#b52f45', '#497c65', '#c68aaf',
    '#829bc5', '#a97950', '#d45065'
  ];

  const niveles = [
    { clientes: 3, gasto: 8, stock: 8, recetas: 3 },
    { clientes: 4, gasto: 12, stock: 8, recetas: 3 },
    { clientes: 5, gasto: 18, stock: 7, recetas: 5 },
    { clientes: 6, gasto: 25, stock: 7, recetas: 5 },
    { clientes: 7, gasto: 32, stock: 6, recetas: 5 },
    { clientes: 8, gasto: 40, stock: 6, recetas: 5 },
    { clientes: 10, gasto: 50, stock: 7, recetas: 5 }
  ];

  const eventos = [
    {
      nombre: '🎄 Un día tranquilo',
      texto: 'Los precios son normales.',
      costo: 100, venta: 100, stock: 0
    },
    {
      nombre: '🌨️ Tormenta de nieve',
      texto: 'Los ingredientes cuestan 30% más.',
      costo: 130, venta: 100, stock: 0
    },
    {
      nombre: '🎁 Oferta navideña',
      texto: 'Los ingredientes cuestan 20% menos.',
      costo: 80, venta: 100, stock: 0
    },
    {
      nombre: '⭐ Clientes especiales',
      texto: 'Los pedidos pagan 20% más.',
      costo: 100, venta: 120, stock: 0
    },
    {
      nombre: '❄️ Escasez de ingredientes',
      texto: 'El proveedor tiene menos existencias.',
      costo: 110, venta: 100, stock: -2
    }
  ];

  let estado = null;
  let audio = null;
  let musica = true;
  let efectos = true;
  let temporizador = null;
  let notaActual = 0;

  // Musica navidena instrumental.
  // We Wish You a Merry Christmas.

  const melodia = [
    67,72,72,74,72,71,69,69,
    69,74,74,76,74,72,71,67,
    67,76,76,77,76,74,72,69,
    67,67,69,74,71,72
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

  function tono(nota, duracion, volumen, tipo = 'triangle') {
    if (!audio || audio.state !== 'running') return;

    try {
      const oscilador = audio.createOscillator();
      const ganancia = audio.createGain();
      const ahora = audio.currentTime;

      oscilador.type = tipo;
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
      compra: [76, 84],
      pedido: [72, 76, 79],
      dia: [67, 72, 76],
      premio: [72, 76, 79, 84],
      error: [55, 48]
    }[tipo] || [72];

    notas.forEach((nota, i) => {
      setTimeout(() => {
        if (efectos && !document.hidden &&
            !pagina.hidden) {
          tono(nota, .16, .06);
        }
      }, i * 100);
    });
  }

  function iniciarMusica() {
    activarAudio();

    if (temporizador) return;

    temporizador = setInterval(() => {
      if (!musica || document.hidden ||
          pagina.hidden || !estado ||
          estado.terminado) return;

      tono(
        melodia[notaActual % melodia.length],
        .32, .025
      );

      notaActual++;
    }, 360);
  }

  function detenerMusica() {
    clearInterval(temporizador);
    temporizador = null;
  }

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
        overflow:hidden;
        box-sizing:border-box;
      }

      #rabanito-cafe h2 {
        color:#fff3df;
        text-align:center;
      }

      #rabanito-cafe .cafe-card {
        background:#fff3df;
        color:#593b35;
        border-radius:14px;
        padding:13px;
        margin:12px 0;
      }

      #rabanito-cafe .cafe-grid {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:8px;
      }

      #rabanito-cafe .cafe-item {
        background:#fffdf8;
        border-radius:10px;
        padding:10px;
        text-align:center;
        min-width:0;
        overflow-wrap:anywhere;
      }

      #rabanito-cafe button {
        background:#497c65;
        color:#fff;
        border:0;
        border-radius:9px;
        padding:11px 6px;
        margin:5px 0;
        width:100%;
        font-size:13px;
        cursor:pointer;
        touch-action:manipulation;
      }

      #rabanito-cafe button:disabled {
        opacity:.45;
        cursor:not-allowed;
      }

      #rabanito-cafe .cafe-cliente {
        display:flex;
        align-items:center;
        gap:10px;
        background:#fffdf8;
        padding:10px;
        border-radius:12px;
        margin:8px 0;
      }

      #rabanito-cafe .cafe-cliente-info {
        flex:1;
        min-width:0;
        overflow-wrap:anywhere;
      }

      #rabanito-cafe .cafe-cliente-info p {
        margin:5px 0;
        font-size:13px;
      }

      #rabanito-cafe .cafe-avatar {
        width:70px;
        flex-shrink:0;
        image-rendering:pixelated;
        animation:cafe-bob 1.8s steps(2) infinite;
      }

      #rabanito-cafe .cafe-feliz {
        animation:cafe-jump .45s ease-out;
      }

      #rabanito-cafe .cafe-servido {
        background:#e5efdd;
      }

      #rabanito-cafe .cafe-escena {
        width:100%;
        display:block;
        border-radius:14px;
        image-rendering:pixelated;
      }

      #rabanito-cafe summary {
        cursor:pointer;
        font-weight:bold;
      }

      #rabanito-cafe details p {
        font-size:14px;
        line-height:1.5;
      }

      @keyframes cafe-bob {
        50% {transform:translateY(-3px);}
      }

      @keyframes cafe-jump {
        50% {transform:translateY(-12px);}
      }

      @media(max-width:420px) {
        #rabanito-cafe {padding:10px;}
        #rabanito-cafe .cafe-avatar {width:48px;}
      }

      @media(prefers-reduced-motion:reduce) {
        #rabanito-cafe .cafe-avatar {
          animation:none;
        }
      }
    </style>

    <h2>☕ Rabanito Café</h2>

    <p style="text-align:center">
      Tu pequeña cafetería navideña
    </p>

    <canvas class="cafe-escena"
      width="320" height="130"></canvas>

    <div class="cafe-grid">
      <button id="cafe-musica">🎵 Música: ON</button>
      <button id="cafe-efectos">🔔 Sonidos: ON</button>
    </div>

    <details class="cafe-card">
      <summary>📖 ¿Cómo jugar?</summary>

      <p><b>1. Revisa los pedidos.</b>
      Cada Rabanito quiere una bebida o un postre.</p>

      <p><b>2. Compra ingredientes.</b>
      Administra tus 100 monedas iniciales.
      Los proveedores tienen existencias limitadas.</p>

      <p><b>3. Prepara y vende.</b>
      Usa los ingredientes indicados en cada receta.</p>

      <p><b>4. Planifica tus compras.</b>
      Los precios cambian según los eventos.
      Los ingredientes sobrantes pasan al día siguiente.</p>

      <p><b>5. Cierra el día.</b>
      Deberás pagar los gastos de la cafetería.
      Los clientes pendientes se irán insatisfechos.</p>

      <p><b>6. Sobrevive siete días.</b>
      Cada día será más difícil.
      Si no puedes pagar los gastos, perderás.</p>

      <p>💡 Puedes mejorar tu despensa y negociar
      descuentos con el proveedor.</p>

      <p>No hay cronómetro. Piensa antes de gastar.</p>

      <p>Las monedas de la cafetería no son
      los copitos de tu villa.</p>

      <p>Esta versión es de práctica.
      No entrega copitos reales.</p>
    </details>

    <button id="cafe-iniciar">
      🎮 Abrir mi cafetería
    </button>

    <div id="cafe-contenido"></div>
  `;

  pagina.append(seccion);

  const contenido = seccion.querySelector('#cafe-contenido');

  // Ilustracion de la cafeteria en pixel art.

  function dibujarEscena() {
    const canvas = seccion.querySelector('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    function rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }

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
      rect(
        23 + i * 17 % 68,
        20 + i * 11 % 37,
        2, 2, '#ffffff'
      );
    }

    rect(56, 17, 4, 56, '#815044');
    rect(21, 43, 74, 4, '#815044');

    // Guirnalda y luces.

    for (let i = 0; i < 20; i++) {
      rect(i * 16, 3 + i % 2 * 3,
        16, 5, '#497c65');

      rect(i * 16 + 6, 8 + i % 2 * 3,
        4, 4, i % 2 ? '#f6d27a' : '#c84655');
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
      rect(278 - ancho / 2,
        32 + i * 13,
        ancho, 16, '#497c65');

      rect(274 + i % 2 * 10,
        38 + i * 13, 4, 4, '#f5d17d');
    }

    rect(275, 23, 7, 10, '#f5d17d');
    rect(271, 27, 15, 3, '#f5d17d');

    // Regalos.

    rect(250, 101, 17, 17, '#b52f45');
    rect(257, 101, 3, 17, '#f5d17d');

    rect(286, 103, 20, 15, '#829bc5');
    rect(294, 103, 3, 15, '#fff3df');
  }

  dibujarEscena();

  // Rabanitos en pixel art.

  function avatar(tipo, feliz) {
    const color = colores[tipo % colores.length];

    const dibujo = document.createElement('canvas');
    dibujo.width = 24;
    dibujo.height = 26;

    dibujo.className = 'cafe-avatar';

    if (feliz) {
      dibujo.classList.add('cafe-feliz');
    }

    const ctx = dibujo.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    function r(x, y, w, h, c) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    }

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

  function nodo(tag, texto, clase) {
    const el = document.createElement(tag);
    if (texto !== undefined) el.textContent = texto;
    if (clase) el.className = clase;
    return el;
  }

  function boton(texto, accion, bloqueado = false) {
    const b = nodo('button', texto);
    b.type = 'button';
    b.disabled = bloqueado;
    b.onclick = () => {
      activarAudio();
      accion();
    };
    return b;
  }

  function tarjeta() {
    return nodo('div', undefined, 'cafe-card');
  }

  function azar(maximo) {
    return Math.floor(Math.random() * maximo);
  }

  function iniciar() {
    activarAudio();

    estado = {
      dia: 1,
      monedas: 100,
      despensa: [3, 2, 3, 2, 3],
      stock: [0, 0, 0, 0, 0],
      capacidad: 20,
      descuento: false,
      atendidos: 0,
      perdidos: 0,
      clientes: [],
      evento: eventos[0],
      terminado: false
    };

    notaActual = 0;
    iniciarMusica();
    nuevoDia();
  }

  function nuevoDia() {
    const nivel = niveles[estado.dia - 1];

    estado.evento = estado.dia <= 2
      ? eventos[0]
      : eventos[azar(eventos.length)];

    estado.stock = ingredientes.map(() =>
      Math.max(2, nivel.stock + estado.evento.stock)
    );

    estado.clientes = Array.from(
      { length: nivel.clientes },
      (_, i) => ({
        nombre: nombres[(i + azar(nombres.length)) %
          nombres.length],
        tipo: azar(6),
        receta: azar(nivel.recetas),
        servido: false
      })
    );

    dibujar();
  }

  function costo(i) {
    const base = ingredientes[i].precio;
    const descuento = estado.descuento ? .85 : 1;

    return Math.ceil(
      base * estado.evento.costo / 100 * descuento
    );
  }

  function venta(receta) {
    return Math.round(
      receta.precio * estado.evento.venta / 100
    );
  }

  function espacio() {
    return estado.despensa.reduce((a, b) => a + b, 0);
  }

  function comprar(i) {
    if (estado.terminado ||
        estado.stock[i] <= 0 ||
        estado.monedas < costo(i) ||
        espacio() >= estado.capacidad) return;

    estado.monedas -= costo(i);
    estado.stock[i]--;
    estado.despensa[i]++;

    sonido('compra');
    dibujar();
  }

  function puedePreparar(receta) {
    return receta.requiere.every(
      (cantidad, i) => estado.despensa[i] >= cantidad
    );
  }

  function servir(i) {
    if (estado.terminado) return;

    const cliente = estado.clientes[i];
    const receta = recetas[cliente.receta];

    if (cliente.servido ||
        !puedePreparar(receta)) return;

    receta.requiere.forEach((cantidad, j) => {
      estado.despensa[j] -= cantidad;
    });

    estado.monedas += venta(receta);
    estado.atendidos++;
    cliente.servido = true;

    sonido('pedido');
    dibujar(i);
  }

  function mejorar(tipo) {
    if (estado.terminado) return;

    if (tipo === 'despensa' &&
        estado.capacidad === 20 &&
        estado.monedas >= 45) {

      estado.monedas -= 45;
      estado.capacidad = 32;

    } else if (tipo === 'proveedor' &&
        !estado.descuento &&
        estado.monedas >= 65) {

      estado.monedas -= 65;
      estado.descuento = true;

    } else return;

    sonido('compra');
    dibujar();
  }

  function terminarDia() {
    if (estado.terminado) return;

    const pendientes = estado.clientes.filter(
      c => !c.servido
    ).length;

    const gasto = niveles[estado.dia - 1].gasto;

    if (!confirm(
      'Pedidos pendientes: ' + pendientes +
      '. Gastos del día: ' + gasto +
      ' monedas. ¿Cerrar cafetería?'
    )) return;

    estado.perdidos += pendientes;
    estado.monedas -= gasto;

    if (estado.monedas < 0) {
      finalizar(false);
      return;
    }

    sonido('dia');

    if (estado.dia === 7) {
      finalizar(true);
      return;
    }

    estado.dia++;
    nuevoDia();
  }

  function dibujar(ultimoServido = -1) {
    contenido.replaceChildren();

    const nivel = niveles[estado.dia - 1];

    const resumen = tarjeta();

    resumen.append(
      nodo('h3', '📅 Día ' + estado.dia + ' de 7'),
      nodo('h3', '🪙 ' + estado.monedas + ' monedas'),
      nodo('p', 'Clientes atendidos: ' + estado.atendidos),
      nodo('p', 'Gastos al cerrar: ' + nivel.gasto + ' 🪙'),
      nodo('strong', estado.evento.nombre),
      nodo('p', estado.evento.texto)
    );

    contenido.append(resumen);

    // Pedidos.

    const pedidos = tarjeta();
    pedidos.append(nodo('h3', '🧣 Clientes de hoy'));

    estado.clientes.forEach((cliente, i) => {
      const receta = recetas[cliente.receta];

      const fila = nodo('div', undefined, 'cafe-cliente');

      if (cliente.servido) {
        fila.classList.add('cafe-servido');
      }

      const info = nodo(
        'div', undefined, 'cafe-cliente-info'
      );

      const requisitos = receta.requiere
        .map((cantidad, j) => cantidad
          ? ingredientes[j].emoji + ' ×' + cantidad
          : '')
        .filter(Boolean)
        .join(' · ');

      info.append(
        nodo('strong', cliente.nombre),
        nodo('p', cliente.servido
          ? '¡Delicioso! Muchas gracias ♡'
          : '¡Hola! ¿Me preparas esto?'),
        nodo('p', receta.emoji + ' ' + receta.nombre),
        nodo('p', 'Necesitas: ' + requisitos),
        nodo('p', 'Venta: ' + venta(receta) + ' 🪙'),
        boton(
          cliente.servido
            ? '✓ Pedido entregado'
            : puedePreparar(receta)
              ? 'Preparar y vender'
              : 'Faltan ingredientes',
          () => servir(i),
          cliente.servido || !puedePreparar(receta)
        )
      );

      fila.append(
        avatar(cliente.tipo, i === ultimoServido),
        info
      );

      pedidos.append(fila);
    });

    contenido.append(pedidos);

    // Despensa.

    const despensa = tarjeta();

    despensa.append(
      nodo('h3', '🛒 Despensa'),
      nodo('p', 'Espacio: ' + espacio() +
        '/' + estado.capacidad)
    );

    const grid = nodo('div', undefined, 'cafe-grid');

    ingredientes.forEach((item, i) => {
      const celda = nodo('div', undefined, 'cafe-item');

      celda.append(
        nodo('h3', item.emoji + ' ' + estado.despensa[i]),
        nodo('p', item.nombre),
        nodo('small', 'Proveedor: ' + estado.stock[i]),
        boton(
          'Comprar · ' + costo(i) + ' 🪙',
          () => comprar(i),
          estado.monedas < costo(i) ||
          estado.stock[i] <= 0 ||
          espacio() >= estado.capacidad
        )
      );

      grid.append(celda);
    });

    despensa.append(grid);
    contenido.append(despensa);

    // Mejoras.

    const mejoras = tarjeta();

    mejoras.append(
      nodo('h3', '🎀 Mejoras de la cafetería'),
      nodo('p', 'Invierte ahora para ahorrar después.'),
      boton(
        estado.capacidad > 20
          ? '✓ Despensa ampliada'
          : 'Ampliar despensa · 45 🪙',
        () => mejorar('despensa'),
        estado.capacidad > 20 || estado.monedas < 45
      ),
      boton(
        estado.descuento
          ? '✓ Descuento activado'
          : 'Descuento del 15% · 65 🪙',
        () => mejorar('proveedor'),
        estado.descuento || estado.monedas < 65
      )
    );

    contenido.append(mejoras);

    contenido.append(
      boton(
        estado.dia === 7
          ? '🏆 Finalizar partida'
          : '🌙 Terminar día',
        terminarDia
      )
    );
  }

  function finalizar(exito) {
    estado.terminado = true;
    detenerMusica();

    contenido.replaceChildren();

    const total = estado.atendidos + estado.perdidos;

    const satisfaccion = total
      ? Math.round(estado.atendidos / total * 100)
      : 0;

    const ganancia = estado.monedas - 100;

    // Los clientes perdidos reducen la puntuacion.

    const puntuacion = Math.max(
      0, ganancia - estado.perdidos * 5
    );

    const recompensa = exito
      ? Math.min(10, Math.floor(puntuacion / 100) * 2)
      : 0;

    sonido(exito ? 'premio' : 'error');

    const resultado = tarjeta();

    resultado.append(
      nodo('h3', exito
        ? '🏆 ¡Sobreviviste los siete días!'
        : '😭 Tu cafetería quedó en bancarrota'),
      nodo('p', 'Monedas finales: ' + estado.monedas),
      nodo('p', 'Ganancia neta: ' + ganancia),
      nodo('p', 'Clientes atendidos: ' + estado.atendidos),
      nodo('p', 'Clientes perdidos: ' + estado.perdidos),
      nodo('p', 'Satisfacción: ' + satisfaccion + '%'),
      nodo('p', 'Puntuación final: ' + puntuacion),
      nodo('h3', 'Premio simulado: ' + recompensa + ' ❄️'),
      nodo('p', 'Modo práctica: no se depositaron copitos.'),
      boton('🎮 Volver a jugar', iniciar)
    );

    contenido.append(resultado);
  }

  seccion.querySelector('#cafe-iniciar').onclick = () => {
    activarAudio();

    if (estado && !estado.terminado &&
        !confirm('¿Reiniciar tu cafetería?')) return;

    iniciar();
  };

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

  // Evitar que suenen los dos minijuegos a la vez.

  ['iniciar-juego', 'practicar-juego', 'cerrar-sesion']
    .forEach(id => {
      document.getElementById(id)
        ?.addEventListener('click', detenerMusica);
    });

})();
    // Estacion interactiva de cocina

  const preparaciones = [
    ['leche', 'chocolate', 'calentar', 'servir'],
    ['harina', 'azucar', 'mezclar', 'moldear',
      'hornear', 'servir'],
    ['cafe', 'preparar', 'leche', 'calentar',
      'servir'],
    ['harina', 'harina', 'chocolate', 'azucar',
      'mezclar', 'hornear', 'decorar', 'servir'],
    ['cafe', 'preparar', 'chocolate', 'leche',
      'mezclar', 'calentar', 'servir']
  ];

  const accionesCocina = [
    ['leche', '🥛 Leche'],
    ['chocolate', '🍫 Chocolate'],
    ['harina', '🌾 Harina'],
    ['cafe', '☕ Café'],
    ['azucar', '🍬 Azúcar'],
    ['mezclar', '🥣 Mezclar'],
    ['moldear', '🍪 Moldear'],
    ['hornear', '🔥 Hornear'],
    ['calentar', '♨️ Calentar'],
    ['preparar', '☕ Preparar café'],
    ['decorar', '✨ Decorar'],
    ['servir', '🍽️ Servir']
  ];

  let cocinando = false;

  const entregarPedido = servir;
  const iniciarCafeOriginal = iniciar;

  iniciar = function() {
    if (cocinando) return;
    iniciarCafeOriginal();
  };

  servir = function(indice) {
    if (cocinando || estado.terminado) return;

    const cliente = estado.clientes[indice];
    const receta = recetas[cliente.receta];

    if (cliente.servido ||
        !puedePreparar(receta)) return;

    cocinando = true;

    const pasos = preparaciones[cliente.receta];

    let progreso = 0;
    let errores = 0;

    const fondo = document.createElement('div');

    fondo.style.cssText = `
      position:fixed;
      inset:0;
      background:rgba(35,18,24,.82);
      z-index:99999;
      display:flex;
      align-items:center;
      justify-content:center;
      padding:12px;
    `;

    const cocina = document.createElement('section');

    cocina.style.cssText = `
      width:100%;
      max-width:440px;
      max-height:90vh;
      overflow:auto;
      background:#fff3df;
      color:#593b35;
      border:4px solid #b52f45;
      border-radius:20px;
      padding:16px;
      text-align:center;
      box-sizing:border-box;
    `;

    const personaje = avatar(cliente.tipo, false);
    personaje.style.width = '75px';

    const titulo = nodo('h2', receta.nombre);
    titulo.style.color = '#873044';

    const saludo = nodo(
      'p', cliente.nombre +
      ': ¡Espero que quede delicioso! ♡'
    );

    const lienzo = document.createElement('canvas');

    lienzo.width = 160;
    lienzo.height = 110;

    lienzo.style.cssText = `
      width:100%;
      max-width:250px;
      image-rendering:pixelated;
      background:#ead1bb;
      border-radius:12px;
    `;

    const ctx = lienzo.getContext('2d');

    const instrucciones = nodo('p');
    const indicador = nodo('strong');
    const aviso = nodo('p');

    const barra = nodo('div');

    barra.style.cssText = `
      height:10px;
      background:#dfc8b7;
      border-radius:10px;
      overflow:hidden;
      margin:12px 0;
    `;

    const avance = nodo('div');

    avance.style.cssText = `
      height:100%;
      width:0%;
      background:#497c65;
      transition:width .2s;
    `;

    barra.append(avance);

    const controles = nodo('div');

    controles.style.cssText = `
      display:grid;
      grid-template-columns:repeat(3,minmax(0,1fr));
      gap:6px;
    `;

    function dibujarPreparacion() {
      ctx.clearRect(0, 0, 160, 110);

      function r(x, y, w, h, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
      }

      r(0, 0, 160, 110, '#ead1bb');
      r(0, 90, 160, 20, '#b78470');

      const esPostre =
        cliente.receta === 1 ||
        cliente.receta === 3;

      if (esPostre) {
        r(24, 72, 112, 10, '#fffdf8');
        r(36, 65, 88, 10, '#d5b99d');

        if (progreso > 0) {
          r(40, 48, 80, 24, '#d7b078');
        }

        if (pasos.slice(0, progreso)
            .includes('hornear')) {
          r(40, 48, 80, 24, '#a96b42');
        }

        if (pasos.slice(0, progreso)
            .includes('decorar')) {
          r(40, 42, 80, 8, '#fff3df');
          r(58, 35, 8, 8, '#b52f45');
          r(94, 35, 8, 8, '#497c65');
        }

      } else {
        r(40, 30, 68, 56, '#873044');
        r(108, 42, 18, 30, '#873044');
        r(108, 49, 11, 16, '#ead1bb');

        r(46, 36, 56, 43, '#fff3df');

        if (progreso > 0) {
          r(46, 50, 56, 29, '#fffdf8');
        }

        if (pasos.slice(0, progreso)
            .includes('cafe')) {
          r(46, 45, 56, 34, '#a87952');
        }

        if (pasos.slice(0, progreso)
            .includes('chocolate')) {
          r(46, 42, 56, 37, '#925b40');
        }

        if (pasos.slice(0, progreso)
            .includes('calentar')) {
          r(57, 14, 4, 13, '#fffdf8');
          r(78, 7, 4, 18, '#fffdf8');
          r(92, 15, 4, 12, '#fffdf8');
        }
      }
    }

    function actualizarCocina() {
      avance.style.width =
        (progreso / pasos.length * 100) + '%';

      indicador.textContent =
        'Paso ' + Math.min(progreso + 1, pasos.length) +
        ' de ' + pasos.length;

      const recetaVisible = estado.dia <= 4;

      instrucciones.textContent = recetaVisible
        ? pasos.map((paso, i) => {
            const accion = accionesCocina.find(
              a => a[0] === paso
            );

            return (i < progreso ? '✓ ' : '') +
              accion[1];
          }).join(' → ')
        : '¡Recuerda el orden de la receta!';

  dibujarPreparacion();

      controles.querySelectorAll('button').forEach(b => {
        if (b.textContent === '🍽️ Servir') {
          b.disabled = progreso !== pasos.length - 1;
          b.style.opacity = b.disabled ? '.4' : '1';
        }
      });
    }

    function cerrarCocina() {
      cocinando = false;
      fondo.remove();
    }

    function realizarAccion(accion) {
      if (!cocinando) return;

      activarAudio();

      if (accion !== pasos[progreso]) {
        errores++;

        sonido('error');

        aviso.textContent =
          '¡Ups! Ese no era el paso correcto.';

        if (errores >= 3) {
          aviso.textContent =
            '💡 Pista: ' +
            accionesCocina.find(
              a => a[0] === pasos[progreso]
            )[1];
        }

        return;
      }

      progreso++;
      aviso.textContent = '¡Muy bien! ♡';

      tono(72 + progreso, .15, .05);

      actualizarCocina();

      if (progreso === pasos.length) {
        cerrarCocina();
        entregarPedido(indice);
      }
    }

    accionesCocina.forEach(([id, texto]) => {
      const b = boton(
        texto, () => realizarAccion(id)
      );

      b.style.cssText = `
        background:#497c65;
        color:white;
        border:0;
        border-radius:8px;
        padding:12px 4px;
        font-size:12px;
        cursor:pointer;
      `;

      controles.append(b);
    });

    const cancelar = boton(
      'Volver a la cafetería',
      cerrarCocina
    );

    cancelar.style.cssText = `
      background:#873044;
      color:white;
      border:0;
      border-radius:10px;
      padding:12px;
      width:100%;
      margin-top:12px;
    `;

    const consultarReceta = boton(
      '📖 Consultar receta',
      () => {
        instrucciones.textContent =
          pasos.map(paso =>
            accionesCocina.find(
              a => a[0] === paso
            )[1]
          ).join(' → ');
      }
    );

    cocina.append(
      personaje,
      titulo,
      saludo,
      lienzo,
      indicador,
      barra,
      instrucciones,
      consultarReceta,
      controles,
      aviso,
      cancelar
    );

    fondo.append(cocina);
    document.body.append(fondo);

    actualizarCocina();
  };

  document.getElementById('cerrar-sesion')
    ?.addEventListener('click', () => {
      cocinando = false;
    });
})();
