/* Card art — all drawn in SVG, no images needed */
var ART = (function () {
  var G = '#d4a441', G2 = '#f1d27f', R = '#b3121b';
  var defs =
    '<defs>' +
    '<linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dc8e"/><stop offset=".55" stop-color="#d4a441"/><stop offset="1" stop-color="#8a6420"/></linearGradient>' +
    '<linearGradient id="gSuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2424"/><stop offset="1" stop-color="#0a0808"/></linearGradient>' +
    '<linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5f8f"/><stop offset="1" stop-color="#132a44"/></linearGradient>' +
    '<radialGradient id="gSkin" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#e2b48a"/><stop offset="1" stop-color="#a87650"/></radialGradient>' +
    '<radialGradient id="gShadow" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#3a2626"/><stop offset="1" stop-color="#120b0b"/></radialGradient>' +
    '</defs>';

  // one shared, always-rendered defs block (ids must be unique in the page)
  (function () {
    var holder = document.createElement('div');
    holder.setAttribute('aria-hidden', 'true');
    holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    holder.innerHTML = '<svg width="0" height="0" xmlns="http://www.w3.org/2000/svg">' + defs.replace('</defs>',
      '<pattern id="lat" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="22" height="22" fill="#170c0c"/><path d="M0 0H22M0 0V22" stroke="#5c1a1a" stroke-width="1"/></pattern></defs>') + '</svg>';
    document.body.appendChild(holder);
  })();
  function svg(inner) { return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>'; }

  // fedora; dy moves it vertically
  function fedora(dy, band) {
    return '<g transform="translate(0,' + dy + ')">' +
      '<ellipse cx="100" cy="72" rx="74" ry="15" fill="#0d0909" stroke="' + G + '" stroke-width="1.5"/>' +
      '<path d="M55 70 C55 36 64 18 77 15 C89 12 93 24 100 22 C107 24 111 12 123 15 C136 18 145 36 145 70 Z" fill="#1a1313" stroke="' + G + '" stroke-width="1.5"/>' +
      '<path d="M56 56 L144 56 L145 69 L55 69 Z" fill="' + (band || R) + '"/>' +
      '<path d="M78 20 C84 30 92 34 100 30" stroke="#3a2c2c" stroke-width="2" fill="none"/>' +
      '</g>';
  }
  function suit(fill, tie) {
    return '<path d="M22 200 C26 165 58 146 100 146 C142 146 174 165 178 200 Z" fill="' + fill + '" stroke="' + G + '" stroke-width="1.5"/>' +
      '<path d="M84 148 L100 186 L116 148 Z" fill="#efe6d8"/>' +
      (tie ? '<path d="M96 152 L104 152 L107 180 L100 188 L93 180 Z" fill="' + tie + '"/>' : '') +
      '<path d="M84 148 L70 160 L92 190 Z M116 148 L130 160 L108 190 Z" fill="#000" opacity=".35"/>';
  }
  function head(fill, r) { return '<ellipse cx="100" cy="112" rx="' + (r || 31) + '" ry="' + ((r || 31) + 4) + '" fill="' + fill + '"/>'; }
  function eyesGlow() {
    return '<path d="M82 108 L94 106 L93 110 L83 111 Z M118 108 L106 106 L107 110 L117 111 Z" fill="#ff3b3b"/>' +
      '<ellipse cx="100" cy="102" rx="31" ry="10" fill="#000" opacity=".55"/>';
  }

  var A = {};

  A.mafia = svg(
    suit('url(#gSuit)', R) + head('url(#gShadow)') + eyesGlow() +
    '<path d="M88 130 Q100 126 112 130" stroke="#000" stroke-width="3" fill="none"/>' +
    fedora(14)
  );

  A.sheikh = svg(
    suit('url(#gSuit)', G) + head('url(#gShadow)') + eyesGlow() +
    '<path d="M84 124 Q100 132 116 124 Q108 128 100 127 Q92 128 84 124Z" fill="#000"/>' +
    '<rect x="108" y="126" width="44" height="7" rx="3" transform="rotate(-12 108 126)" fill="#6b4423"/>' +
    '<circle cx="152" cy="117" r="4" fill="#ff6a2a"/>' +
    '<path d="M154 110 C162 98 150 92 158 80 C164 70 156 62 160 54" stroke="#bbb" stroke-width="2.5" fill="none" opacity=".55"/>' +
    fedora(14, G) +
    '<path d="M72 26 L80 6 L91 20 L100 2 L109 20 L120 6 L128 26 Z" fill="url(#gGold)" stroke="#6b4b14"/>' +
    '<circle cx="100" cy="14" r="3" fill="' + R + '"/>'
  );

  A.silencer = svg(
    suit('url(#gSuit)', '#333') + head('url(#gShadow)') + eyesGlow() +
    '<g transform="rotate(-14 100 128)"><rect x="70" y="122" width="60" height="12" rx="2" fill="#d9d2c5"/></g>' +
    '<g transform="rotate(14 100 128)"><rect x="70" y="122" width="60" height="12" rx="2" fill="#efe9de"/></g>' +
    fedora(14)
  );

  A.mayor = svg(
    suit('url(#gBlue)', R) + head('url(#gSkin)') +
    '<circle cx="89" cy="110" r="3.5" fill="#1b1206"/><circle cx="111" cy="110" r="3.5" fill="#1b1206"/>' +
    '<path d="M82 126 C90 118 96 122 100 124 C104 122 110 118 118 126 C110 128 104 128 100 126 C96 128 90 128 82 126Z" fill="#2a1a10"/>' +
    '<path d="M34 176 L160 150 L166 166 L44 196 Z" fill="' + R + '" stroke="' + G + '" stroke-width="1.5"/>' +
    '<g transform="translate(118 170)"><circle r="14" fill="url(#gGold)" stroke="#6b4b14"/><path d="M0 -8 L2.4 -2.5 L8 -2.5 L3.5 1 L5 7 L0 3.5 L-5 7 L-3.5 1 L-8 -2.5 L-2.4 -2.5Z" fill="#7a1010"/></g>' +
    '<rect x="66" y="22" width="68" height="58" rx="4" fill="#111" stroke="' + G + '" stroke-width="1.5"/>' +
    '<rect x="66" y="64" width="68" height="10" fill="' + R + '"/>' +
    '<ellipse cx="100" cy="80" rx="54" ry="9" fill="#0d0909" stroke="' + G + '" stroke-width="1.5"/>'
  );

  A.medic = svg(
    '<circle cx="100" cy="96" r="74" fill="#f4efe6" stroke="url(#gGold)" stroke-width="7"/>' +
    '<path d="M86 46 H114 V82 H150 V110 H114 V146 H86 V110 H50 V82 H86 Z" fill="' + R + '"/>' +
    '<path d="M14 182 H62 L72 164 L84 198 L98 156 L110 190 L118 176 H186" stroke="' + G2 + '" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'
  );

  A.goodboy = svg(
    '<ellipse cx="100" cy="40" rx="40" ry="10" fill="none" stroke="url(#gGold)" stroke-width="7"/>' +
    '<ellipse cx="100" cy="40" rx="40" ry="10" fill="none" stroke="' + G2 + '" stroke-width="2" opacity=".6"/>' +
    '<path d="M36 200 C40 172 64 158 100 158 C136 158 160 172 164 200 Z" fill="url(#gBlue)" stroke="' + G + '" stroke-width="1.5"/>' +
    '<path d="M80 160 L100 176 L120 160" stroke="#efe6d8" stroke-width="6" fill="none"/>' +
    '<circle cx="100" cy="112" r="40" fill="url(#gSkin)"/>' +
    '<path d="M60 104 C60 74 84 66 100 66 C120 66 142 76 140 104 C130 88 116 84 100 86 C84 84 70 90 60 104Z" fill="#3b2414"/>' +
    '<circle cx="86" cy="114" r="4.5" fill="#1b1206"/><circle cx="114" cy="114" r="4.5" fill="#1b1206"/>' +
    '<circle cx="78" cy="128" r="6" fill="#e58a7a" opacity=".5"/><circle cx="122" cy="128" r="6" fill="#e58a7a" opacity=".5"/>' +
    '<path d="M88 132 Q100 142 112 132" stroke="#5a2a18" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
  );

  A.detective = svg(
    '<line x1="128" y1="128" x2="180" y2="182" stroke="#5b3a1c" stroke-width="18" stroke-linecap="round"/>' +
    '<line x1="128" y1="128" x2="146" y2="146" stroke="url(#gGold)" stroke-width="20"/>' +
    '<circle cx="90" cy="90" r="58" fill="#0e1c2c" stroke="url(#gGold)" stroke-width="12"/>' +
    '<circle cx="90" cy="90" r="50" fill="#16324f" opacity=".8"/>' +
    '<path d="M48 92 C64 66 116 66 132 92 C116 116 64 116 48 92Z" fill="#f4efe6"/>' +
    '<circle cx="90" cy="92" r="16" fill="#1d3b5c"/><circle cx="90" cy="92" r="8" fill="#000"/><circle cx="95" cy="87" r="4" fill="#fff"/>' +
    '<path d="M60 58 C72 46 92 44 106 48" stroke="#fff" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>'
  );

  A.sniper = svg(
    '<circle cx="100" cy="100" r="78" fill="#0e1c2c" stroke="url(#gGold)" stroke-width="9"/>' +
    '<circle cx="100" cy="100" r="70" fill="#16324f"/>' +
    '<circle cx="100" cy="100" r="46" fill="none" stroke="' + G2 + '" stroke-width="2.5" opacity=".8"/>' +
    '<circle cx="100" cy="100" r="22" fill="none" stroke="' + G2 + '" stroke-width="2" opacity=".6"/>' +
    '<path d="M100 26 V78 M100 122 V174 M26 100 H78 M122 100 H174" stroke="#f4efe6" stroke-width="3.5" stroke-linecap="round"/>' +
    '<path d="M92 60 H108 M92 140 H108 M60 92 V108 M140 92 V108" stroke="#f4efe6" stroke-width="2.5"/>' +
    '<circle cx="100" cy="100" r="6" fill="' + R + '"/><circle cx="100" cy="100" r="11" fill="' + R + '" opacity=".3"/>' +
    '<path d="M48 58 C62 42 84 34 104 36" stroke="#fff" stroke-width="5" fill="none" opacity=".25" stroke-linecap="round"/>'
  );

  A.citizen = svg(
    '<path d="M28 200 C32 168 62 150 100 150 C138 150 168 168 172 200 Z" fill="url(#gBlue)" stroke="' + G + '" stroke-width="1.5"/>' +
    '<path d="M86 152 L100 172 L114 152" fill="#efe6d8"/>' +
    head('url(#gSkin)', 33) +
    '<path d="M66 104 C66 78 84 70 100 70 C118 70 136 78 134 104 C126 92 114 88 100 90 C86 88 74 94 66 104Z" fill="#2a1a10"/>' +
    '<circle cx="88" cy="114" r="3.5" fill="#1b1206"/><circle cx="112" cy="114" r="3.5" fill="#1b1206"/>' +
    '<path d="M90 132 Q100 138 110 132" stroke="#5a2a18" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M150 64 L174 44 L198 64 V92 H150 Z" fill="none" stroke="' + G + '" stroke-width="2" opacity=".5"/>' +
    '<path d="M2 64 L26 44 L50 64 V92 H2 Z" fill="none" stroke="' + G + '" stroke-width="2" opacity=".5"/>'
  );

  // ornate card frame (5:7)
  A.frame = function (accent) {
    var c = accent || G;
    function corner(t) {
      return '<g transform="' + t + '"><path d="M14 46 V22 Q14 14 22 14 H46" fill="none" stroke="' + c + '" stroke-width="2"/>' +
        '<path d="M22 30 L30 22 L38 30 L30 38Z" fill="' + c + '"/></g>';
    }
    return '<svg class="frame" viewBox="0 0 250 350" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="6" y="6" width="238" height="338" rx="16" fill="none" stroke="' + c + '" stroke-width="2.5"/>' +
      '<rect x="12" y="12" width="226" height="326" rx="12" fill="none" stroke="' + c + '" stroke-width=".8" opacity=".7"/>' +
      corner('') + corner('translate(250 0) scale(-1 1)') + corner('translate(0 350) scale(1 -1)') + corner('translate(250 350) scale(-1 -1)') +
      '</svg>';
  };

  // card back
  A.back =
    '<svg viewBox="0 0 250 350" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;width:100%;height:100%">' +
    '<rect width="250" height="350" fill="url(#lat)"/>' +
    '<rect x="18" y="18" width="214" height="314" rx="12" fill="#120909" stroke="' + G + '" stroke-width="1.5"/>' +
    '<circle cx="125" cy="150" r="70" fill="#1c0b0b" stroke="url(#gGold)" stroke-width="4"/>' +
    '<circle cx="125" cy="150" r="62" fill="none" stroke="' + G + '" stroke-width="1" stroke-dasharray="2 5"/>' +
    '<g transform="translate(25 92) scale(1)">' +
    '<ellipse cx="100" cy="72" rx="62" ry="13" fill="#0a0606" stroke="' + G + '" stroke-width="1.5"/>' +
    '<path d="M62 70 C62 40 70 24 81 21 C91 18 94 28 100 27 C106 28 109 18 119 21 C130 24 138 40 138 70 Z" fill="#0d0808" stroke="' + G + '" stroke-width="1.5"/>' +
    '<path d="M63 56 L137 56 L138 69 L62 69 Z" fill="' + R + '"/></g>' +
    '<text x="125" y="272" text-anchor="middle" font-family="Kufi,Cairo,sans-serif" font-weight="700" font-size="46" fill="url(#gGold)">مافيا</text>' +
    '<circle cx="62" cy="62" r="4" fill="' + R + '"/><circle cx="188" cy="62" r="4" fill="' + R + '"/><circle cx="62" cy="288" r="4" fill="' + R + '"/><circle cx="188" cy="288" r="4" fill="' + R + '"/>' +
    '</svg>';

  return A;
})();
