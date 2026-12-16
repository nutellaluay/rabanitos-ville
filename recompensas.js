(() => {
  'use strict';

  const pagina = document.getElementById(
    'pagina-juego'
  );

  const jugar = document.getElementById(
    'iniciar-juego'
  );

  const practicar = document.getElementById(
    'practicar-juego'
  );

  if (!pagina || !jugar || !practicar) return;

  const estilo = document.createElement('style');

  estilo.textContent = `
    .recompensas-panel {
      background: #fff3df;
      border: 2px solid #e9c477;
      border-radius: 20px;
      padding: 15px;
      margin: 16px 0;
    }

    .recompensas-contadores {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }

    .recompensas-contador {
      background: #fffdf8;
      border: 1px solid #e9d5c0;
      border-radius: 14px;
      padding: 12px 5px;
      text-align: center;
    }

    .recompensas-contador strong {
      display: block;
      font-size: 23px;
      color: #921b32;
    }

    .recompensas-contador small {
      font-size: 11px;
      color: #805f50;
    }

    .recompensas-tabla {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
      margin-top: 12px;
    }

    .recompensas-tabla td,
    .recompensas-tabla th {
      padding: 9px;
      border-bottom: 1px solid #eaded7;
      text-align: left;
    }

    .recompensas-tabla td:last-child,
    .recompensas-tabla th:last-child {
      text-align: right;
    }

    @media (max-width: 600px) {
      .recompensas-contador strong {
        font-size: 19px;
      }

      .recompensas-panel {
        padding: 10px;
      }
    }
  `;

  document.head.append(estilo);

  const panel = document.createElement('section');
  panel.className = 'recompensas-panel';

  panel.innerHTML = `
    <h3>❄️ Recompensas diarias</h3>

    <div class="recompensas-contadores">

      <div class="recompensas-contador">
        <strong id="saltarin-intentos">--/3</strong>
        <small>Intentos disponibles</small>
      </div>

      <div class="recompensas-contador">
        <strong id="saltarin-personal">--</strong>
        <small>Tus copitos de hoy</small>
      </div>

      <div class="recompensas-contador">
        <strong id="saltarin-villa">--</strong>
        <small>Copitos de la villa hoy</small>
      </div>

    </div>

    <p id="saltarin-estado" role="status">
      Consultando recompensas...
    </p>

    <details>
      <summary>¿Cuántos copitos puedo ganar?</summary>

      <p>
        Cada 10 copitos recolectados suman 1 ❄️
        para tu villa, hasta 20 ❄️ por partida.
      </p>

      <table class="recompensas-tabla">
        <thead>
          <tr>
            <th>Recolectados</th>
            <th>Recompensa</th>
          </tr>
        </thead>

        <tbody>
          <tr><td>0–9</td><td>0 ❄️</td></tr>
          <tr><td>10–19</td><td>1 ❄️</td></tr>
          <tr><td>20–29</td><td>2 ❄️</td></tr>
          <tr><td>30–39</td><td>3 ❄️</td></tr>
          <tr><td>…</td><td>…</td></tr>
          <tr><td>200 o más</td><td>20 ❄️</td></tr>
        </tbody>
      </table>

      <p>
        Los intentos se renuevan a medianoche,
        hora de Ciudad de México.
      </p>

      <p>
        Puedes practicar todas las veces que quieras.
      </p>
    </details>
  `;

  const canvas = document.getElementById(
    'juego-canvas'
  );

  pagina.insertBefore(panel, canvas);

  jugar.textContent = '❄️ Jugar por copitos';
  practicar.textContent = '🎮 Practicar sin límite';

  // Si el servidor no envia un dato, se muestra "--".

  function cifra(valor) {
    const n = Number(valor);

    return valor !== null &&
      valor !== '' &&
      Number.isFinite(n) ? n : null;
  }

  function mostrar(id, valor, sufijo = '') {
    document.getElementById(id).textContent =
      (valor === null ? '--' : valor) + sufijo;
  }

  async function actualizarRecompensas() {
    const estado = document.getElementById(
      'saltarin-estado'
    );

    try {
      const { data, error } =
        await window.db.rpc('estado_saltarin');

      if (error) throw error;
      if (!data) throw new Error('Sin datos');

      const intentos = cifra(data.intentos_restantes);

      mostrar('saltarin-intentos', intentos, '/3');

      mostrar(
        'saltarin-personal',
        cifra(data.copitos_ganados)
      );

      mostrar(
        'saltarin-villa',
        cifra(data.copitos_villa_hoy)
      );

      if (intentos === null) {
        estado.textContent = '';
      } else if (intentos <= 0) {
        estado.textContent =
          'Ya utilizaste tus intentos de hoy. ' +
          '¡Puedes seguir practicando!';
      } else if (intentos === 1) {
        estado.textContent =
          'Te queda 1 intento con recompensa hoy.';
      } else {
        estado.textContent =
          'Te quedan ' + intentos +
          ' intentos con recompensa hoy.';
      }

    } catch (error) {
      mostrar('saltarin-intentos', null, '/3');
      mostrar('saltarin-personal', null);
      mostrar('saltarin-villa', null);

      estado.textContent =
        'No se pudieron consultar las recompensas.';
    }
  }

  window.actualizarRecompensas =
    actualizarRecompensas;

  document.querySelectorAll(
    '[data-pagina="juego"]'
  ).forEach(b => {
    b.addEventListener(
      'click', actualizarRecompensas
    );
  });

  // Actualizar los contadores al terminar una partida
  // con recompensa. Las practicas no gastan intentos.

  const aviso = document.getElementById(
    'mensaje-juego'
  );

  if (aviso) {
    let ultimoAviso = '';

    new MutationObserver(() => {
      const texto = aviso.textContent;

      if (texto === ultimoAviso) return;

      ultimoAviso = texto;

      if (
        texto.includes('Fin de la partida') &&
        !texto.includes('Validando') &&
        !texto.includes('Modo práctica')
      ) {
        actualizarRecompensas();
      }
    }).observe(aviso, {
      childList: true,
      characterData: true,
      subtree: true
    });
  }

})();
