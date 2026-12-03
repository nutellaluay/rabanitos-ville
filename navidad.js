(() => {
  'use strict';

  const css = document.createElement('style');

  css.textContent = `
    :root {
      --rosa: #f4b9ce;
      --rosa-fuerte: #c74759;
      --lavanda: #fff0e9;
      --azul: #dcecf6;
      --blanco: #fffdf8;
      --texto: #50434c;
      --borde: #eaded7;
      --sombra: 0 8px 25px #70504015;
    }

    body {
      background:
        radial-gradient(circle at 10% 10%,
          #fce1e5, transparent 45%),
        linear-gradient(145deg,
          #fffaf2, #dcecf6);
    }

    .encabezado {
      background: #fffdf8;
      border-bottom: 3px solid #e9c7c7;
    }

    .encabezado h1,
    .login-card h1 {
      color: #c74759;
    }

    .encabezado p,
    .login-card h2 {
      color: #497c65;
    }

    .navegacion button.activo {
      background: #e4efe7;
      border-color: #a8c5b1;
      color: #365e4b;
    }

    .cartera {
      background: linear-gradient(
        110deg, #fff1d1, #fffaf0, #f5dce2
      );
    }

    #saldo, .precio {
      color: #a16d35;
    }

    .mapa-villa {
      display: block;
      padding: 0;
      min-height: 0;
      border: 4px solid white;
      border-radius: 22px;
      background: #c5dce9;
      overflow: hidden;
    }

    .mapa-villa svg {
      display: block;
      width: 100%;
      height: auto;
    }

    .producto {
      background: #fffdf8;
    }

    .mision {
      border-left-color: #729d82;
    }

    progress::-webkit-progress-value {
      background: linear-gradient(
        90deg, #cf6574, #eac67c
      );
    }

    .login-card {
      background: #fffdf8;
    }

    .mascota {
      background: #fce5e8;
    }

    @media (max-width: 600px) {
      .navegacion {
        background: #fffaf2;
      }

      .mapa-villa {
        padding: 0;
        border-radius: 16px;
      }
    }
  `;

  document.head.append(css);

  const NS = 'http://www.w3.org/2000/svg';

  function elemento(tipo, atributos = {}, padre) {
    const e = document.createElementNS(NS, tipo);

    Object.entries(atributos).forEach(([k, v]) => {
      e.setAttribute(k, String(v));
    });

    if (padre) padre.append(e);

    return e;
  }

  function texto(padre, x, y, contenido, tam = 12) {
    const t = elemento('text', {
      x, y,
      'font-size': tam,
      'text-anchor': 'middle',
      fill: '#786b78'
    }, padre);

    t.textContent = contenido;
    return t;
  }

  function camino(padre, d, color, ancho) {
    elemento('path', {
      d,
      fill: 'none',
      stroke: color,
      'stroke-width': ancho,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }, padre);
  }

  function pino(padre, x, y, escala = 1) {
    const g = elemento('g', {
      transform:
        `translate(${x} ${y}) scale(${escala})`
    }, padre);

    elemento('ellipse', {
      cy: 4, rx: 17, ry: 6,
      fill: '#b8cbd6'
    }, g);

    elemento('rect', {
      x: -3, y: -8,
      width: 6, height: 14,
      fill: '#977363'
    }, g);

    elemento('path', {
      d: 'M0 -55 L-17 -29 H-9 L-23 -7 H23 L9 -29 H17 Z',
      fill: '#497c65',
      stroke: '#38634f',
      'stroke-width': 1
    }, g);

    elemento('path', {
      d: 'M0 -55 L-12 -37 L0 -41 L12 -37 Z M-13 -23 L-23 -7 L0 -12 L23 -7 L13 -23 L0 -18 Z',
      fill: '#fffdf8'
    }, g);
  }

  function farol(padre, x, y) {
    const g = elemento('g', {
      transform: `translate(${x} ${y})`
    }, padre);

    elemento('circle', {
      cy: -24, r: 14,
      fill: '#ffe6a0',
      opacity: .25
    }, g);

    elemento('rect', {
      x: -2, y: -24,
      width: 4, height: 28,
      fill: '#70636c'
    }, g);

    elemento('rect', {
      x: -6, y: -32,
      width: 12, height: 13,
      rx: 2,
      fill: '#ffe19a',
      stroke: '#70636c',
      'stroke-width': 2
    }, g);

    elemento('path', {
      d: 'M-9 -32 L0 -40 L9 -32 Z',
      fill: '#c74759'
    }, g);
  }

  function edificio(padre, id, estilo) {
    const colores = {
      fresa: ['#d94f60', '#b73e50', '#ffe5d8'],
      magico: ['#497c65', '#365e4b', '#f5ebd4'],
      polar: ['#739fbe', '#537c9e', '#e9f4fa']
    };

    const c = colores[estilo] || colores.fresa;

    elemento('path', {
      d: 'M-25 -27 L2 -11 V19 L-25 3 Z',
      fill: c[2],
      stroke: '#b9a4a0'
    }, padre);

    elemento('path', {
      d: 'M2 -11 L27 -27 V3 L2 19 Z',
      fill: c[0]
    }, padre);

    elemento('path', {
      d: 'M-31 -27 L-12 -57 L13 -42 L2 -11 Z',
      fill: c[1]
    }, padre);

    elemento('path', {
      d: 'M-12 -57 L16 -41 L33 -27 L2 -11 L13 -42 Z',
      fill: c[0]
    }, padre);

    elemento('path', {
      d: 'M-31 -27 L-12 -57 L16 -41 L33 -27 L23 -28 L12 -39 L4 -35 L-10 -47 L-22 -27 Z',
      fill: '#fffdf8'
    }, padre);

    elemento('path', {
      d: 'M-17 8 V-8 L-8 -3 V13 Z',
      fill: '#987465'
    }, padre);

    elemento('path', {
      d: 'M8 -7 L20 -14 V-2 L8 5 Z',
      fill: '#ffe19a',
      stroke: '#9e796d'
    }, padre);

    elemento('path', {
      d: 'M-23 -20 L-14 -15 V-7 L-23 -12 Z',
      fill: '#ffe19a'
    }, padre);

    camino(padre,
      'M-23 -24 Q-10 -11 2 -14',
      '#497c65', 3
    );

    [-20, -12, -4].forEach((x, i) => {
      elemento('circle', {
        cx: x, cy: -22 + i * 4,
        r: 2.2,
        fill: i % 2 ? '#f4d48a' : '#d94f60'
      }, padre);
    });

    const simbolos = {
      7: '🍪',
      8: '☕',
      10: '★',
      11: '✉',
      14: '🎁'
    };

    if (simbolos[id]) {
      elemento('circle', {
        cx: -12, cy: -34,
        r: 8, fill: '#fffaf0'
      }, padre);

      texto(padre, -12, -30,
        simbolos[id], 10);
    }
  }

  function dibujarObjeto(padre, item) {
    const id = Number(item.producto_id);

    if ([6, 7, 8, 10, 11, 14].includes(id)) {
      edificio(padre, id, item.estilo);
      return;
    }

    if (id === 5 || id === 15) {
      pino(padre, 0, 5, 1.1);

      if (id === 15) {
        texto(padre, 0, -52, '★', 18);

        [-12, 10, -6, 14, 0].forEach((x, i) => {
          elemento('circle', {
            cx: x,
            cy: -25 + i * 6,
            r: 3,
            fill: i % 2 ? '#ffe19a' : '#d94f60'
          }, padre);
        });
      }

      return;
    }

    if (id === 2) {
      farol(padre, 0, 4);
      return;
    }

    if (window.rabanitosArte) {
      const img = elemento('image', {
        x: -30,
        y: -50,
        width: 60,
        height: 60,
        href: window.rabanitosArte.producto(
          id, item.estilo
        )
      }, padre);

      return img;
    }
  }

  function dibujarMapa() {
    const mapa = document.getElementById('mapa-villa');

    if (!mapa || typeof inventario === 'undefined') {
      return;
    }

    const svg = elemento('svg', {
      viewBox: '0 0 640 510',
      role: 'img',
      'aria-label': 'Mapa de la villa navideña'
    });

    elemento('rect', {
      width: 640, height: 510,
      fill: '#bfd8e9'
    }, svg);

    elemento('circle', {
      cx: 540, cy: 60, r: 31,
      fill: '#fff1c5'
    }, svg);

    elemento('path', {
      d: 'M0 190 L105 45 L220 190 L340 24 L490 190 L580 60 L640 150 V510 H0 Z',
      fill: '#a7bfd0'
    }, svg);

    elemento('path', {
      d: 'M65 100 L105 45 L145 100 L105 85 Z M290 85 L340 24 L390 85 L340 67 Z M550 100 L580 60 L610 100 L580 88 Z',
      fill: '#fffdf8'
    }, svg);

    elemento('path', {
      d: 'M0 220 Q130 155 320 210 T640 205 V510 H0 Z',
      fill: '#f7fafc'
    }, svg);

    elemento('path', {
      d: 'M320 112 L620 290 L320 492 L20 290 Z',
      fill: '#a9bdca',
      transform: 'translate(0 8)'
    }, svg);

    elemento('path', {
      d: 'M320 112 L620 290 L320 492 L20 290 Z',
      fill: '#fffdf8',
      stroke: '#ffffff',
      'stroke-width': 4
    }, svg);

    for (let i = 0; i < 6; i++) {
      camino(svg,
        `M${320+i*48} ${126+i*30}
         L${80+i*48} ${276+i*30}`,
        '#dce4e8', 8
      );

      camino(svg,
        `M${320-i*48} ${126+i*30}
         L${560-i*48} ${276+i*30}`,
        '#dce4e8', 8
      );
    }

    [
      [35,220], [75,175], [125,150],
      [520,150], [570,185], [605,230],
      [35,370], [605,370],
      [105,435], [535,435]
    ].forEach(([x,y]) => pino(svg,x,y));

    [
      [95,290], [545,290],
      [320,465], [320,140]
    ].forEach(([x,y]) => farol(svg,x,y));

    const espacios = Array.from(
      {length:25}, (_, i) => ({
        posicion: i + 1,
        fila: Math.floor(i / 5),
        columna: i % 5
      })
    ).sort((a,b) =>
      a.fila + a.columna -
      b.fila - b.columna
    );

    espacios.forEach(p => {
      const x = 320 +
        (p.columna - p.fila) * 48;

      const y = 165 +
        (p.columna + p.fila) * 34;

      const g = elemento('g', {
        transform: `translate(${x} ${y})`
      }, svg);

      const item = inventario.find(i =>
        i.colocado &&
        i.posicion === p.posicion
      );

      if (item) {
        elemento('ellipse', {
          cy: 8, rx: 30, ry: 12,
          fill: '#ccd8df',
          opacity: .65
        }, g);

        dibujarObjeto(g, item);

        const producto = productos.find(
          a => a.id === item.producto_id
        );

        const titulo = elemento('title', {}, g);

        titulo.textContent =
          producto?.nombre || 'Decoración';

      } else {
        elemento('ellipse', {
          rx: 23, ry: 12,
          fill: '#e9eff3',
          stroke: '#d4e0e7',
          'stroke-dasharray': '3 4'
        }, g);

        texto(g, 0, 4,
          String(p.posicion), 10);
      }
    });

    for (let i = 0; i < 80; i++) {
      elemento('circle', {
        cx: (i * 83 + 11) % 640,
        cy: (i * 47 + 5) % 510,
        r: 1 + i % 3 * .5,
        fill: '#ffffff',
        opacity: .85
      }, svg);
    }

    mapa.replaceChildren(svg);
  }

  if (typeof dibujarVilla === 'function') {
    const original = dibujarVilla;

    dibujarVilla = function() {
      original();
      dibujarMapa();
    };

    if (
      typeof villa !== 'undefined' &&
      villa
    ) {
      dibujarMapa();
    }
  }

})();
