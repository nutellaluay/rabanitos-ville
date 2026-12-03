(() => {
  'use strict';

  let audio = null;
  let volumen = null;
  let silenciado = false;
  let jugando = false;
  let ultimoPuntaje = 0;
  let ultimoSalto = 0;

  function prepararAudio() {
    try {
      if (!audio) {
        const AC = window.AudioContext ||
          window.webkitAudioContext;

        if (!AC) return false;

        audio = new AC();
        volumen = audio.createGain();
        volumen.gain.value = silenciado ? 0 : .22;
        volumen.connect(audio.destination);
      }

      audio.resume().catch(() => {});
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
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = tipo;

    osc.frequency.setValueAtTime(
      frecuencia, inicio
    );

    if (frecuenciaFinal) {
      osc.frequency.exponentialRampToValueAtTime(
        frecuenciaFinal, inicio + duracion
      );
    }

    gain.gain.setValueAtTime(.001, inicio);

    gain.gain.exponentialRampToValueAtTime(
      intensidad, inicio + .015
    );

    gain.gain.exponentialRampToValueAtTime(
      .001, inicio + duracion
    );

    osc.connect(gain);
    gain.connect(volumen);

    osc.start(inicio);
    osc.stop(inicio + duracion + .02);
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
        tono(
          nota, .24, 'triangle',
          .24, i * .11
        );
      }
    );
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

  const controles =
    document.querySelector('.controles-juego');

  if (
    !canvas || !practicar || !jugar ||
    !saltar || !puntuacion ||
    !mensaje || !controles
  ) return;

  const botonAudio =
    document.createElement('button');

  botonAudio.type = 'button';
  botonAudio.textContent = '🔔 Efectos activados';
  botonAudio.style.background = '#497c65';

  botonAudio.setAttribute(
    'aria-pressed', 'true'
  );

  botonAudio.onclick = () => {
    prepararAudio();

    silenciado = !silenciado;

    if (volumen) {
      volumen.gain.value =
        silenciado ? 0 : .22;
    }

    botonAudio.textContent = silenciado
      ? '🔇 Efectos apagados'
      : '🔔 Efectos activados';

    botonAudio.setAttribute(
      'aria-pressed',
      String(!silenciado)
    );
  };

  controles.append(botonAudio);

  practicar.addEventListener('click', () => {
    prepararAudio();

    jugando = true;
    ultimoPuntaje = 0;
    ultimoSalto = 0;

    celebrar();
  });

 jugar.addEventListener('click', () => {
  prepararAudio();

  jugando = true;
  ultimoPuntaje = 0;
  ultimoSalto = 0;

  celebrar();
});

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
      ['Space', 'ArrowUp', 'KeyW']
        .includes(e.code)
    ) {
      sonidoSalto();
    }
  });

  new MutationObserver(() => {
    const numero = Number(
      puntuacion.textContent.match(/\d+/)?.[0]
      || 0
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

  }).observe(puntuacion, {
    childList: true,
    characterData: true,
    subtree: true
  });

  new MutationObserver(() => {
    if (
      jugando &&
      mensaje.textContent.includes(
        'Fin de la partida'
      )
    ) {
      jugando = false;
      derrota();
    }
  }).observe(mensaje, {
    childList: true,
    characterData: true,
    subtree: true
  });

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) jugando = false;
    }
  );

  document.querySelectorAll('[data-pagina]')
    .forEach(b => {
      b.addEventListener('click', () => {
        if (b.dataset.pagina !== 'juego') {
          jugando = false;
        }
      });
    });

  document.getElementById('cerrar-sesion')
    ?.addEventListener('click', () => {
      jugando = false;
    });

})();
