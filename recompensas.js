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

    .recompensas-barra {
      height: 12px;
      border-radius: 20px;
      background: #eaded7;
      overflow: hidden;
      margin: 12px 0;
    }

    .recompensas-barra div {
      height: 100%;
      width: 0%;
      background: linear-gradient(
        90deg, #497c65, #e9c477
      );
      transition: width .3s;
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
        <strong id="saltarin-personal">--/5</strong>
        <small>Tus copitos</small>
      </div>

      <div class="recompensas-contador">
        <strong id="saltarin-villa">--/30</strong>
        <small>Copitos de la villa</small>
      </div>

    </div>

    <div class="recompensas-barra">
      <div id="saltarin-barra"></div>
    </div>

    <p id="saltarin-estado" role="status">
      Consultando recompensas...
    </p>

    <details>
      <summary>¿Cuántos copitos puedo ganar?</summary>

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
          <tr><td>40–49</td><td>4 ❄️</td></tr>
          <tr><td>50 o más</td><td>5 ❄️</td></tr>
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

  jugar.disabled = true;

  async function actualizarRecompensas() {
    const estado = document.getElementById(
      'saltarin-estado'
    );

    try {
      const { data, error } =
        await window.db.rpc('estado_saltarin');

      if (error) throw error;

      document.getElementById(
        'saltarin-intentos'
      ).textContent =
        data.intentos_restantes + '/3';

      document.getElementById(
        'saltarin-personal'
      ).textContent =
        data.copitos_ganados + '/5';

      document.getElementById(
        'saltarin-villa'
      ).textContent =
        data.copitos_villa_hoy + '/30';

      document.getElementById(
        'saltarin-barra'
      ).style.width =
        Math.min(
          100,
          data.copitos_villa_hoy / 30 * 100
        ) + '%';

      if (data.copitos_villa_hoy >= 30) {
        estado.textContent =
          '¡Tu villa alcanzó su meta diaria! 🎉';
      } else if (data.copitos_ganados >= 5) {
        estado.textContent =
          '¡Ya ganaste tus cinco copitos de hoy!';
      } else if (data.intentos_restantes <= 0) {
        estado.textContent =
          'Ya utilizaste tus intentos de hoy.';
      } else {
        estado.textContent =
          'Las recompensas estarán disponibles pronto.';
      }

    } catch (error) {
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

})();
