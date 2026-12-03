(() => {
  'use strict';

  const estados = {
    activo: 'Activo',
    suspendido: 'Suspendido',
    expulsado: 'Expulsado'
  };

  const colores = {
    activo: '#497c65',
    suspendido: '#b68a42',
    expulsado: '#c74759'
  };

  let busqueda = '';

  function crearPanelModeracion() {
    if (!perfil || perfil.rol !== 'admin') {
      return;
    }

    const panel = document.getElementById(
      'panel-admin'
    );

    if (!panel) return;

    document.getElementById(
      'panel-moderacion'
    )?.remove();

    const seccion = nodo(
      'section', undefined, 'tarjeta'
    );

    seccion.id = 'panel-moderacion';

    seccion.append(
      nodo('h2', '🎅🏻 Gestionar habitantes'),
      nodo('p', villa.nombre),
      nodo(
        'p',
        'Administra el acceso de los Rabanitos.'
      )
    );

    const buscar = nodo('input');

    buscar.type = 'search';
    buscar.placeholder = 'Buscar habitante...';
    buscar.value = busqueda;

    const lista = nodo('div');

    function mostrarHabitantes() {
      lista.replaceChildren();

      const filtro = busqueda.toLowerCase();

      const miembros = habitantes.filter(h =>
        h.rol !== 'admin' &&
        (
          (h.apodo || '').toLowerCase()
            .includes(filtro) ||
          (h.usuario || '').toLowerCase()
            .includes(filtro)
        )
      );

      if (!miembros.length) {
        lista.append(nodo(
          'p',
          'No se encontraron habitantes.'
        ));

        return;
      }

      miembros.forEach(h => {
        const estado =
          h.estado_cuenta || 'activo';

        const tarjeta = nodo(
          'article', undefined, 'habitante'
        );

        const etiqueta = nodo(
          'strong',
          estados[estado] || estado
        );

        etiqueta.style.color =
          colores[estado] || '#50434c';

        tarjeta.append(
          nodo('h3', h.apodo),
          nodo('p', '@' + h.usuario),
          nodo('p', h.personaje || 'Rabanito'),
          nodo(
            'p',
            h.rol === 'representante'
              ? 'Representante'
              : 'Habitante'
          ),
          etiqueta
        );

        const acciones = nodo('div');

        acciones.style.display = 'flex';
        acciones.style.flexWrap = 'wrap';
        acciones.style.gap = '8px';
        acciones.style.marginTop = '15px';

        function accion(
          titulo, nuevoEstado, color
        ) {
          const b = boton(titulo, async () => {
            const pregunta = {
              suspendido:
                '¿Suspender temporalmente a ',
              expulsado:
                '¿Expulsar de la villa a ',
              activo:
                '¿Reactivar la cuenta de '
            };

            if (!confirm(
              pregunta[nuevoEstado] +
              h.apodo + '?'
            )) return;

            await rpc('moderar_habitante', {
              p_habitante: h.id,
              p_estado: nuevoEstado
            });

            await actualizar();

            mensaje(
              'Estado de la cuenta actualizado.'
            );
          });

          b.style.background = color;

          acciones.append(b);
        }

        if (estado === 'activo') {
          accion(
            'Suspender',
            'suspendido',
            '#a67b36'
          );

          accion(
            'Expulsar',
            'expulsado',
            '#c74759'
          );
        }

        if (estado === 'suspendido') {
          accion(
            'Reactivar',
            'activo',
            '#497c65'
          );

          accion(
            'Expulsar',
            'expulsado',
            '#c74759'
          );
        }

        if (estado === 'expulsado') {
          accion(
            'Reactivar cuenta',
            'activo',
            '#497c65'
          );
        }

        tarjeta.append(acciones);
        lista.append(tarjeta);
      });
    }

    buscar.addEventListener('input', () => {
      busqueda = buscar.value;
      mostrarHabitantes();
    });

    seccion.append(buscar, lista);
    panel.append(seccion);

    mostrarHabitantes();
  }

  if (typeof dibujarAdmin === 'function') {
    const original = dibujarAdmin;

    dibujarAdmin = async function() {
      await original();
      crearPanelModeracion();
    };

    if (
      typeof perfil !== 'undefined' &&
      perfil?.rol === 'admin' &&
      villa
    ) {
      crearPanelModeracion();
    }
  }

})();
