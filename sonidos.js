(() => {
  'use strict';

  let audio = null;
  let volumen = null;
  let silenciado = false;
  let musica = null;
  let jugando = false;
  let ultimoPuntaje = 0;
  let notaActual = 0;

  function prepararAudio() {
    try {
      if (!audio) {
        const AudioContext =
          window.AudioContext ||
          window.webkitAudioContext;

        if (!AudioContext) return false;

        audio = new AudioContext();
        volumen = audio.createGain();
        volumen.gain.value = silenciado ? 0 : .22;
        volumen.connect(audio.destination);
      }

      if (audio.state === 'suspended') {
        audio.resume().catch(() => {});
      }

      return true;
    } catch {
      return false;
    }
  }

  function tono(
    frecuencia,
    duracion = .12,
    tipo = 'square',
    intensidad = .15,
    retraso = 0,
    frecuenciaFinal = null
  ) {
    if (!audio || silenciado) return;

    const inicio = audio.currentTime + retraso;
    const oscilador = audio.createOscillator();
    const ganancia = audio.createGain();

    oscilador.type = tipo;

    oscilador.frequency.setValueAtTime(
      frecuencia, inicio
    );

    if (frecuenciaFinal) {
      oscilador.frequency.exponentialRampToValueAtTime(
        frecuenciaFinal,
        inicio + duracion
      );
    }

    ganancia.gain.setValueAtTime(.001, inicio);

    ganancia.gain.exponentialRampToValueAtTime(
      intensidad,
      inicio + .015
    );

    ganancia.gain.exponentialRampToValueAtTime(
      .001,
      inicio + duracion
    );

    oscilador.connect(ganancia);
    ganancia.connect(volumen);

    oscilador.start(inicio);
    oscilador.stop(inicio + duracion + .02);
  }

  function salto() {
    tono(280, .16, 'square', .18, 0, 690);
  }

  function copito() {
    tono(1046, .12, 'sine', .35);
    tono(1568, .22, 'triangle', .22, .07);
  }

  function derrota() {
    tono(392, .18, 'square', .16);
    tono(311, .18, 'square', .16, .18);
    tono(196, .35, 'triangle', .25, .36);
  }

  function celebrar() {
    [523, 659, 784, 1046].forEach(
      (nota, i) => {
        tono(nota, .24, 'triangle', .24, i * .11);
      }
    );
  }

  // Melodia original estilo navideno retro.

  const melodia = [
    523, 659, 784, 659,
    587, 698, 880, 698,
    659, 784, 1046, 784,
    698, 587, 523, 0,
    784, 659, 587, 659,
    880, 784, 698, 587,
    659, 523, 587, 784,
    659, 587, 523, 0
  ];

  const bajos = [
    261, 293, 329, 349,
    261, 293, 392, 261
  ];

  function iniciarMusica() {
    detenerMusica();

    if (silenciado || !audio) return;

    notaActual = 0;

    musica = setInterval(() => {
      if (!jugando || silenciado) return;

      const nota =
        melodia[notaActual % melodia.length];

      if (nota) {
        tono(nota, .22, 'triangle', .10);
      }

      if (notaActual % 4 === 0) {
        const bajo = bajos[
          Math.floor(notaActual / 4) %
          bajos.length
        ];

        tono(bajo, .45, 'sine', .08);
      }

      if (notaActual % 8 === 0) {
        tono(2093, .14, 'sine', .05);
      }

      notaActual++;

    }, 260);
  }

  function detenerMusica() {
    clearInterval(musica);
    musica = null;
  }

  function comenzar() {
    prepararAudio();

    jugando = true;
    ultimoPuntaje = 0;

    celebrar();
    iniciarMusica();
  }

  function terminar() {
    if (!jugando) return;

    jugando = false;
    detenerMusica();
    derrota();
  }

  const canvas =
    document.getElementById('juego-canvas');

  const practicar =
    document.getElementById('practicar-juego');

  const jugar =
    document.getElementById('iniciar-juego');

  const saltar =
    document.getElementById('saltar');

  const puntuacion =
    document.getElementById('puntuacion-juego');

  const mensaje =
    document.getElementById('mensaje-juego');

  if (!canvas || !practicar || !puntuacion ||
      !mensaje || !saltar || !jugar) return;

  const controles =
    document.querySelector('.controles-juego');

  const botonAudio =
    document.createElement('button');

  botonAudio.type = 'button';
  botonAudio.textContent = '🔊 Sonido activado';
  botonAudio.setAttribute('aria-pressed', 'true');
  botonAudio.style.background = '#497c65';

  botonAudio.onclick = () => {
    prepararAudio();

    silenciado = !silenciado;

    if (volumen) {
      volumen.gain.value =
        silenciado ? 0 : .22;
    }

    botonAudio.textContent = silenciado
      ? '🔇 Sonido desactivado'
      : '🔊 Sonido activado';

    botonAudio.setAttribute(
      'aria-pressed', String(!silenciado)
    );

    if (silenciado) {
      detenerMusica();
    } else if (jugando) {
      iniciarMusica();
    }
  };

  controles.append(botonAudio);

  practicar.addEventListener('click', comenzar);

  jugar.addEventListener('click', () => {
    prepararAudio();
  });

  let ultimoSalto = 0;

  function sonidoSalto() {
    if (!jugando) return;

    const ahora = performance.now();

    if (ahora - ultimoSalto < 700) return;

    ultimoSalto = ahora;
    salto();
  }

  saltar.addEventListener(
    'pointerdown', sonidoSalto
  );

  canvas.addEventListener(
    'pointerdown', sonidoSalto
  );

  document.addEventListener('keydown', e => {
    if (
      jugando &&
      !e.repeat &&
      ['Space', 'ArrowUp', 'KeyW'].includes(e.code)
    ) {
      sonidoSalto();
    }
  });

  const observarPuntos = new MutationObserver(() => {
    const numero = Number(
      puntuacion.textContent.match(/\d+/)?.[0] || 0
    );

    if (jugando && numero > ultimoPuntaje) {
      copito();

      if (
        Math.floor(numero / 10) >
        Math.floor(ultimoPuntaje / 10)
      ) {
        celebrar();
      }
    }

    ultimoPuntaje = numero;
  });

  observarPuntos.observe(puntuacion, {
    childList: true,
    characterData: true,
    subtree: true
  });

  const observarMensaje = new MutationObserver(() => {
    if (mensaje.textContent.includes('Fin de la partida')) {
      terminar();
    }
  });

  observarMensaje.observe(mensaje, {
    childList: true,
    characterData: true,
    subtree: true
  });

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        jugando = false;
        detenerMusica();
      }
    }
  );

  document.querySelectorAll('[data-pagina]')
    .forEach(b => {
      b.addEventListener('click', () => {
        if (b.dataset.pagina !== 'juego') {
          jugando = false;
          detenerMusica();
        }
      });
    });

  document.getElementById('cerrar-sesion')
    ?.addEventListener('click', () => {
      jugando = false;
      detenerMusica();
    });

})();
