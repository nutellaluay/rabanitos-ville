(() => {
  'use strict';

  const estilo = document.createElement('style');

  estilo.textContent = `
    :root {
      --rosa-fuerte: #b62942;
      --lavanda: #fff3e4;
      --texto: #583b3e;
      --borde: #e9d5c0;
      --sombra: 0 8px 25px #52102025;
    }

    body {
      background: linear-gradient(
        145deg, #921b32, #c53349, #a5223c
      );
      background-attachment: fixed;
    }

    .encabezado {
      background: #921b32;
      border-bottom: 2px solid #e9c477;
    }

    .encabezado h1 {
      color: #fff8ed;
    }

    .encabezado p {
      color: #f3d18b;
    }

    .navegacion {
      background: #a5223c;
    }

    .navegacion button {
      background: #fff8ed;
      color: #9b2940;
      border: 2px solid #e9d5c0;
    }

    .navegacion button.activo {
      background: #497c65;
      color: white;
      border-color: #e9c477;
    }

    .pagina, .login-card {
      background: #fffaf2;
      border: 2px solid #e9c477;
    }

    .cartera {
      background: linear-gradient(
        110deg, #fff8ed, #f8e3b3
      );
      border: 2px solid #e9c477;
    }

    #saldo {
      color: #a16d35;
    }

    .producto, .tarjeta, .habitante,
    .mision, .item-inventario, .ronda {
      background: #fffdf8;
      border-color: #e9d5c0;
    }

    footer {
      color: #ffe9cf;
    }

    #mensaje-app {
      color: #fff8ed;
    }

    #nieve-navidad {
      position: fixed;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
    }

    #acceso, #registro, #aplicacion {
      position: relative;
      z-index: 1;
    }

    .copo-navidad {
      position: absolute;
      top: -35px;
      color: white;
      user-select: none;
      pointer-events: none;
      animation: caer-nieve linear infinite;
      will-change: transform;
    }

    @keyframes caer-nieve {
      from {
        transform: translate3d(0,-40px,0)
          rotate(0deg);
      }
      to {
        transform: translate3d(35px,110vh,0)
          rotate(180deg);
      }
    }

    @media (max-width: 600px) {
      .navegacion {
        background: #a5223c;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #nieve-navidad {
        display: none;
      }
    }
  `;

  document.head.append(estilo);

  const nieve = document.createElement('div');
  nieve.id = 'nieve-navidad';
  nieve.setAttribute('aria-hidden', 'true');

  const cantidad =
    window.innerWidth < 600 ? 25 : 55;

  for (let i = 0; i < cantidad; i++) {
    const copo = document.createElement('span');

    copo.className = 'copo-navidad';
    copo.textContent = i % 3 === 0 ? '❄' : '•';

    copo.style.left =
      Math.random() * 100 + '%';

    copo.style.fontSize =
      8 + Math.random() * 14 + 'px';

    copo.style.opacity =
      .35 + Math.random() * .6;

    copo.style.animationDuration =
      6 + Math.random() * 9 + 's';

    copo.style.animationDelay =
      -Math.random() * 15 + 's';

    nieve.append(copo);
  }

  document.body.prepend(nieve);

  // Jingle Bells: version instrumental de 8 bits.

  const notas = {
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.00,
    A4: 440.00,
    C5: 523.25
  };

  const melodia = [
    ['E4',1],['E4',1],['E4',2],
    ['E4',1],['E4',1],['E4',2],
    ['E4',1],['G4',1],['C4',1.5],
    ['D4',.5],['E4',4],

    ['F4',1],['F4',1],['F4',1.5],
    ['F4',.5],['F4',1],['E4',1],
    ['E4',1],['E4',.5],['E4',.5],
    ['E4',1],['D4',1],['D4',1],
    ['E4',1],['D4',2],['G4',2],

    ['E4',1],['E4',1],['E4',2],
    ['E4',1],['E4',1],['E4',2],
    ['E4',1],['G4',1],['C4',1.5],
    ['D4',.5],['E4',4],

    ['F4',1],['F4',1],['F4',1.5],
    ['F4',.5],['F4',1],['E4',1],
    ['E4',1],['E4',.5],['E4',.5],
    ['G4',1],['G4',1],['F4',1],
    ['D4',1],['C4',4]
  ];

  let audio = null;
  let ganancia = null;
  let temporizador = null;
  let indice = 0;
  let partidaActiva = false;
  let silenciado = false;

  function prepararAudio() {
    try {
      if (!audio) {
        const AC = window.AudioContext ||
          window.webkitAudioContext;

        if (!AC) return false;

        audio = new AC();

        ganancia = audio.createGain();
        ganancia.gain.value = .12;
        ganancia.connect(audio.destination);
      }

      audio.resume().catch(() => {});
      return true;

    } catch {
      return false;
    }
  }

  function tocar(frecuencia, duracion) {
    if (!audio || silenciado) return;

    const osc = audio.createOscillator();
    const volumen = audio.createGain();
    const inicio = audio.currentTime;

    osc.type = 'triangle';
    osc.frequency.value = frecuencia;

    volumen.gain.setValueAtTime(.001, inicio);

    volumen.gain.exponentialRampToValueAtTime(
      .6, inicio + .02
    );

    volumen.gain.exponentialRampToValueAtTime(
      .001, inicio + duracion
    );

    osc.connect(volumen);
    volumen.connect(ganancia);

    osc.start(inicio);
    osc.stop(inicio + duracion + .01);
  }

  function siguienteNota() {
    if (!partidaActiva || silenciado) return;

    const [nota, duracion] =
      melodia[indice % melodia.length];

    tocar(notas[nota], duracion * .25);

    indice++;

    temporizador = setTimeout(
      siguienteNota, duracion * 290
    );
  }

  function detenerMusica() {
    clearTimeout(temporizador);
    temporizador = null;

    if (ganancia) {
      ganancia.gain.value = 0;
    }
  }

  function iniciarMusica() {
    detenerMusica();

    if (!prepararAudio()) return;

    partidaActiva = true;
    indice = 0;

    if (!silenciado) {
      ganancia.gain.value = .12;
      siguienteNota();
    }
  }

  function terminarMusica() {
    partidaActiva = false;
    detenerMusica();
  }

  const practicar =
    document.getElementById('practicar-juego');

  const mensaje =
    document.getElementById('mensaje-juego');

  const controles =
    document.querySelector('.controles-juego');

  if (!practicar || !mensaje || !controles) {
    return;
  }

  const botonMusica = document.createElement('button');

  botonMusica.type = 'button';
  botonMusica.textContent = '🎵 Música navideña';
  botonMusica.style.background = '#497c65';
  botonMusica.setAttribute('aria-pressed', 'true');

  botonMusica.onclick = () => {
    silenciado = !silenciado;

    botonMusica.textContent = silenciado
      ? '🔇 Música apagada'
      : '🎵 Música navideña';

    botonMusica.setAttribute(
      'aria-pressed', String(!silenciado)
    );

    if (silenciado) {
      detenerMusica();
    } else if (partidaActiva) {
      iniciarMusica();
    }
  };

  controles.append(botonMusica);

  practicar.addEventListener(
    'click', iniciarMusica
  );

  new MutationObserver(() => {
    if (
      mensaje.textContent.includes(
        'Fin de la partida'
      )
    ) {
      terminarMusica();
    }
  }).observe(mensaje, {
    childList: true,
    subtree: true,
    characterData: true
  });

  document.querySelectorAll('[data-pagina]')
    .forEach(b => {
      b.addEventListener('click', () => {
        if (b.dataset.pagina !== 'juego') {
          terminarMusica();
        }
      });
    });

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) terminarMusica();
    }
  );

  document.getElementById('cerrar-sesion')
    ?.addEventListener('click', terminarMusica);
document.getElementById('iniciar-juego')
  .addEventListener('click', iniciarMusica);

const dibujarPerfilOriginal = dibujarVilla;

dibujarVilla = function() {
  dibujarPerfilOriginal();

  if (!perfil) return;

  document.getElementById('mi-perfil')?.remove();

  const tarjeta = document.createElement('section');
  tarjeta.id = 'mi-perfil';

  tarjeta.style.cssText = `
    background: #fff8ed;
    border: 2px solid #e9c477;
    border-radius: 18px;
    padding: 18px;
    margin: 15px 0;
    text-align: center;
    color: #921b32;
  `;

  tarjeta.append(
    nodo('h2', '🎄 ¡Hola, ' + perfil.apodo + '!'),
    nodo('p', 'Tu personaje navideño'),
    nodo('h3', perfil.rol === 'admin'
      ? 'Guardián de la Navidad'
      : perfil.personaje || 'Rabanito'),
    nodo('small', perfil.rol === 'admin'
      ? 'Administrador'
      : perfil.rol === 'representante'
        ? 'Representante'
        : 'Habitante')
  );

  const cartera = document.querySelector('.cartera');

  if (cartera) {
    cartera.before(tarjeta);
  }
};
})();
