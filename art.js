(() => {
  'use strict';

  const paletas = {
    fresa: ['#efa8cb', '#ce77a5', '#ffe2ee'],
    magico: ['#bba6e8', '#9074c5', '#eee2ff'],
    polar: ['#a4d5ed', '#729ecf', '#e3f5ff']
  };

  function marco(contenido) {
    return `<svg xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120">
      <ellipse cx="60" cy="108" rx="48" ry="7"
        fill="#dcd6ef"/>
      <g stroke-linejoin="round"
        stroke-linecap="round">
        ${contenido}
      </g>
    </svg>`;
  }

  function regalo(x, y, c) {
    return `
      <rect x="${x}" y="${y}" width="30"
        height="27" rx="4" fill="${c[0]}"
        stroke="${c[1]}" stroke-width="2"/>
      <path d="M${x+15} ${y}
        v27 M${x} ${y+10} h30"
        stroke="#fff1bd" stroke-width="5"/>
      <path d="M${x+15} ${y}
        q-20 -22 -12 -7
        q6 8 12 7
        q20 -22 12 -7
        q-6 8 -12 7"
        fill="#fff1bd"/>`;
  }

  function arbol(c, decorado = false) {
    return `
      <rect x="54" y="87" width="12"
        height="20" rx="3" fill="#b18a82"/>
      <path d="M60 12 L30 54 H43
        L19 83 H35 L12 99 H108
        L85 83 H101 L77 54 H90 Z"
        fill="${c[0]}" stroke="${c[1]}"
        stroke-width="2"/>
      <path d="M60 12 L40 40
        Q60 32 80 40 Z
        M29 65 Q60 53 91 65
        L101 83 Q60 70 19 83 Z"
        fill="#fffaff"/>
      ${decorado ? `
        <path d="M60 3 L64 12 L74 13
          L67 20 L69 30 L60 25
          L51 30 L53 20 L46 13
          L56 12 Z" fill="#ffe29b"/>
        <g fill="#fff0b6">
          <circle cx="46" cy="51" r="4"/>
          <circle cx="75" cy="63" r="4"/>
          <circle cx="38" cy="86" r="4"/>
          <circle cx="83" cy="88" r="4"/>
        </g>
        <g fill="#e981b1">
          <circle cx="65" cy="44" r="4"/>
          <circle cx="52" cy="74" r="4"/>
          <circle cx="66" cy="93" r="4"/>
        </g>` : ''}`;
  }

  function edificio(c, tipo) {
    const simbolos = {
      casa: '♡',
      panaderia: '✿',
      cafeteria: '☕',
      taller: '★',
      correo: '✉',
      tienda: '🎁'
    };

    return `
      <rect x="20" y="48" width="80"
        height="57" rx="5" fill="${c[2]}"
        stroke="${c[1]}" stroke-width="2"/>
      <rect x="79" y="19" width="13"
        height="30" rx="2" fill="${c[1]}"/>
      <path d="M9 50 L60 10 L111 50 Z"
        fill="${c[0]}" stroke="${c[1]}"
        stroke-width="2"/>
      <path d="M9 50 L60 10 L111 50
        Q92 42 80 35
        Q62 21 48 34
        Q30 47 9 50 Z"
        fill="#ffffff"/>
      <rect x="49" y="73" width="22"
        height="32" rx="10" fill="${c[1]}"/>
      <circle cx="65" cy="90" r="2"
        fill="#fff1bd"/>
      <g fill="#fff0b9" stroke="${c[1]}"
        stroke-width="2">
        <rect x="27" y="63" width="17"
          height="20" rx="5"/>
        <rect x="76" y="63" width="17"
          height="20" rx="5"/>
      </g>
      <path d="M35 64 v18 M28 73 h15
        M84 64 v18 M77 73 h15"
        stroke="${c[1]}" stroke-width="2"/>
      <circle cx="60" cy="47" r="11"
        fill="#fffaff"/>
      <text x="60" y="52"
        text-anchor="middle"
        font-size="14"
        fill="${c[1]}">
        ${simbolos[tipo] || '♡'}
      </text>
      <path d="M16 103 Q35 94 49 105
        M71 105 Q91 94 104 103"
        stroke="#ffffff" stroke-width="8"/>`;
  }

  function dibujo(id, estilo) {
    const c = paletas[estilo] || paletas.fresa;

    switch (Number(id)) {

      case 1:
        return marco(`
          <circle cx="60" cy="79" r="29"
            fill="#fffaff" stroke="#d6d9ed"
            stroke-width="2"/>
          <circle cx="60" cy="39" r="22"
            fill="#ffffff" stroke="#d6d9ed"
            stroke-width="2"/>
          <rect x="35" y="52" width="50"
            height="10" rx="5" fill="${c[0]}"/>
          <rect x="70" y="59" width="10"
            height="22" rx="4" fill="${c[1]}"/>
          <circle cx="52" cy="37" r="3"
            fill="#63516f"/>
          <circle cx="68" cy="37" r="3"
            fill="#63516f"/>
          <path d="M60 42 L76 46 L60 48 Z"
            fill="#efae77"/>
          <circle cx="60" cy="77" r="3"
            fill="${c[1]}"/>
          <circle cx="60" cy="90" r="3"
            fill="${c[1]}"/>
          <rect x="42" y="9" width="36"
            height="18" rx="5" fill="${c[1]}"/>
          <rect x="34" y="24" width="52"
            height="7" rx="3" fill="${c[0]}"/>
        `);

      case 2:
        return marco(`
          <rect x="55" y="38" width="10"
            height="67" rx="4" fill="${c[1]}"/>
          <rect x="42" y="19" width="36"
            height="36" rx="6"
            fill="#fff0b9" stroke="${c[1]}"
            stroke-width="4"/>
          <path d="M60 8 L36 22 H84 Z"
            fill="${c[0]}"/>
          <path d="M60 22 V53"
            stroke="${c[1]}" stroke-width="3"/>
          <ellipse cx="60" cy="105"
            rx="20" ry="5" fill="#ffffff"/>
        `);

      case 3:
        return marco(
          regalo(17, 77, c) +
          regalo(49, 62, c) +
          regalo(78, 78, c)
        );

      case 4:
        return marco(`
          <rect x="20" y="46" width="80"
            height="25" rx="5" fill="${c[0]}"
            stroke="${c[1]}" stroke-width="2"/>
          <rect x="15" y="75" width="90"
            height="12" rx="4" fill="${c[1]}"/>
          <rect x="25" y="86" width="8"
            height="20" rx="2" fill="#a58a9b"/>
          <rect x="87" y="86" width="8"
            height="20" rx="2" fill="#a58a9b"/>
          <path d="M20 46 H100 M18 75 H102"
            stroke="#ffffff" stroke-width="7"/>
        `);

      case 5:
        return marco(arbol(c));

      case 6:
        return marco(edificio(c, 'casa'));

      case 7:
        return marco(edificio(c, 'panaderia'));

      case 8:
        return marco(edificio(c, 'cafeteria'));

      case 9:
        return marco(`
          <ellipse cx="60" cy="77"
            rx="49" ry="28" fill="#ffffff"/>
          <ellipse cx="60" cy="75"
            rx="42" ry="22" fill="#bde4f8"
            stroke="${c[1]}" stroke-width="2"/>
          <path d="M30 76 Q55 56 80 75
            T94 81" fill="none"
            stroke="#ffffff" stroke-width="3"/>
          <g fill="${c[0]}">
            <rect x="14" y="55" width="5"
              height="22" rx="2"/>
            <rect x="101" y="55" width="5"
              height="22" rx="2"/>
          </g>
          <path d="M17 55 Q60 23 103 55"
            fill="none" stroke="${c[1]}"
            stroke-width="2"/>
          <g fill="#fff0a8">
            <circle cx="30" cy="46" r="4"/>
            <circle cx="50" cy="39" r="4"/>
            <circle cx="70" cy="39" r="4"/>
            <circle cx="90" cy="46" r="4"/>
          </g>
        `);

      case 10:
        return marco(edificio(c, 'taller'));

      case 11:
        return marco(edificio(c, 'correo'));

      case 12:
        return marco(`
          <path d="M8 105 L42 18 H77
            L112 105 Z" fill="${c[2]}"
            stroke="#ffffff" stroke-width="5"/>
          <path d="M23 85 H97
            M30 66 H90 M38 46 H82"
            stroke="${c[0]}" stroke-width="3"/>
          <path d="M60 20 V105"
            stroke="${c[0]}" stroke-width="3"
            stroke-dasharray="12 8"/>
        `);

      case 13:
        return marco(`
          <ellipse cx="60" cy="91"
            rx="46" ry="17" fill="${c[1]}"/>
          <ellipse cx="60" cy="84"
            rx="43" ry="14" fill="#bce7f7"/>
          <rect x="53" y="39" width="14"
            height="44" rx="5" fill="${c[0]}"/>
          <ellipse cx="60" cy="39"
            rx="24" ry="8" fill="${c[2]}"/>
          <path d="M60 35 Q32 12 25 63
            M60 35 Q88 12 95 63"
            fill="none" stroke="#a4d5ed"
            stroke-width="4"/>
          <circle cx="60" cy="20" r="8"
            fill="#fff0b9"/>
        `);

      case 14:
        return marco(edificio(c, 'tienda'));

      case 15:
        return marco(arbol(c, true));

      case 16:
        return marco(`
          <ellipse cx="60" cy="95"
            rx="52" ry="13" fill="#bde4f8"/>
          <path d="M10 91 Q60 28 110 91"
            fill="none" stroke="${c[1]}"
            stroke-width="15"/>
          <path d="M10 82 Q60 19 110 82"
            fill="none" stroke="#ffffff"
            stroke-width="5"/>
          <path d="M10 58 Q60 0 110 58"
            fill="none" stroke="${c[0]}"
            stroke-width="5"/>
          <path d="M20 50 V76 M40 33 V59
            M60 25 V51 M80 33 V59
            M100 50 V76"
            stroke="${c[1]}" stroke-width="4"/>
        `);

      case 17:
        return marco(`
          <path d="M60 13 L72 40 L103 44
            L81 65 L87 98 L60 82
            L33 98 L39 65 L17 44
            L48 40 Z"
            fill="${c[0]}" stroke="${c[1]}"
            stroke-width="3"/>
          <path d="M60 25 L68 45 L90 49
            L74 64 L78 85 L60 74
            L42 85 L46 64 L30 49
            L52 45 Z" fill="#fff1bd"/>
          <circle cx="53" cy="56" r="3"
            fill="#765570"/>
          <circle cx="67" cy="56" r="3"
            fill="#765570"/>
          <path d="M54 65 Q60 71 66 65"
            stroke="#765570" stroke-width="2"
            fill="none"/>
        `);

      default:
        return marco(regalo(45, 65, c));
    }
  }

  function imagen(svg) {
    return 'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(svg);
  }

  window.rabanitosArte = {
    producto(id, estilo = 'fresa') {
      return imagen(dibujo(id, estilo));
    },

    mascota() {
      return imagen(marco(`
        <path d="M60 38 Q24 27 30 11
          Q54 8 60 34
          Q65 5 88 12 Q96 30 60 38"
          fill="#9bbca5"/>
        <path d="M60 35
          C4 31 12 89 46 100
          L60 113 L74 100
          C108 89 116 31 60 35Z"
          fill="#eda2c2" stroke="#cb79a5"
          stroke-width="2"/>
        <path d="M22 42 Q25 3 62 8
          Q91 9 101 34 L82 40
          Q66 21 47 43 Z"
          fill="#e45c80"/>
        <circle cx="101" cy="34" r="10"
          fill="#ffffff"/>
        <rect x="20" y="36" width="70"
          height="14" rx="7" fill="#ffffff"/>
        <ellipse cx="43" cy="65" rx="4"
          ry="6" fill="#63465e"/>
        <ellipse cx="77" cy="65" rx="4"
          ry="6" fill="#63465e"/>
        <ellipse cx="33" cy="76" rx="9"
          ry="5" fill="#ffc8dd"/>
        <ellipse cx="87" cy="76" rx="9"
          ry="5" fill="#ffc8dd"/>
        <path d="M52 77 Q60 86 68 77"
          fill="none" stroke="#63465e"
          stroke-width="3"/>
        <rect x="25" y="88" width="70"
          height="11" rx="5" fill="#b5a1e5"/>
        <rect x="76" y="95" width="13"
          height="17" rx="4" fill="#b5a1e5"/>
      `));
    }
  };

  function colocarMascota() {
    const mascota = document.querySelector('.mascota');

    if (mascota) {
      const img = document.createElement('img');
      img.src = window.rabanitosArte.mascota();
      img.alt = 'Rabanito con gorrito navideño';
      img.style.width = '100%';
      img.style.height = '100%';

      mascota.replaceChildren(img);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded', colocarMascota
    );
  } else {
    colocarMascota();
  }

})();
