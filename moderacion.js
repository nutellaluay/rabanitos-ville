(() => {
  'use strict';

  const estados = {
    activo: 'Activo',
    suspendido: 'Suspendido',
    expulsado: 'Expulsado'
  };

  const colores = {
    activo: '#497c65',
    suspendido: '#a67b36',
    expulsado: '#c74759'
  };

  let busqueda = '';

  function crearPanelModeracion() {
    if (!perfil || perfil.rol !== 'admin') return;

    const panel = document.getElementById('panel-admin');
    if (!panel) return;

    document.getElementById('panel-moderacion')?.remove();

    const seccion = nodo('section', undefined, 'tarjeta');
    seccion.id = 'panel-moderacion';

    seccion.append(
      nodo('h2', '🎅🏻 Gestionar habitantes'),
      nodo('p', villa.nombre)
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
          (h.apodo || '').toLowerCase().includes(filtro) ||
          (h.usuario || '').toLowerCase().includes(filtro)
        )
      );

      if (!miembros.length) {
        lista.append(nodo('p', 'No se encontraron habitantes.'));
        return;
      }

      miembros.forEach(h => {
        const estado = h.estado_cuenta || 'activo';

        const tarjeta = nodo(
          'article', undefined, 'habitante'
        );

        const etiqueta = nodo(
          'strong', estados[estado] || estado
        );

        etiqueta.style.color = colores[estado];

        tarjeta.append(
          nodo('h3', h.apodo),
          nodo('p', '@' + h.usuario),
          nodo('p', h.personaje || 'Rabanito'),
          nodo('p', h.rol === 'representante'
            ? 'Representante' : 'Habitante'),
          etiqueta
        );

        const acciones = nodo('div');

        acciones.style.display = 'flex';
        acciones.style.flexWrap = 'wrap';
        acciones.style.gap = '8px';
        acciones.style.marginTop = '15px';

        function accion(titulo, nuevoEstado, color) {
          const b = boton(titulo, async () => {
            if (!confirm(
              titulo + ' a ' + h.apodo + '?'
            )) return;

            await rpc('moderar_habitante', {
              p_habitante: h.id,
              p_estado: nuevoEstado
            });

            await actualizar();
            mensaje('Estado de la cuenta actualizado.');
          });

          b.style.background = color;
          acciones.append(b);
        }

        if (estado === 'activo') {
          accion('Suspender', 'suspendido', '#a67b36');
          accion('Expulsar', 'expulsado', '#c74759');
        }

        if (estado === 'suspendido') {
          accion('Reactivar', 'activo', '#497c65');
          accion('Expulsar', 'expulsado', '#c74759');
        }

        if (estado === 'expulsado') {
          accion('Reactivar cuenta', 'activo', '#497c65');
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

  async function crearPanelSanciones() {
    if (!perfil || perfil.rol !== 'admin') return;

    const panel = document.getElementById('panel-admin');
    if (!panel) return;

    document.getElementById('panel-sanciones')?.remove();

    const villaId = villa.id;
    const villaNombre = villa.nombre;
    const saldo = villa.copitos;

    const seccion = nodo('section', undefined, 'tarjeta');
    seccion.id = 'panel-sanciones';

    const tituloSaldo = nodo(
      'h2', saldo + ' ❄️'
    );

    tituloSaldo.style.color = '#a16d35';

    const cantidad = nodo('input');
    cantidad.type = 'number';
    cantidad.min = '1';
    cantidad.max = String(saldo);
    cantidad.step = '1';
    cantidad.placeholder = 'Cantidad de copitos';

    const motivo = nodo('textarea');
    motivo.placeholder = 'Escribe el motivo de la sanción';
    motivo.maxLength = 250;
    motivo.rows = 3;

    const aviso = nodo('p', '');
    aviso.setAttribute('role', 'status');

    const retirar = boton('− Retirar copitos', async () => {
      const numero = Number(cantidad.value);
      const razon = motivo.value.trim();

      if (!Number.isInteger(numero) || numero <= 0) {
        throw new Error('Escribe una cantidad válida.');
      }

      if (numero > saldo) {
        throw new Error('Copitos insuficientes.');
      }

      if (razon.length < 3 || razon.length > 250) {
        throw new Error('Escribe el motivo de la sanción.');
      }

      if (!confirm(
        '¿Retirar ' + numero + ' copitos de ' +
        villaNombre + '?\n\nMotivo: ' + razon
      )) return;

      await rpc('retirar_copitos', {
        p_villa: villaId,
        p_cantidad: numero,
        p_motivo: razon
      });

      await actualizar();

      mensaje('Sanción aplicada correctamente.');
    });

    retirar.style.background = '#b62942';

    if (saldo <= 0) {
      retirar.disabled = true;
      aviso.textContent = 'La villa no tiene copitos disponibles.';
    }

    seccion.append(
      nodo('h2', '⚖️ Sanciones de la villa'),
      nodo('p', villaNombre),
      nodo('p', 'Saldo comunitario disponible'),
      tituloSaldo,
      nodo('label', 'Cantidad a retirar'),
      cantidad,
      nodo('label', 'Motivo obligatorio'),
      motivo,
      retirar,
      aviso,
      nodo('h3', 'Historial de sanciones')
    );

    const historial = nodo('div');
    seccion.append(historial);

    panel.append(seccion);

    try {
      const sanciones = await consulta(
        db.from('sanciones_villas')
          .select('*')
          .eq('villa_id', villaId)
          .order('fecha', { ascending: false })
          .limit(30)
      );

      if (!sanciones.length) {
        historial.append(nodo(
          'p', 'Esta villa todavía no tiene sanciones.'
        ));
        return;
      }

      sanciones.forEach(s => {
        const tarjeta = nodo(
          'article', undefined, 'habitante'
        );

        const perdida = nodo(
          'h3', '−' + s.cantidad + ' ❄️'
        );

        perdida.style.color = '#b62942';

        tarjeta.append(
          perdida,
          nodo('p', s.motivo),
          nodo('p',
            'Saldo anterior: ' + s.saldo_anterior + ' ❄️'
          ),
          nodo('p',
            'Saldo posterior: ' + s.saldo_nuevo + ' ❄️'
          ),
          nodo('small', fechaMexico(s.fecha)),
          nodo('p', 'Guardián responsable: ' + s.admin_id)
        );

        historial.append(tarjeta);
      });

    } catch (error) {
      historial.append(nodo(
        'p', 'No se pudo consultar el historial.'
      ));
    }
  }

  if (typeof dibujarAdmin === 'function') {
    const original = dibujarAdmin;

    dibujarAdmin = async function() {
      await original();
      crearPanelModeracion();
      await crearPanelSanciones();
    };

    if (
      typeof perfil !== 'undefined' &&
      perfil?.rol === 'admin' &&
      villa
    ) {
      crearPanelModeracion();
      crearPanelSanciones();
    }
  }

})();
(() => {
  async function panelTienda() {
    if (!perfil || perfil.rol !== 'admin') return;

    const panel = document.getElementById('panel-admin');
    if (!panel) return;

    document.getElementById('admin-tienda')?.remove();

    const seccion = nodo('section', undefined, 'tarjeta');
    seccion.id = 'admin-tienda';

    seccion.append(nodo('h2', '🏪 Administrar tienda'));

    const config = await consulta(
      db.from('configuracion_tienda')
        .select('abierta')
        .eq('id', 1)
        .single()
    );

    const estado = nodo('h3', config.abierta
      ? '🟢 Tienda abierta'
      : '🔴 Tienda cerrada');

    const cambiar = boton(
      config.abierta ? 'Cerrar tienda' : 'Abrir tienda',
      async () => {
        if (!confirm('¿Cambiar el estado de la tienda?')) return;

        await rpc('abrir_cerrar_tienda', {
          p_abierta: !config.abierta
        });

        await actualizar();
        mensaje('Estado de la tienda actualizado.');
      }
    );

    seccion.append(estado, cambiar);

    function formularioProducto(p = null) {
      const tarjeta = nodo('div', undefined, 'tarjeta');

      const nombre = nodo('input');
      nombre.placeholder = 'Nombre del producto';
      nombre.maxLength = 60;
      nombre.value = p?.nombre || '';

      const emoji = nodo('input');
      emoji.placeholder = 'Emoji del producto';
      emoji.value = p?.emoji || '🎁';

      const precio = nodo('input');
      precio.type = 'number';
      precio.min = 1;
      precio.max = 100000;
      precio.step = 1;
      precio.placeholder = 'Precio en copitos';
      precio.value = p?.precio || '';

      const disponible = selector([
        ['true', 'Disponible'],
        ['false', 'Oculto']
      ]);

      disponible.value = String(p?.disponible ?? true);

      tarjeta.append(
        nodo('h3', p ? p.nombre : '🎁 Nuevo producto'),
        nodo('label', 'Nombre'),
        nombre,
        nodo('label', 'Emoji'),
        emoji,
        nodo('label', 'Precio en copitos'),
        precio,
        nodo('label', 'Disponibilidad'),
        disponible,
        boton(
          p ? 'Guardar cambios' : 'Agregar producto',
          async () => {
            const valor = Number(precio.value);

            if (
              !nombre.value.trim() ||
              !emoji.value.trim() ||
              !Number.isInteger(valor) ||
              valor < 1 ||
              valor > 100000
            ) {
              throw new Error('Revisa los datos del producto.');
            }

            await rpc('guardar_producto', {
              p_id: p?.id ?? null,
              p_nombre: nombre.value.trim(),
              p_emoji: emoji.value.trim(),
              p_precio: valor,
              p_disponible: disponible.value === 'true'
            });

            await actualizar();
            mensaje('¡Producto guardado!');
          }
        )
      );

      return tarjeta;
    }

    seccion.append(formularioProducto());

    const lista = nodo('details');
    lista.append(nodo('summary', '✏️ Editar productos existentes'));

    productos.forEach(p => {
      lista.append(formularioProducto(p));
    });

    seccion.append(lista);
    panel.append(seccion);
  }

  const adminAnterior = dibujarAdmin;

  dibujarAdmin = async function() {
    await adminAnterior();

    try {
      await panelTienda();
    } catch (error) {
      mensaje(error.message);
    }
  };

  const tiendaAnterior = dibujarTienda;

  dibujarTienda = function() {
    tiendaAnterior();

    const contenedor = document.getElementById('catalogo');

    consulta(
      db.from('configuracion_tienda')
        .select('abierta')
        .eq('id', 1)
        .single()
    ).then(config => {
      if (!config.abierta) {
        contenedor.querySelectorAll('button').forEach(b => {
          b.disabled = true;
        });

        contenedor.prepend(nodo(
          'h3',
          '🔒 La tienda está cerrada temporalmente.'
        ));
      }
    }).catch(() => {
      contenedor.querySelectorAll('button').forEach(b => {
        b.disabled = true;
      });
    });
  };

  const ilustracionAnterior = ilustracion;

  ilustracion = function(producto, estilo) {
    if (producto.id > 17) {
      const dibujo = nodo('span', producto.emoji, 'emoji');
      dibujo.style.fontSize = '64px';
      return dibujo;
    }

    return ilustracionAnterior(producto, estilo);
  };
})();
