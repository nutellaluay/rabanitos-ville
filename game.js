(() => {
  'use strict';

  const canvas = document.getElementById('juego-canvas');
  const ctx = canvas.getContext('2d');

  canvas.width = 320;
  canvas.height = 180;

  ctx.imageSmoothingEnabled = false;

  const W = 320;
  const H = 180;
  const suelo = 151;

  let jugando = false;
  let puntuacion = 0;
  let distancia = 0;
  let velocidad = 2;
  let tiempo = 0;
  let ultimo = 0;
  let acumulado = 0;
  let animacion = 0;

  let obstaculos = [];
  let copitos = [];

  const jugador = {
    x: 45,
    y: suelo - 27,
    w: 23,
    h: 27,
    vy: 0,
    enSuelo: true
  };

  const colores = {
    cielo: '#b8c9f0',
    nieve: '#fffaff',
    rosa: '#e987b5',
    rosaClaro: '#ffc4db',
    rosaOscuro: '#ad507e',
    rojo: '#df4565',
    morado: '#68557f'
  };

  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(x),
      Math.round(y),
      w,
      h
    );
  }

  function montana(x, y, ancho, alto) {
    for (let i = 0; i < alto; i += 4) {
      const a = ancho * (i + 4) / alto;

      rect(
        x - a / 2,
        y + i,
        a,
        4,
        i < alto * .35
          ? '#f7f4ff'
          : '#a1a8d9'
      );
    }
  }

  function pino(x, y, escala = 1) {
    rect(x - 2, y - 8, 5, 8, '#997c9e');

    for (let i = 0; i < 3; i++) {
      const ancho = (12 + i * 8) * escala;
      const altura = 12 * escala;

      for (let j = 0; j < altura; j += 3) {
        const a = ancho * (j + 3) / altura;

        rect(
          x - a / 2,
          y - 45 * escala +
            i * 11 * escala + j,
          a,
          3,
          j < 5 ? '#ffffff' : '#799bb5'
        );
      }
    }
  }

  function casita(x, y) {
    rect(x, y - 22, 30, 22, '#e9b6d7');

    for (let i = 0; i < 16; i += 3) {
      rect(
        x + 15 - i,
        y - 38 + i,
        i * 2 + 3,
        3,
        '#967abf'
      );
    }

    rect(x - 2, y - 23, 34, 4, '#ffffff');
    rect(x + 11, y - 13, 8, 13, '#9271ae');
    rect(x + 4, y - 16, 6, 7, '#ffe6a6');
    rect(x + 21, y - 16, 6, 7, '#ffe6a6');
  }

  function fondo() {
    rect(0, 0, W, H, colores.cielo);

    rect(260, 18, 20, 20, '#fff1cf');
    rect(256, 22, 28, 12, '#fff1cf');

    montana(25, 43, 115, 100);
    montana(118, 22, 150, 125);
    montana(235, 42, 140, 105);
    montana(315, 30, 100, 115);

    for (let i = 0; i < 7; i++) {
      const x = (
        i * 62 - distancia * .2 % 434 + 434
      ) % 434 - 40;

      pino(x, 145, .85 + i % 3 * .15);
    }

    for (let i = 0; i < 3; i++) {
      const x = (
        i * 135 - distancia * .35 % 405 + 405
      ) % 405 - 40;

      casita(x, 146);
    }

    rect(0, suelo - 4, W, 8, '#ffffff');
    rect(0, suelo + 4, W, 25, '#c9c4eb');
    rect(0, suelo + 9, W, 3, '#aaa5d8');

    for (let i = 0; i < 18; i++) {
      const x = (
        i * 23 - distancia % 414 + 414
      ) % 414;

      rect(x, 166, 10, 3, '#b6b1df');
    }

    for (let i = 0; i < 45; i++) {
      const x = (i * 73 + tiempo * .15) % W;
      const y = (i * 31 + tiempo * .5) % suelo;

      rect(x, y, 2, 2, '#ffffff');
    }
  }

  function rabanito(x, y) {
    const sprite = [
      '000000RRRR000000',
      '00000RRRRRR00000',
      '0000RRRRRRRR0000',
      '000RRRRRRRRRWW00',
      '00RRRRRRRRRRWW00',
      '00WWWWWWWWWWW000',
      '0WWWWWWWWWWWWW00',
      '000PPPPPPPPPP000',
      '00PPPPPPPPPPPP00',
      '0PPPPPPPPPPPPPP0',
      '0PPPDP PPPDPPPP0',
      '0PPPDPPPPPDPPPP0',
      '0PPLPPPPPPLPPPP0',
      '00PPPPDDPPPPP000',
      '000PPPPPPPPP0000',
      '0000PPPPPPP00000',
      '00000PPPPP000000',
      '000000PPP0000000',
      '0000000P00000000'
    ];

    const paleta = {
      R: colores.rojo,
      W: '#ffffff',
      P: colores.rosa,
      L: colores.rosaClaro,
      D: '#65445f'
    };

    sprite.forEach((fila, j) => {
      [...fila].forEach((pixel, i) => {
        if (paleta[pixel]) {
          rect(
            x + i * 1.5,
            y + j * 1.5,
            2,
            2,
            paleta[pixel]
          );
        }
      });
    });

    const paso = Math.floor(tiempo / 7) % 2;

    rect(x + 5, y + 26, 5, 3,
      colores.rosaOscuro);

    rect(x + 15, y + 26 - paso * 2,
      5, 3, colores.rosaOscuro);
  }

  function regalo(x, y, tipo) {
    const color = tipo % 2
      ? '#e99dc9'
      : '#a99be0';

    rect(x, y, 17, 17, color);
    rect(x - 1, y, 19, 4, color);
    rect(x + 7, y, 3, 17, '#fff1bf');
    rect(x, y + 7, 17, 3, '#fff1bf');

    rect(x + 3, y - 4, 5, 4, '#fff1bf');
    rect(x + 10, y - 4, 5, 4, '#fff1bf');
  }

  function muneco(x, y) {
    rect(x + 2, y + 8, 16, 13, '#ffffff');
    rect(x + 5, y, 11, 11, '#ffffff');
    rect(x + 6, y + 3, 2, 2, '#655477');
    rect(x + 12, y + 3, 2, 2, '#655477');
    rect(x + 10, y + 6, 5, 2, '#efac76');
    rect(x + 3, y + 9, 14, 3, '#dc8ab6');
    rect(x + 9, y + 14, 2, 2, '#655477');
  }

  function copo(x, y) {
    rect(x - 5, y, 11, 2, '#ffffff');
    rect(x, y - 5, 2, 11, '#ffffff');
    rect(x - 3, y - 3, 2, 2, '#ffffff');
    rect(x + 3, y + 3, 2, 2, '#ffffff');
    rect(x + 3, y - 3, 2, 2, '#ffffff');
    rect(x - 3, y + 3, 2, 2, '#ffffff');
    rect(x, y, 2, 2, '#9cc8ed');
  }

  function dibujar() {
    fondo();

    copitos.forEach(c => {
      if (!c.recogido) copo(c.x, c.y);
    });

    obstaculos.forEach(o => {
      if (o.tipo === 0) {
        regalo(o.x, o.y, o.color);
      } else {
        muneco(o.x, o.y);
      }
    });

    rabanito(jugador.x, jugador.y);

    rect(8, 8, 100, 18, '#fffaff');

    ctx.fillStyle = colores.morado;
    ctx.font = 'bold 10px monospace';
    ctx.fillText(
      'COPITOS: ' + puntuacion,
      14,
      20
    );

    if (!jugando) {
      rect(55, 51, 210, 65, '#fffaff');

      ctx.fillStyle = colores.morado;
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';

      ctx.fillText(
        'RABANITO SALTARIN',
        W / 2,
        72
      );

      ctx.font = '10px monospace';

      ctx.fillText(
        'Toca Jugar para comenzar',
        W / 2,
        91
      );

      ctx.fillText(
        'Salta y recoge copitos',
        W / 2,
        104
      );

      ctx.textAlign = 'left';
    }
  }

  function generar() {
    const tipo = Math.random() < .5 ? 0 : 1;
    const alto = tipo === 0 ? 17 : 21;

    obstaculos.push({
      x: W + 15,
      y: suelo - alto,
      w: 17,
      h: alto,
      tipo,
      color: Math.floor(Math.random() * 2)
    });

    for (let i = 0; i < 4; i++) {
      copitos.push({
        x: W + i * 20,
        y: suelo - 46 -
          Math.sin(i / 3 * Math.PI) * 20,
        recogido: false
      });
    }
  }

  function saltar() {
    if (!jugando) return;

    if (jugador.enSuelo) {
      jugador.vy = -7.5;
      jugador.enSuelo = false;
    }
  }

  function colision(a, b) {
    return (
      a.x + 4 < b.x + b.w &&
      a.x + a.w - 4 > b.x &&
      a.y + 5 < b.y + b.h &&
      a.y + a.h - 2 > b.y
    );
  }

  function actualizarJuego() {
    tiempo++;
    distancia += velocidad;

    velocidad = Math.min(
      4.2,
      2 + tiempo / 1800
    );

    jugador.vy += .33;
    jugador.y += jugador.vy;

    if (jugador.y >= suelo - jugador.h) {
      jugador.y = suelo - jugador.h;
      jugador.vy = 0;
      jugador.enSuelo = true;
    }

    if (tiempo % 105 === 0) generar();

    obstaculos.forEach(o => {
      o.x -= velocidad;
    });

    copitos.forEach(c => {
      c.x -= velocidad;

      if (
        !c.recogido &&
        c.x > jugador.x - 4 &&
        c.x < jugador.x + jugador.w + 4 &&
        c.y > jugador.y - 4 &&
        c.y < jugador.y + jugador.h + 4
      ) {
        c.recogido = true;
        puntuacion++;

        document.getElementById(
          'puntuacion-juego'
        ).textContent =
          'Copitos recogidos: ' + puntuacion;
      }
    });

    obstaculos = obstaculos.filter(
      o => o.x > -30
    );

    copitos = copitos.filter(
      c => c.x > -15 && !c.recogido
    );

    if (
      obstaculos.some(o => colision(jugador, o))
    ) {
      terminar();
    }
  }

  function ciclo(marca) {
    if (!jugando) return;

    if (document.getElementById(
      'pagina-juego'
    ).hidden) {
      terminar();
      return;
    }

    if (!ultimo) ultimo = marca;

    acumulado += Math.min(
      marca - ultimo,
      100
    );

    ultimo = marca;

    while (acumulado >= 1000 / 60 && jugando) {
      actualizarJuego();
      acumulado -= 1000 / 60;
    }

    dibujar();

    if (jugando) {
      animacion = requestAnimationFrame(ciclo);
    }
  }

  function comenzar() {
    cancelAnimationFrame(animacion);

    jugando = true;
    puntuacion = 0;
    distancia = 0;
    tiempo = 0;
    velocidad = 2;
    ultimo = 0;
    acumulado = 0;

    obstaculos = [];
    copitos = [];

    jugador.y = suelo - jugador.h;
    jugador.vy = 0;
    jugador.enSuelo = true;

    document.getElementById(
      'puntuacion-juego'
    ).textContent = 'Copitos recogidos: 0';

    document.getElementById(
      'mensaje-juego'
    ).textContent =
      '¡Toca la pantalla para saltar!';

    animacion = requestAnimationFrame(ciclo);
  }

  function terminar() {
    jugando = false;
    cancelAnimationFrame(animacion);

    document.getElementById(
      'mensaje-juego'
    ).textContent =
      '¡Fin de la partida! Recogiste ' +
      puntuacion +
      ' copitos. Modo práctica, sin recompensa.';

    dibujar();
  }

  document.getElementById(
    'iniciar-juego'
  ).onclick = () => {
    document.getElementById(
      'mensaje-juego'
    ).textContent =
      'Las recompensas todavía no están habilitadas. Puedes practicar.';
  };

  document.getElementById(
    'practicar-juego'
  ).onclick = comenzar;

  document.getElementById(
    'saltar'
  ).addEventListener('pointerdown', e => {
    e.preventDefault();
    saltar();
  });

  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    saltar();
  });

  document.addEventListener('keydown', e => {
    if (
      jugando &&
      ['Space', 'ArrowUp', 'KeyW'].includes(e.code)
    ) {
      e.preventDefault();

      if (!e.repeat) saltar();
    }
  });

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden && jugando) terminar();
    }
  );

  dibujar();

})();
