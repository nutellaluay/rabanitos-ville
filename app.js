const db = supabase.createClient(
  'https://prwsjemldjydkntacebc.supabase.co',
  'sb_publishable_MXVwJHnVEkMqQltbAZOKrw_vCwHATgx'
);

window.db = db;

const $ = id => document.getElementById(id);

let perfil = null;
let villa = null;
let productos = [];
let inventario = [];
let habitantes = [];
let misiones = [];
let completadas = [];
let rondaTimer = null;

const estilos = [
  ['fresa', '🍓 Fresa'],
  ['magico', '🔮 Mágico'],
  ['polar', '❄️ Polar']
];

function nodo(tag, texto, clase) {
  const el = document.createElement(tag);
  if (texto !== undefined) el.textContent = texto;
  if (clase) el.className = clase;
  return el;
}

function boton(texto, accion) {
  const b = nodo('button', texto);
  b.type = 'button';
  b.onclick = async () => {
    b.disabled = true;
    try {
      await accion();
    } catch (e) {
      mensaje(e.message);
    } finally {
      b.disabled = false;
    }
  };
  return b;
}

function selector(opciones) {
  const s = nodo('select');
  opciones.forEach(([valor, texto]) => {
    const o = nodo('option', texto);
    o.value = valor;
    s.append(o);
  });
  return s;
}

function mensaje(texto) {
  $('mensaje-app').textContent = texto || '';
}

async function consulta(peticion) {
  const { data, error } = await peticion;
  if (error) throw error;
  return data;
}

async function rpc(nombre, parametros = {}) {
  return consulta(db.rpc(nombre, parametros));
}

function pantalla(id) {
  ['acceso', 'registro', 'aplicacion'].forEach(p => {
    $(p).hidden = p !== id;
  });
}

function correoUsuario(usuario) {
  const u = usuario.trim().toLowerCase();
  return u.includes('@')
    ? u
    : `${u}@rabanitos.invalid`;
}

$('mostrar-registro').onclick = () => {
  pantalla('registro');
};

$('volver-login').onclick = () => {
  pantalla('acceso');
};

$('login-form').onsubmit = async e => {
  e.preventDefault();

  const enviar = e.currentTarget.querySelector(
    'button[type="submit"]'
  );

  enviar.disabled = true;
  $('mensaje-acceso').textContent = 'Entrando...';

  try {
    await consulta(db.auth.signInWithPassword({
      email: correoUsuario($('login-usuario').value),
      password: $('login-password').value
    }));

    await cargarSesion();
    $('mensaje-acceso').textContent = '';
  } catch (error) {
    $('mensaje-acceso').textContent = error.message;
  } finally {
    enviar.disabled = false;
  }
};

$('registro-form').onsubmit = async e => {
  e.preventDefault();

  const formulario = $('registro-form');
  const enviar = formulario.querySelector(
    'button[type="submit"]'
  );

  enviar.disabled = true;

  $('mensaje-registro').textContent =
    'Preparando tu llegada a la villa... 🎀';

  try {
    const usuario = $('reg-usuario')
      .value.trim().toLowerCase();

    const apodo = $('reg-apodo').value.trim();
    const password = $('reg-password').value;
    const codigo = $('reg-codigo').value.trim();
    const personaje = $('reg-personaje').value;

    if (!/^[a-z0-9_]{3,24}$/.test(usuario)) {
      throw new Error('Elige un usuario válido.');
    }

    if (password.length < 8) {
      throw new Error(
        'Tu contraseña debe tener al menos 8 caracteres.'
      );
    }

    const resultado = await consulta(
      db.auth.signUp({
        email: correoUsuario(usuario),
        password: password,
        options: {
          data: {
            usuario,
            apodo,
            codigo,
            personaje
          }
        }
      })
    );

    if (!resultado.session) {
      throw new Error(
        'No se pudo iniciar sesión.'
      );
    }

    formulario.reset();
    await cargarSesion();

    mensaje('¡Bienvenido a tu villa, rabanito! 🎀');

  } catch (error) {
    $('mensaje-registro').textContent =
      '¡Ups, rabanito! Revisa tu usuario, apodo y código secreto. Si el problema continúa, contacta a un administrador.';
  } finally {
    enviar.disabled = false;
  }
};

$('cerrar-sesion').onclick = async () => {
  clearInterval(rondaTimer);

  try {
    await consulta(db.auth.signOut());

    perfil = null;
    villa = null;
    inventario = [];
    habitantes = [];
    productos = [];
    misiones = [];
    completadas = [];

    $('login-form').reset();
    $('registro-form').reset();

    pantalla('acceso');
  } catch (e) {
    mensaje(e.message);
  }
};

async function cargarSesion() {
  const { data, error } = await db.auth.getUser();

  if (error || !data.user) {
    pantalla('acceso');
    return;
  }

  villa = null;

  perfil = await consulta(
    db.from('habitantes')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle()
  );

  if (!perfil) {
    await db.auth.signOut();
    pantalla('acceso');

    $('mensaje-acceso').textContent =
      'Esta cuenta todavía no pertenece a una villa.';

    return;
  }

  $('nav-admin').hidden = perfil.rol !== 'admin';

  await actualizar();

  pantalla('aplicacion');
  mostrarPagina('villa');

  clearInterval(rondaTimer);

  rondaTimer = setInterval(() => {
    if (
      perfil &&
      !$('pagina-destacados').hidden &&
      !puedeEditar()
    ) {
      cargarDestacados().catch(
        e => mensaje(e.message)
      );
    }
  }, 30000);
}

function puedeEditar() {
  return ['admin', 'representante'].includes(
    perfil?.rol
  );
}

async function actualizar() {
  if (!perfil) return;

  const id = villa?.id || perfil.villa_id;

  const resultados = await Promise.all([
    consulta(
      db.from('villas')
        .select('*').eq('id', id).single()
    ),
    consulta(
      db.from('catalogo')
        .select('*').order('id')
    ),
    consulta(
      db.from('inventario')
        .select('*').eq('villa_id', id)
    ),
    consulta(
      db.from('habitantes')
        .select('*').eq('villa_id', id)
    ),
    consulta(
      db.from('misiones')
        .select('*').order('inicio')
    ),
    consulta(
      db.from('misiones_completadas')
        .select('*').eq('villa_id', id)
    )
  ]);

  [
    villa,
    productos,
    inventario,
    habitantes,
    misiones,
    completadas
  ] = resultados;

  $('saldo').textContent = villa.copitos;

  dibujarVilla();
  dibujarTienda();
  dibujarInventario();
  dibujarMisiones();
  dibujarHabitantes();

  await cargarDestacados();

  if (perfil.rol === 'admin') {
    await dibujarAdmin();
  }
}

function mostrarPagina(nombre) {
  document.querySelectorAll('.pagina')
    .forEach(p => {
      p.hidden = p.id !== `pagina-${nombre}`;
    });

  document.querySelectorAll('[data-pagina]')
    .forEach(b => {
      b.classList.toggle(
        'activo',
        b.dataset.pagina === nombre
      );
    });

  mensaje('');
}

document.querySelectorAll('[data-pagina]')
  .forEach(b => {
    b.onclick = async () => {
      mostrarPagina(b.dataset.pagina);

      try {
        await actualizar();
      } catch (e) {
        mensaje(e.message);
      }
    };
  });

function productoDe(item) {
  return productos.find(
    p => p.id === item.producto_id
  );
}

function ilustracion(producto, estilo = 'fresa') {
  if (!window.rabanitosArte) {
    return nodo('span', producto.emoji, 'emoji');
  }

  const img = nodo('img');
  img.alt = producto.nombre;

  img.src = window.rabanitosArte.producto(
    producto.id, estilo
  );

  img.onerror = () => {
    img.replaceWith(
      nodo('span', producto.emoji, 'emoji')
    );
  };

  return img;
}

function dibujarVilla() {
  $('nombre-villa').textContent = villa.nombre;
  $('descripcion-villa').textContent =
    villa.descripcion || '';

  const mapa = $('mapa-villa');
  mapa.replaceChildren();

  for (let i = 1; i <= 25; i++) {
    const item = inventario.find(
      x => x.posicion === i && x.colocado
    );

    const casilla = nodo(
      'div', undefined, 'casilla'
    );

    if (item) {
      const p = productoDe(item);

      // Solo se aceptan los estilos conocidos: un valor
      // inesperado no debe romper el dibujo de la villa.

      const estiloValido = estilos.some(
        ([valor]) => valor === item.estilo
      ) ? item.estilo : 'fresa';

      casilla.classList.add(
        'ocupada',
        `estilo-${estiloValido}`
      );

      if (p) {
        casilla.append(
          ilustracion(p, item.estilo),
          nodo('span', p.nombre)
        );
      }
    } else {
      casilla.append(nodo('span', '❄️'));
    }

    mapa.append(casilla);
  }

  const total = inventario.filter(
    i => i.colocado
  ).length;

  $('progreso-villa').value = total;

  $('texto-progreso').textContent =
    `${total} de 25 espacios decorados`;

  const actividad = $('actividad');
  actividad.replaceChildren();

  const compras = [...inventario]
    .sort((a, b) =>
      new Date(b.comprado_en) -
      new Date(a.comprado_en)
    )
    .slice(0, 5);

  compras.forEach(item => {
    const p = productoDe(item);

    actividad.append(nodo(
      'div',
      `${item.comprador} compró ${p?.nombre || 'una decoración'} · −${item.precio_pagado} ❄️`,
      'actividad-item'
    ));
  });

  if (!compras.length) {
    actividad.append(nodo(
      'p',
      '¡Aquí comenzará nuestra historia navideña!'
    ));
  }

  if (puedeEditar()) {
    const tarjeta = nodo(
      'div', undefined, 'tarjeta'
    );

    const nombre = nodo('input');
    nombre.value = villa.nombre;
    nombre.maxLength = 40;

    const descripcion = nodo('textarea');
    descripcion.value = villa.descripcion || '';
    descripcion.maxLength = 250;

    tarjeta.append(
      nodo('h3', 'Personalizar mi villa'),
      nodo('label', 'Nombre de la villa'),
      nombre,
      nodo('label', 'Descripción'),
      descripcion,
      boton('Guardar cambios', async () => {
        await rpc('editar_villa', {
          p_villa: villa.id,
          p_nombre: nombre.value,
          p_descripcion: descripcion.value
        });

        await actualizar();
        mensaje('¡Villa actualizada! 🎀');
      })
    );

    actividad.append(tarjeta);
  }
}

function dibujarTienda() {
  const contenedor = $('catalogo');
  contenedor.replaceChildren();

  productos.forEach(p => {
    const tarjeta = nodo(
      'article', undefined, 'producto'
    );

    const comprar = boton('Comprar', async () => {
      if (!confirm(
        `¿Comprar ${p.nombre} por ${p.precio} copitos?`
      )) return;

      await rpc('comprar_decoracion', {
        p_producto: p.id
      });

      await actualizar();
      mensaje('¡Decoración comprada! 🎀');
    });

    comprar.disabled =
      villa.copitos < p.precio ||
      villa.id !== perfil.villa_id;

    tarjeta.append(
      ilustracion(p),
      nodo('h3', p.nombre),
      nodo('p', `${p.precio} ❄️`, 'precio'),
      comprar
    );

    contenedor.append(tarjeta);
  });
}

function dibujarInventario() {
  const contenedor = $('lista-inventario');
  contenedor.replaceChildren();

  if (!inventario.length) {
    contenedor.append(nodo(
      'p',
      'Todavía no tienen decoraciones. ¡Visiten la tiendita!'
    ));
  }

  inventario.forEach(item => {
    const p = productoDe(item);
    if (!p) return;

    const tarjeta = nodo(
      'article', undefined, 'item-inventario'
    );

    const dibujo = ilustracion(p, item.estilo);
    dibujo.style.width = '110px';
    dibujo.style.maxWidth = '100%';

    tarjeta.append(
      dibujo,
      nodo('h3', p.nombre),
      nodo('p', `Comprado por ${item.comprador}`),
      nodo('p', item.colocado
        ? `Ubicación: ${item.posicion}`
        : 'Sin colocar')
    );

    if (puedeEditar()) {
      const estilo = selector(estilos);
      estilo.value = item.estilo;

      estilo.onchange = () => {
        if (
          dibujo.tagName === 'IMG' &&
          window.rabanitosArte
        ) {
          dibujo.src = window.rabanitosArte.producto(
            p.id, estilo.value
          );
        }
      };

      const espacios = [['', 'Sin colocar']];

      for (let i = 1; i <= 25; i++) {
        if (!inventario.some(
          x => x.id !== item.id &&
            x.posicion === i
        )) {
          espacios.push([i, `Espacio ${i}`]);
        }
      }

      const posicion = selector(espacios);
      posicion.value = item.posicion || '';

      tarjeta.append(
        nodo('label', 'Estilo'),
        estilo,
        nodo('label', 'Ubicación'),
        posicion,
        boton('Guardar decoración', async () => {
          await rpc('cambiar_estilo', {
            p_inventario: item.id,
            p_estilo: estilo.value
          });

          await rpc('colocar_decoracion', {
            p_inventario: item.id,
            p_posicion: posicion.value
              ? Number(posicion.value)
              : null
          });

          await actualizar();
          mensaje('¡Decoración actualizada!');
        })
      );
    }

    contenedor.append(tarjeta);
  });
}

function dibujarMisiones() {
  const contenedor = $('lista-misiones');
  contenedor.replaceChildren();

  if (!misiones.length) {
    contenedor.append(nodo(
      'p',
      'Las misiones comienzan el 3 de diciembre.'
    ));
  }

  misiones.forEach(m => {
    const hecha = completadas.some(
      c => c.mision_id === m.id
    );

    const tarjeta = nodo(
      'article',
      undefined,
      hecha ? 'mision completada' : 'mision'
    );

    tarjeta.append(
      nodo('h3', `${m.emoji} ${m.titulo}`),
      nodo('p', m.descripcion),
      nodo('p', `${m.inicio} al ${m.fin}`),
      nodo('strong', hecha
        ? '✓ Misión completada'
        : `Recompensa: ${m.recompensa} ❄️`)
    );

    contenedor.append(tarjeta);
  });
}

function dibujarHabitantes() {
  const contenedor = $('lista-habitantes');
  contenedor.replaceChildren();

  habitantes.forEach(h => {
    const tarjeta = nodo(
      'article', undefined, 'habitante'
    );

    tarjeta.append(
      nodo('strong', h.apodo),
      nodo('p', h.personaje || 'Rabanito'),
      nodo('small', h.rol)
    );

    contenedor.append(tarjeta);
  });
}

function fechaMexico(fecha) {
  return new Date(fecha).toLocaleString(
    'es-MX',
    {
      timeZone: 'America/Mexico_City',
      day: 'numeric',
      month: 'long',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }
  );
}

async function cargarDestacados() {
  const rondas = await consulta(
    db.from('rondas_destacados')
      .select('*').order('id')
  );

  const destacados = await consulta(
    db.from('destacados_rondas')
      .select('*').eq('villa_id', villa.id)
  );

  const ahora = Date.now();

  const actual = rondas.find(
    r => new Date(r.revelacion).getTime() > ahora
  );

  const ultima = [...rondas].reverse().find(
    r => new Date(r.revelacion).getTime() <= ahora
  );

  const podio = $('podio');
  podio.replaceChildren();

  [2, 1, 3].forEach(puesto => {
    const clases = [
      '', 'primero', 'segundo', 'tercero'
    ];

    const medallas = ['', '🥇', '🥈', '🥉'];

    const elegido = destacados.find(
      d => d.ronda_id === ultima?.id &&
        d.puesto === puesto
    );

    const persona = habitantes.find(
      h => h.id === elegido?.habitante_id
    );

    const tarjeta = nodo(
      'div',
      undefined,
      `podio-item ${clases[puesto]}`
    );

    tarjeta.append(
      nodo('h2', medallas[puesto]),
      nodo('strong', persona?.apodo || '???')
    );

    podio.append(tarjeta);
  });

  const historial = $('historial-rondas');
  historial.replaceChildren();

  rondas.forEach(r => {
    const revelada =
      new Date(r.revelacion).getTime() <= ahora;

    const tarjeta = nodo(
      'div', undefined, 'ronda'
    );

    tarjeta.append(
      nodo('strong', r.nombre),
      nodo('p', fechaMexico(r.revelacion))
    );

    if (revelada) {
      const ganadores = destacados
        .filter(d => d.ronda_id === r.id)
        .sort((a, b) => a.puesto - b.puesto);

      ganadores.forEach(g => {
        const h = habitantes.find(
          x => x.id === g.habitante_id
        );

        tarjeta.append(nodo(
          'p',
          `${g.puesto}. ${h?.apodo || 'Rabanito'}`
        ));
      });

      if (!ganadores.length) {
        tarjeta.append(nodo('p', 'Sin selección'));
      }
    } else {
      tarjeta.append(
        nodo('p', '🔒 Próximamente')
      );
    }

    historial.append(tarjeta);
  });

  const seleccion = $('seleccion-destacados');
  seleccion.replaceChildren();

  if (
    puedeEditar() &&
    actual &&
    ahora >= new Date(actual.apertura).getTime()
  ) {
    const candidatos = [
      ['', 'Seleccionar habitante'],
      ...habitantes
        .filter(h =>
          h.id !== perfil.id &&
          h.rol !== 'admin'
        )
        .map(h => [h.id, h.apodo])
    ];

    const primero = selector(candidatos);
    const segundo = selector(candidatos);
    const tercero = selector(candidatos);

    [primero, segundo, tercero].forEach((s, i) => {
      const anterior = destacados.find(
        d => d.ronda_id === actual.id &&
          d.puesto === i + 1
      );

      if (anterior) {
        s.value = anterior.habitante_id;
      }
    });

    seleccion.append(
      nodo(
        'h3',
        `Elegir destacados: ${actual.nombre}`
      ),
      nodo('label', '🥇 Primer lugar'),
      primero,
      nodo('label', '🥈 Segundo lugar'),
      segundo,
      nodo('label', '🥉 Tercer lugar'),
      tercero,
      boton('Guardar selección', async () => {
        const ids = [
          primero.value,
          segundo.value,
          tercero.value
        ];

        if (
          ids.includes('') ||
          new Set(ids).size !== 3
        ) {
          throw new Error(
            'Selecciona tres habitantes diferentes.'
          );
        }

        await rpc('elegir_destacados_ronda', {
          p_ronda: actual.id,
          p_villa: villa.id,
          p_primero: ids[0],
          p_segundo: ids[1],
          p_tercero: ids[2]
        });

        await cargarDestacados();
        mensaje('¡Selección guardada!');
      })
    );
  }
}

async function dibujarAdmin() {
  const panel = $('panel-admin');
  panel.replaceChildren();

  const villas = await consulta(
    db.from('villas').select('*').order('id')
  );

  const elegir = selector(
    villas.map(v => [v.id, v.nombre])
  );

  elegir.value = villa.id;

  elegir.onchange = async () => {
    try {
      villa = villas.find(
        v => v.id === Number(elegir.value)
      );

      await actualizar();
    } catch (e) {
      mensaje(e.message);
    }
  };

  const cantidad = nodo('input');
  cantidad.type = 'number';
  cantidad.min = 1;
  cantidad.max = 10000;
  cantidad.placeholder = 'Cantidad de copitos';

  const nombre = nodo('input');
  nombre.value = villa.nombre;
  nombre.maxLength = 40;

  const descripcion = nodo('textarea');
  descripcion.value = villa.descripcion || '';
  descripcion.maxLength = 250;

  panel.append(
    nodo('h3', 'Seleccionar villa'),
    elegir,
    nodo('h3', 'Entregar copitos'),
    cantidad,
    boton('Entregar recompensa', async () => {
      const copitos = Number(cantidad.value);

      if (
        !Number.isInteger(copitos) ||
        copitos < 1 ||
        copitos > 10000
      ) {
        throw new Error('Cantidad no válida.');
      }

      if (!confirm(
        `¿Entregar ${copitos} copitos a ${villa.nombre}?`
      )) return;

      await rpc('entregar_copitos', {
        p_villa: villa.id,
        p_cantidad: copitos
      });

      await actualizar();
      mensaje('¡Copitos entregados!');
    }),
    nodo('h3', 'Editar villa'),
    nombre,
    descripcion,
    boton('Guardar nombre y descripción', async () => {
      await rpc('editar_villa', {
        p_villa: villa.id,
        p_nombre: nombre.value,
        p_descripcion: descripcion.value
      });

      await actualizar();
      mensaje('¡Villa actualizada!');
    }),
    nodo('h3', 'Aprobar misiones')
  );

  misiones.forEach(m => {
    if (completadas.some(
      c => c.mision_id === m.id
    )) return;

    panel.append(boton(
      `${m.titulo} +${m.recompensa} ❄️`,
      async () => {
        if (!confirm(
          `¿Aprobar esta misión para ${villa.nombre}?`
        )) return;

        await rpc('completar_mision', {
          p_villa: villa.id,
          p_mision: m.id
        });

        await actualizar();
        mensaje('¡Misión aprobada!');
      }
    ));
  });

  panel.append(nodo('h3', 'Representantes'));

  habitantes
    .filter(h => h.rol !== 'admin')
    .forEach(h => {
      panel.append(boton(
        `${h.apodo}: ${h.rol === 'representante'
          ? 'Retirar representante'
          : 'Hacer representante'}`,
        async () => {
          await rpc('asignar_representante', {
            p_habitante: h.id,
            p_activar: h.rol !== 'representante'
          });

          await actualizar();
          mensaje('¡Permisos actualizados!');
        }
      ));
    });
}

cargarSesion().catch(e => {
  pantalla('acceso');
  $('mensaje-acceso').textContent = e.message;
});
/* Ampliar nombre e historia de las villas */

(() => {
  function ampliarCampos(contenedor) {
    if (!contenedor) return;

    contenedor.querySelectorAll('input').forEach(campo => {
      if (campo.maxLength === 40) {
        campo.maxLength = 60;
      }
    });

    contenedor.querySelectorAll('textarea').forEach(campo => {
      if (campo.maxLength === 250) {
        campo.maxLength = 2000;
        campo.rows = 10;
        campo.style.width = '100%';
        campo.style.boxSizing = 'border-box';
        campo.style.resize = 'vertical';
      }
    });
  }

  const villaOriginal = dibujarVilla;

  dibujarVilla = function() {
    villaOriginal();

    ampliarCampos(
      document.getElementById('actividad')
    );

    const historia = document.getElementById(
      'descripcion-villa'
    );

    if (historia) {
      historia.style.whiteSpace = 'pre-wrap';
      historia.style.overflowWrap = 'anywhere';
      historia.style.maxHeight = 'none';
    }
  };

  const adminOriginal = dibujarAdmin;

  dibujarAdmin = async function() {
    await adminOriginal();

    ampliarCampos(
      document.getElementById('panel-admin')
    );
  };

  ampliarCampos(
    document.getElementById('actividad')
  );

  ampliarCampos(
    document.getElementById('panel-admin')
  );
})();
/* Compras exclusivas para representantes */

(() => {
  const tiendaOriginal = dibujarTienda;

  dibujarTienda = function() {
    tiendaOriginal();

    if (!perfil) return;

    const catalogo = document.getElementById('catalogo');

    if (!catalogo) return;

    if (perfil.rol !== 'representante') {
      catalogo.querySelectorAll('button').forEach(b => {
        b.disabled = true;
        b.textContent = '🔒 Solo representantes';
      });

      const aviso = nodo(
        'p',
        '⭐ Solo los Guardianes de la Estrella pueden comprar decoraciones para su villa.'
      );

      aviso.style.textAlign = 'center';
      aviso.style.padding = '12px';

      catalogo.prepend(aviso);
    }
  };
})();
