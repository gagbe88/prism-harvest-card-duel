// Every picture in PRISM HARVEST is drawn here in code: the four suit glyphs, one illustrated
// motif for each of the eight effect families, the six rival portraits, the counter wheel and
// the season and weather wheel. Nothing is loaded from a file or a network.

import { SUITS, SUIT_ORDER } from './cards80Data.js';
import { COUNTER_WHEEL, SEASON_WHEEL } from './comboAndCounterWheel.js';

const svg = (viewBox, body, extra = '') =>
  `<svg viewBox="${viewBox}" ${extra} xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

/** The suit glyph: amber circle, blue drop, pink flower, green diamond. Shape carries the suit too. */
export function suitGlyph(suitKey, options = {}) {
  const suit = SUITS[suitKey];
  const stroke = options.stroke ?? suit.deep;
  const fill = options.fill ?? suit.color;
  const inner = options.inner ?? '#FFF9EC';
  switch (suit.shape) {
    case 'circle': {
      let rays = '';
      for (let i = 0; i < 8; i += 1) {
        const angle = (i * Math.PI) / 4;
        const x1 = 50 + Math.cos(angle) * 30;
        const y1 = 50 + Math.sin(angle) * 30;
        const x2 = 50 + Math.cos(angle) * 41;
        const y2 = 50 + Math.sin(angle) * 41;
        rays += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="6" stroke-linecap="round"/>`;
      }
      return svg('0 0 100 100', `${rays}<circle cx="50" cy="50" r="25" fill="${fill}" stroke="${stroke}" stroke-width="5"/><circle cx="42" cy="42" r="7" fill="${inner}" opacity="0.75"/>`);
    }
    case 'drop':
      return svg(
        '0 0 100 100',
        `<path d="M50 8 C50 8 82 46 82 64 a32 32 0 0 1 -64 0 C18 46 50 8 50 8 Z" fill="${fill}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="38" cy="62" rx="8" ry="11" fill="${inner}" opacity="0.7" transform="rotate(-18 38 62)"/>`,
      );
    case 'flower': {
      let petals = '';
      for (let i = 0; i < 6; i += 1) {
        const angle = (i * Math.PI) / 3;
        const x = 50 + Math.cos(angle) * 23;
        const y = 50 + Math.sin(angle) * 23;
        petals += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="16" ry="13" fill="${fill}" stroke="${stroke}" stroke-width="3.5" transform="rotate(${(angle * 180) / Math.PI} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      }
      return svg('0 0 100 100', `${petals}<circle cx="50" cy="50" r="14" fill="${inner}" stroke="${stroke}" stroke-width="4"/>`);
    }
    default:
      return svg(
        '0 0 100 100',
        `<path d="M50 8 L88 50 L50 92 L12 50 Z" fill="${fill}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/><path d="M50 22 L50 78 M32 50 L68 50" stroke="${inner}" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`,
      );
  }
}

/** One illustrated motif per effect family, drawn in the card's own colour. */
export function effectMotif(effectKey, suitKey) {
  const suit = SUITS[suitKey];
  const ink = suit.deep;
  const tint = suit.color;
  const pale = suit.pale;
  switch (effectKey) {
    case 'draw':
      return svg(
        '0 0 120 78',
        `<rect x="26" y="16" width="34" height="48" rx="6" fill="${pale}" stroke="${ink}" stroke-width="3" transform="rotate(-16 43 40)"/>
         <rect x="46" y="12" width="34" height="48" rx="6" fill="#FFFDF4" stroke="${ink}" stroke-width="3" transform="rotate(-4 63 36)"/>
         <rect x="62" y="14" width="34" height="48" rx="6" fill="${tint}" stroke="${ink}" stroke-width="3" transform="rotate(12 79 38)"/>
         <path d="M70 30 h18 M70 40 h18 M70 50 h12" stroke="#FFF9EC" stroke-width="3.4" stroke-linecap="round" transform="rotate(12 79 38)"/>`,
      );
    case 'shield':
      return svg(
        '0 0 120 78',
        `<path d="M60 8 L96 20 V44 C96 60 79 70 60 74 C41 70 24 60 24 44 V20 Z" fill="${tint}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
         <path d="M60 20 L84 28 V44 C84 54 72 61 60 64 C48 61 36 54 36 44 V28 Z" fill="${pale}" opacity="0.85"/>
         <path d="M46 40 L56 50 L76 28" stroke="${ink}" stroke-width="5" stroke-linecap="round" fill="none"/>`,
      );
    case 'mend':
      return svg(
        '0 0 120 78',
        `<path d="M30 34 h34 v26 a6 6 0 0 1 -6 6 h-22 a6 6 0 0 1 -6 -6 Z" fill="${tint}" stroke="${ink}" stroke-width="3.5"/>
         <path d="M64 40 h12 a7 7 0 0 1 0 14 h-12" fill="none" stroke="${ink}" stroke-width="4"/>
         <path d="M26 34 h44" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>
         <path d="M40 28 c0 -8 10 -8 10 0" fill="none" stroke="${ink}" stroke-width="3.5"/>
         <circle cx="90" cy="28" r="5" fill="${tint}"/><circle cx="99" cy="42" r="4" fill="${tint}"/><circle cx="86" cy="48" r="3.4" fill="${tint}"/>
         <path d="M90 33 v8 M95 45 v6" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`,
      );
    case 'scorch':
      return svg(
        '0 0 120 78',
        `<circle cx="26" cy="36" r="13" fill="${tint}" stroke="${ink}" stroke-width="3.4"/>
         <path d="M26 17 v-6 M26 61 v6 M7 36 h-6 M51 36 h6 M13 23 l-5 -5 M39 49 l5 5 M39 23 l5 -5 M13 49 l-5 5" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
         <path d="M41 27 L94 16 L94 56 L41 45 Z" fill="${pale}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
         <path d="M60 32 L86 27 M60 40 L86 45" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>
         <path d="M96 26 c9 -5 15 0 16 8 c-9 4 -15 1 -16 -8 Z" fill="${tint}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
         <path d="M104 46 c3 4 2 8 -1 10" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>`,
      );
    case 'frost':
      return svg(
        '0 0 120 78',
        `<g stroke="${ink}" stroke-width="3.4" stroke-linecap="round" fill="none">
           <path d="M60 10 V68"/><path d="M35 24 L85 54"/><path d="M85 24 L35 54"/>
           <path d="M60 22 l-8 -8 M60 22 l8 -8 M60 56 l-8 8 M60 56 l8 8"/>
           <path d="M44 31 l-10 -2 M44 31 l-2 10 M76 47 l10 2 M76 47 l2 -10"/>
           <path d="M76 31 l10 -2 M76 31 l2 10 M44 47 l-10 2 M44 47 l-2 -10"/>
         </g>
         <circle cx="60" cy="39" r="6" fill="${tint}"/>`,
      );
    case 'sap':
      return svg(
        '0 0 120 78',
        `<path d="M34 8 h30 v18 H34 Z" fill="${tint}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
         <path d="M49 26 c0 0 13 15 13 22 a13 13 0 0 1 -26 0 c0 -7 13 -22 13 -22 Z" fill="${pale}" stroke="${ink}" stroke-width="3.2"/>
         <path d="M49 40 c-4 6 -4 10 0 13" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
         <path d="M78 58 h26 M96 48 l10 10 -10 10" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
         <circle cx="86" cy="26" r="6" fill="${tint}"/><circle cx="98" cy="36" r="4" fill="${tint}"/>`,
      );
    case 'grow':
      return svg(
        '0 0 120 78',
        `<path d="M60 72 V26" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>
         <path d="M60 52 c-16 0 -22 -8 -22 -18 c14 0 22 6 22 18 Z" fill="${tint}" stroke="${ink}" stroke-width="3"/>
         <path d="M60 38 c16 0 22 -8 22 -18 c-14 0 -22 6 -22 18 Z" fill="${pale}" stroke="${ink}" stroke-width="3"/>
         <path d="M92 62 V34 M84 42 l8 -10 8 10" stroke="${ink}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M24 58 V40 M18 46 l6 -8 6 8" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`,
      );
    default:
      return svg(
        '0 0 120 78',
        `<circle cx="60" cy="39" r="8" fill="${tint}" stroke="${ink}" stroke-width="3"/>
         <circle cx="60" cy="39" r="18" fill="none" stroke="${tint}" stroke-width="3.4" opacity="0.9"/>
         <circle cx="60" cy="39" r="28" fill="none" stroke="${ink}" stroke-width="2.6" stroke-dasharray="5 6" opacity="0.75"/>
         <path d="M14 39 h10 M96 39 h10" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
         <circle cx="24" cy="24" r="4" fill="${tint}"/><circle cx="98" cy="56" r="4" fill="${tint}"/>`,
      );
  }
}

/** Layered suit shapes behind a card's motif: sun rays, rain drops and ripples, petals, root branches. */
export function suitBackdrop(suitKey) {
  const suit = SUITS[suitKey];
  const ink = suit.deep;
  const tint = suit.color;
  switch (suit.shape) {
    case 'circle': {
      let rays = '';
      for (let i = 0; i < 12; i += 1) {
        const angle = (i * Math.PI) / 6;
        rays += `<line x1="${(60 + Math.cos(angle) * 26).toFixed(1)}" y1="${(39 + Math.sin(angle) * 20).toFixed(1)}" x2="${(60 + Math.cos(angle) * 58).toFixed(1)}" y2="${(39 + Math.sin(angle) * 46).toFixed(1)}" stroke="${ink}" stroke-width="7" stroke-linecap="round" opacity="0.16"/>`;
      }
      return svg(
        '0 0 120 78',
        `${rays}<circle cx="60" cy="39" r="24" fill="${tint}" opacity="0.22"/><circle cx="60" cy="39" r="15" fill="${tint}" opacity="0.25"/>
         <circle cx="22" cy="18" r="5" fill="${tint}" opacity="0.5"/><circle cx="100" cy="58" r="6" fill="${tint}" opacity="0.45"/>`,
      );
    }
    case 'drop':
      return svg(
        '0 0 120 78',
        `<path d="M14 12 h92" stroke="${ink}" stroke-width="3" stroke-linecap="round" opacity="0.2"/>
         <path d="M22 18 c0 0 6 9 6 13 a6 6 0 0 1 -12 0 c0 -4 6 -13 6 -13 Z" fill="${tint}" opacity="0.4"/>
         <path d="M54 10 c0 0 7 10 7 15 a7 7 0 0 1 -14 0 c0 -5 7 -15 7 -15 Z" fill="${ink}" opacity="0.22"/>
         <path d="M92 16 c0 0 8 12 8 18 a8 8 0 0 1 -16 0 c0 -6 8 -18 8 -18 Z" fill="${tint}" opacity="0.35"/>
         <ellipse cx="34" cy="62" rx="26" ry="6" fill="none" stroke="${ink}" stroke-width="2.6" opacity="0.3"/>
         <ellipse cx="34" cy="62" rx="14" ry="3.2" fill="none" stroke="${ink}" stroke-width="2.4" opacity="0.28"/>
         <ellipse cx="92" cy="64" rx="22" ry="5" fill="none" stroke="${ink}" stroke-width="2.6" opacity="0.26"/>`,
      );
    case 'flower': {
      let petals = '';
      for (let i = 0; i < 6; i += 1) {
        const angle = (i * Math.PI) / 3;
        const x = 60 + Math.cos(angle) * 30;
        const y = 39 + Math.sin(angle) * 24;
        petals += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="19" ry="13" fill="${tint}" opacity="0.2" transform="rotate(${((angle * 180) / Math.PI).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      }
      return svg('0 0 120 78', `${petals}<circle cx="60" cy="39" r="13" fill="${ink}" opacity="0.16"/>
         <circle cx="18" cy="60" r="5" fill="${tint}" opacity="0.45"/><circle cx="104" cy="20" r="6" fill="${tint}" opacity="0.4"/>`);
    }
    default:
      return svg(
        '0 0 120 78',
        `<path d="M60 78 V30 M60 54 c-14 0 -22 -6 -26 -16 M60 44 c14 0 22 -6 26 -16 M60 62 c-10 0 -16 -4 -20 -11" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round" opacity="0.22"/>
         <path d="M60 12 L74 26 L60 40 L46 26 Z" fill="${tint}" opacity="0.3"/>
         <path d="M22 66 L32 56 L42 66 L32 76 Z" fill="${ink}" opacity="0.18"/>
         <path d="M78 66 L88 56 L98 66 L88 76 Z" fill="${tint}" opacity="0.28"/>`,
      );
  }
}

/** A rival grower, drawn from their own colours: hat, hair, face, collar, and a small habit mark. */
export function rivalPortrait(rival, options = {}) {
  const p = rival.portrait;
  const scale = options.scale ?? 1;
  const mark = options.mark ?? true;
  return svg(
    '0 0 100 120',
    `<rect x="0" y="0" width="100" height="120" rx="12" fill="${p.accent}"/>
     <circle cx="50" cy="52" r="30" fill="${p.skin}"/>
     <path d="M20 52 c0 -22 14 -34 30 -34 c16 0 30 12 30 34 c-6 -10 -18 -14 -30 -14 c-12 0 -24 4 -30 14 Z" fill="${p.hair}"/>
     <ellipse cx="50" cy="46" rx="38" ry="9" fill="${p.hat}" stroke="#00000022" stroke-width="2"/>
     <path d="M28 44 c4 -20 14 -28 22 -28 c8 0 18 8 22 28 Z" fill="${p.hat}" stroke="#00000022" stroke-width="2"/>
     <circle cx="40" cy="56" r="3.6" fill="#2A2118"/><circle cx="60" cy="56" r="3.6" fill="#2A2118"/>
     <path d="M42 68 q8 7 16 0" stroke="#2A2118" stroke-width="3" fill="none" stroke-linecap="round"/>
     <path d="M22 98 c0 -14 12 -22 28 -22 c16 0 28 8 28 22 Z" fill="${p.shirt}"/>
     <path d="M42 80 l8 12 8 -12" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/>
     ${mark ? `<circle cx="84" cy="14" r="10" fill="${p.shirt}" stroke="#FFFFFF" stroke-width="2.5"/><circle cx="84" cy="14" r="4" fill="#FFF6DF"/>` : ''}`,
    `style="transform:scale(${scale})"`,
  );
}

/** The counter wheel: four suits on a ring, each arrow running to the suit it beats. */
export function counterWheelSvg(activeSuit = null) {
  const positions = {
    sun: { x: 76, y: 26 },
    rain: { x: 126, y: 76 },
    bloom: { x: 76, y: 126 },
    root: { x: 26, y: 76 },
  };
  const controls = {
    sun: { x: 55, y: 55 },
    rain: { x: 97, y: 55 },
    bloom: { x: 97, y: 97 },
    root: { x: 55, y: 97 },
  };
  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  let arcs = '';
  for (const from of ['sun', 'root', 'bloom', 'rain']) {
    const to = COUNTER_WHEEL[from];
    const control = controls[from];
    const start = lerp(positions[from], control, 0.46);
    const end = lerp(positions[to], control, 0.46);
    arcs += `<path d="M${start.x.toFixed(1)} ${start.y.toFixed(1)} Q${control.x} ${control.y} ${end.x.toFixed(1)} ${end.y.toFixed(1)}" fill="none" stroke="${SUITS[from].color}" stroke-width="4.5" stroke-linecap="round" marker-end="url(#arrow-${from})"/>`;
  }
  let nodes = '';
  for (const suitKey of SUIT_ORDER) {
    const suit = SUITS[suitKey];
    const at = positions[suitKey];
    const active = activeSuit === suitKey;
    nodes += `<g class="wheel-node${active ? ' is-active' : ''}">
      <circle cx="${at.x}" cy="${at.y}" r="${active ? 22 : 19}" fill="#FFF9EC" stroke="${suit.color}" stroke-width="${active ? 6 : 4}"/>
      <g transform="translate(${at.x - 12} ${at.y - 12}) scale(0.24)">${suitGlyph(suitKey)}</g>
    </g>`;
  }
  const defs = SUIT_ORDER.map(
    (suitKey) => `<marker id="arrow-${suitKey}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${SUITS[suitKey].color}"/></marker>`,
  ).join('');
  return svg(
    '0 0 152 152',
    `<defs>${defs}</defs><circle cx="76" cy="76" r="70" fill="#FFF6E2" stroke="#E8CFA6" stroke-width="3"/>
     ${arcs}
     <circle cx="76" cy="76" r="27" fill="#FFFBEF" stroke="#E8CFA6" stroke-width="2"/>
     <text x="76" y="74" font-size="19" font-weight="900" fill="#B0500F" text-anchor="middle">+2</text>
     <text x="76" y="86" font-size="8" font-weight="800" fill="#8A6A36" text-anchor="middle" letter-spacing="0.5">POWER</text>
     ${nodes}`,
  );
}

/** The season and weather wheel: five named seasons, a pointer on this round, and the forecast. */
export function seasonWheelSvg(wheel) {
  const centre = 78;
  const radius = 62;
  const shortNames = ['Bloom', 'Sun', 'Rain', 'Root', 'Moon'];
  let wedges = '';
  let labels = '';
  SEASON_WHEEL.forEach((segment, index) => {
    const start = (index / SEASON_WHEEL.length) * Math.PI * 2 - Math.PI / 2;
    const end = ((index + 1) / SEASON_WHEEL.length) * Math.PI * 2 - Math.PI / 2;
    const x1 = centre + Math.cos(start) * radius;
    const y1 = centre + Math.sin(start) * radius;
    const x2 = centre + Math.cos(end) * radius;
    const y2 = centre + Math.sin(end) * radius;
    const active = wheel !== null && wheel.index === index;
    wedges += `<path d="M${centre} ${centre} L${x1.toFixed(1)} ${y1.toFixed(1)} A${radius} ${radius} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${segment.colour}" opacity="${active ? 0.95 : 0.3}" stroke="#FFF6E2" stroke-width="2"/>`;
    const mid = (start + end) / 2;
    const lx = centre + Math.cos(mid) * (radius - 17);
    const ly = centre + Math.sin(mid) * (radius - 17);
    labels += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" font-size="9" font-weight="900" fill="${active ? '#FFFDF4' : '#5A3A12'}" text-anchor="middle">${shortNames[index]}</text>`;
  });
  const pointer = wheel === null ? '' : `<g transform="rotate(${((wheel.index + 0.5) / SEASON_WHEEL.length) * 360} ${centre} ${centre})"><path d="M${centre} ${centre - radius - 2} l-8 -14 h16 Z" fill="#7B3F12" stroke="#FFF6E2" stroke-width="2"/></g>`;
  const words = wheel === null ? ['SEASON'] : wheel.segment.name.toUpperCase().split(' ');
  const boostLabel = wheel === null ? '' : wheel.segment.boost === 'all' ? 'all suits +1' : `${wheel.segment.boost} +1`;
  return svg(
    '0 0 156 156',
    `<circle cx="${centre}" cy="${centre}" r="${radius + 4}" fill="#FFF6E2" stroke="#E8CFA6" stroke-width="3"/>
     ${wedges}${labels}${pointer}
     <circle cx="${centre}" cy="${centre}" r="30" fill="#FFFDF4" stroke="#E8CFA6" stroke-width="2"/>
     <text x="${centre}" y="${centre - 8}" font-size="9" font-weight="900" fill="#6B4A1E" text-anchor="middle">${words[0] ?? ''}</text>
     ${words[1] ? `<text x="${centre}" y="${centre + 1}" font-size="9" font-weight="900" fill="#6B4A1E" text-anchor="middle">${words[1]}</text>` : ''}
     <text x="${centre}" y="${centre + 13}" font-size="8" font-weight="800" fill="#B0500F" text-anchor="middle">${boostLabel}</text>`,
  );
}

/** A charm drawn as a small enamel pin, coloured by the charm's own tag. */
export function charmGlyph(charm) {
  const colour = charm.colour;
  return svg(
    '0 0 64 64',
    `<circle cx="32" cy="32" r="27" fill="#FFF9EC" stroke="${colour}" stroke-width="4"/>
     <path d="M32 12 l6 12 13 2 -9 10 2 13 -12 -6 -12 6 2 -13 -9 -10 13 -2 Z" fill="${colour}" opacity="0.92"/>
     <circle cx="32" cy="32" r="6" fill="#FFF9EC"/>`,
  );
}

/** A tiny leaf sprig used beside headings and in the log. */
export function leafSprig(colour = '#2E9B57') {
  return svg(
    '0 0 40 40',
    `<path d="M20 34 V16" stroke="${colour}" stroke-width="3" stroke-linecap="round"/>
     <path d="M20 24 c-9 0 -13 -5 -13 -11 c8 0 13 4 13 11 Z" fill="${colour}"/>
     <path d="M20 18 c9 0 13 -5 13 -11 c-8 0 -13 4 -13 11 Z" fill="${colour}" opacity="0.75"/>`,
  );
}
