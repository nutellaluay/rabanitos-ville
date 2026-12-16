(() => {
  'use strict';

  // ------------------------------------------------------------
  // Un secreto escondido en la cafeteria
  // ------------------------------------------------------------
  //
  // Los objetos de la escena del cafe se pueden tocar. Quien los
  // toque en el orden correcto descubre una sorpresa.
  //
  // Ni el orden ni la sorpresa estan escritos en este archivo:
  // el bloque de abajo esta cifrado y la unica llave es la
  // combinacion. Leer el codigo no sirve para encontrarla.
  //
  // Para cambiar el secreto hay que crear un bloque nuevo con
  // el generador, que no esta en este repositorio.

  // --- bloque cifrado (lo escribe el generador) ---

  const CIFRADO = {
    vueltas: 2000000,
    largo: 9,
    sal: 'nr8hOGlA/cOXpnobg/3FBw==',
    iv: 'qqitbzQrRqpOr72K',
    datos: [
      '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',
      'eFp1uvPMyqb/vcO4ENEzfw=='
    ].join('')
  };

  // --- fin del bloque cifrado ---

  const seccion = document.getElementById('rabanito-cafe');
  const marco = seccion?.querySelector('.cafe-marco');
  const canvas = marco?.querySelector('canvas');
  const cripto = window.crypto?.subtle;

  if (!canvas || !cripto || !CIFRADO.largo) return;

  // Medidas internas del recuadro del cafe.

  const ANCHO = 320;
  const ALTO = 430;

  // Pausa despues del ultimo toque antes de revisar, en ms.

  const PAUSA = 900;

  // Objetos de la escena que se pueden tocar:
  //   [nombre, x, y, ancho, alto, x del brillo, y del brillo]
  // Se revisan en este orden. Lo que queda fuera no cuenta.

  const zonas = [
    ['rabanito', 32, 82, 68, 70, 66, 118],
    ['ventana', 14, 46, 88, 34, 34, 60],
    ['guirnalda', 0, 28, 320, 18, 0, 37],
    ['cafetera', 116, 66, 47, 34, 139, 84],
    ['pasteles', 168, 66, 54, 34, 195, 86],
    ['mostrador', 106, 100, 133, 50, 172, 126],
    ['arbol', 250, 50, 58, 68, 278, 92],
    ['regalo-rojo', 238, 122, 34, 32, 258, 137],
    ['regalo-azul', 278, 122, 36, 32, 296, 138]
  ];

  const estilo = document.createElement('style');

  estilo.textContent = `
    #rabanito-cafe .cafe-marco {
      position:relative;
    }

    #rabanito-cafe .escondite-brillo {
      position:absolute;
      z-index:2;
      font-size:18px;
      line-height:1;
      pointer-events:none;
      transform:translate(-50%,-50%);
      animation:escondite-brillo .55s ease-out forwards;
    }

    @keyframes escondite-brillo {
      from { opacity:1; transform:translate(-50%,-50%) scale(.4); }
      to { opacity:0; transform:translate(-50%,-50%) scale(1.5); }
    }

    #rabanito-cafe .escondite-panel {
      position:absolute;
      z-index:3;
      top:0;
      right:0;
      bottom:0;
      left:0;
      display:flex;
      overflow:auto;
      padding:8px 12px;
      background:#3b2228f2;
      color:#fff3df;
      font-size:13px;
      line-height:1.3;
      text-align:center;
    }

    #rabanito-cafe .escondite-tarjeta {
      display:flex;
      flex-direction:column;
      align-items:center;
      gap:6px;
      margin:auto;
    }

    #rabanito-cafe .escondite-tarjeta h3 {
      margin:0;
      font-size:18px;
      color:#f6d27a;
    }

    #rabanito-cafe .escondite-tarjeta p {
      margin:0;
    }

    #rabanito-cafe .escondite-dibujo {
      flex:none;
      width:26%;
      max-width:110px;
      height:auto;
      border-radius:50%;
      background:radial-gradient(circle,#f6d27a66,#f6d27a00 70%);
      image-rendering:pixelated;
    }

    #rabanito-cafe .escondite-palabra {
      padding:6px 16px;
      border-radius:12px;
      background:#fff3df;
      color:#7b2d3b;
      font-size:11px;
    }

    #rabanito-cafe .escondite-palabra strong {
      display:block;
      font-size:20px;
      letter-spacing:1px;
    }

    #rabanito-cafe .escondite-dato {
      font-size:11px;
      opacity:.85;
    }

    #rabanito-cafe .escondite-tarjeta button {
      padding:9px 24px;
      border:0;
      border-radius:12px;
      background:#497c65;
      color:#ffffff;
      font:inherit;
      font-weight:800;
      cursor:pointer;
    }

    @media (max-width:420px) {
      #rabanito-cafe .escondite-panel {
        font-size:12px;
      }

      #rabanito-cafe .escondite-tarjeta h3 {
        font-size:16px;
      }

      #rabanito-cafe .escondite-palabra strong {
        font-size:18px;
      }

      #rabanito-cafe .escondite-tarjeta {
        gap:5px;
      }

      #rabanito-cafe .escondite-dibujo {
        width:20%;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #rabanito-cafe .escondite-brillo {
        animation-duration:.01s;
      }
    }
  `;

  document.head.append(estilo);

  // ------------------------------------------------------------
  // Toques sobre la escena
  // ------------------------------------------------------------

  let toques = [];
  let espera = 0;
  let ocupado = false;

  function brillo(x, y) {
    const chispa = document.createElement('span');

    chispa.className = 'escondite-brillo';
    chispa.textContent = '✨';
    chispa.setAttribute('aria-hidden', 'true');
    chispa.style.left = (x / ANCHO * 100) + '%';
    chispa.style.top = (y / ALTO * 100) + '%';

    marco.append(chispa);

    setTimeout(() => chispa.remove(), 600);
  }

  function programar() {
    clearTimeout(espera);
    espera = setTimeout(probar, PAUSA);
  }

  canvas.addEventListener('click', e => {
    if (e.target !== canvas) return;

    const caja = canvas.getBoundingClientRect();

    if (!caja.width || !caja.height) return;

    const x = (e.clientX - caja.left) * ANCHO / caja.width;
    const y = (e.clientY - caja.top) * ALTO / caja.height;

    const zona = zonas.find(z =>
      x >= z[1] && x < z[1] + z[3] &&
      y >= z[2] && y < z[2] + z[4]
    );

    if (!zona) return;

    brillo(zona[5] || x, zona[6]);

    toques.push(zona[0]);
    toques = toques.slice(-CIFRADO.largo);

    programar();
  });

  // ------------------------------------------------------------
  // Revisar la combinacion
  // ------------------------------------------------------------

  function bytes(texto) {
    return Uint8Array.from(atob(texto), c => c.charCodeAt(0));
  }

  const sal = bytes(CIFRADO.sal);
  const iv = bytes(CIFRADO.iv);
  const datos = bytes(CIFRADO.datos);

  // La llave sale de los ultimos toques. Si no es la correcta,
  // el descifrado falla y no se muestra nada.

  async function descifrar(intento) {
    const base = await cripto.importKey(
      'raw', new TextEncoder().encode(intento),
      'PBKDF2', false, ['deriveKey']
    );

    const llave = await cripto.deriveKey(
      {
        name: 'PBKDF2',
        hash: 'SHA-256',
        salt: sal,
        iterations: CIFRADO.vueltas
      },
      base,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );

    const claro = await cripto.decrypt(
      { name: 'AES-GCM', iv }, llave, datos
    );

    return JSON.parse(new TextDecoder().decode(claro));
  }

  async function probar() {
    if (toques.length < CIFRADO.largo) return;

    if (ocupado) {
      programar();
      return;
    }

    ocupado = true;

    try {
      const sorpresa = await descifrar(toques.join('>'));

      toques = [];
      mostrar(sorpresa);
    } catch (error) {
      // Combinacion equivocada: no pasa nada.
    }

    ocupado = false;
  }

  // ------------------------------------------------------------
  // La sorpresa
  // ------------------------------------------------------------

  function nodo(etiqueta, texto, clase) {
    const elemento = document.createElement(etiqueta);

    if (texto) elemento.textContent = texto;
    if (clase) elemento.className = clase;

    return elemento;
  }

  // El dibujo puede tener varios cuadros para animarse:
  //   cuadros: { nombre: [filas de letras] }
  //   pasos:   [[nombre, milisegundos, salto], ...]
  // "salto" es cuantos puntos sube el dibujo en ese paso.
  // Con un solo cuadro (filas) se queda quieto.

  function dibujar(dibujo) {
    const cuadros = dibujo.cuadros || { unico: dibujo.filas };

    const pasos = dibujo.pasos ||
      [[Object.keys(cuadros)[0], 1000, 0]];

    const primero = cuadros[pasos[0][0]];
    const aire = Math.max(...pasos.map(paso => paso[2] || 0));
    const lienzo = document.createElement('canvas');

    lienzo.className = 'escondite-dibujo';
    lienzo.width = primero[0].length;
    lienzo.height = primero.length + aire;
    lienzo.setAttribute('aria-hidden', 'true');

    const pincel = lienzo.getContext('2d');

    function pintar(paso) {
      const arriba = aire - (paso[2] || 0);

      pincel.clearRect(0, 0, lienzo.width, lienzo.height);

      cuadros[paso[0]].forEach((fila, y) => {
        [...fila].forEach((letra, x) => {
          const color = dibujo.paleta[letra];

          if (!color) return;

          pincel.fillStyle = color;
          pincel.fillRect(x, y + arriba, 1, 1);
        });
      });
    }

    pintar(pasos[0]);

    const calma = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (pasos.length > 1 && !calma) {
      let actual = 0;

      const seguir = () => {
        // Al cerrar el panel el dibujo deja de animarse.

        if (!lienzo.isConnected) return;

        actual = (actual + 1) % pasos.length;
        pintar(pasos[actual]);

        setTimeout(seguir, pasos[actual][1]);
      };

      setTimeout(seguir, pasos[0][1]);
    }

    return lienzo;
  }

  function mostrar(sorpresa) {
    marco.querySelector('.escondite-panel')?.remove();

    const panel = nodo('div', '', 'escondite-panel');
    const tarjeta = nodo('div', '', 'escondite-tarjeta');
    const titulo = nodo('h3', sorpresa.titulo);
    const palabra = nodo('p', 'Palabra secreta', 'escondite-palabra');
    const cerrar = nodo('button', 'Cerrar');

    titulo.id = 'escondite-titulo';
    cerrar.type = 'button';

    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', titulo.id);

    palabra.append(nodo('strong', sorpresa.palabra));

    // La villa y la hora ayudan a saber quien lo encontro.

    const villa = document.getElementById('nombre-villa')
      ?.textContent.trim();

    const momento = new Date().toLocaleString('es', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit'
    });

    tarjeta.append(
      dibujar(sorpresa.dibujo),
      titulo,
      nodo('p', sorpresa.lineas[0]),
      palabra,
      nodo(
        'p',
        (villa ? villa + ' · ' : '') + momento,
        'escondite-dato'
      ),
      ...sorpresa.lineas.slice(1).map(linea => nodo('p', linea)),
      cerrar
    );

    const quitar = () => panel.remove();

    cerrar.addEventListener('click', quitar);

    panel.addEventListener('keydown', e => {
      if (e.key === 'Escape') quitar();
    });

    panel.append(tarjeta);
    marco.append(panel);

    cerrar.focus();
  }
})();
