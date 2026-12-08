import { TEXT_TYPES } from '../roles';
import type { AuditRule } from '../rule';
import { describeElement } from '../rule';
import type { HostElement } from '../tree';
import { flattenStyle } from '../tree';

// CSS named colours (https://www.w3.org/TR/css-color-4/#named-colors) as `name:rrggbb`.
const NAMED = new Map<string, string>(
  `
  aliceblue:f0f8ff, antiquewhite:faebd7, aqua:00ffff, aquamarine:7fffd4, azure:f0ffff, beige:f5f5dc,
  bisque:ffe4c4, black:000000, blanchedalmond:ffebcd, blue:0000ff, blueviolet:8a2be2, brown:a52a2a,
  burlywood:deb887, cadetblue:5f9ea0, chartreuse:7fff00, chocolate:d2691e, coral:ff7f50,
  cornflowerblue:6495ed, cornsilk:fff8dc, crimson:dc143c, cyan:00ffff, darkblue:00008b, darkcyan:008b8b,
  darkgoldenrod:b8860b, darkgray:a9a9a9, darkgreen:006400, darkgrey:a9a9a9, darkkhaki:bdb76b,
  darkmagenta:8b008b, darkolivegreen:556b2f, darkorange:ff8c00, darkorchid:9932cc, darkred:8b0000,
  darksalmon:e9967a, darkseagreen:8fbc8f, darkslateblue:483d8b, darkslategray:2f4f4f, darkslategrey:2f4f4f,
  darkturquoise:00ced1, darkviolet:9400d3, deeppink:ff1493, deepskyblue:00bfff, dimgray:696969,
  dimgrey:696969, dodgerblue:1e90ff, firebrick:b22222, floralwhite:fffaf0, forestgreen:228b22,
  fuchsia:ff00ff, gainsboro:dcdcdc, ghostwhite:f8f8ff, gold:ffd700, goldenrod:daa520, gray:808080,
  green:008000, greenyellow:adff2f, grey:808080, honeydew:f0fff0, hotpink:ff69b4, indianred:cd5c5c,
  indigo:4b0082, ivory:fffff0, khaki:f0e68c, lavender:e6e6fa, lavenderblush:fff0f5, lawngreen:7cfc00,
  lemonchiffon:fffacd, lightblue:add8e6, lightcoral:f08080, lightcyan:e0ffff, lightgoldenrodyellow:fafad2,
  lightgray:d3d3d3, lightgreen:90ee90, lightgrey:d3d3d3, lightpink:ffb6c1, lightsalmon:ffa07a,
  lightseagreen:20b2aa, lightskyblue:87cefa, lightslategray:778899, lightslategrey:778899,
  lightsteelblue:b0c4de, lightyellow:ffffe0, lime:00ff00, limegreen:32cd32, linen:faf0e6, magenta:ff00ff,
  maroon:800000, mediumaquamarine:66cdaa, mediumblue:0000cd, mediumorchid:ba55d3, mediumpurple:9370db,
  mediumseagreen:3cb371, mediumslateblue:7b68ee, mediumspringgreen:00fa9a, mediumturquoise:48d1cc,
  mediumvioletred:c71585, midnightblue:191970, mintcream:f5fffa, mistyrose:ffe4e1, moccasin:ffe4b5,
  navajowhite:ffdead, navy:000080, oldlace:fdf5e6, olive:808000, olivedrab:6b8e23, orange:ffa500,
  orangered:ff4500, orchid:da70d6, palegoldenrod:eee8aa, palegreen:98fb98, paleturquoise:afeeee,
  palevioletred:db7093, papayawhip:ffefd5, peachpuff:ffdab9, peru:cd853f, pink:ffc0cb, plum:dda0dd,
  powderblue:b0e0e6, purple:800080, rebeccapurple:663399, red:ff0000, rosybrown:bc8f8f, royalblue:4169e1,
  saddlebrown:8b4513, salmon:fa8072, sandybrown:f4a460, seagreen:2e8b57, seashell:fff5ee, sienna:a0522d,
  silver:c0c0c0, skyblue:87ceeb, slateblue:6a5acd, slategray:708090, slategrey:708090, snow:fffafa,
  springgreen:00ff7f, steelblue:4682b4, tan:d2b48c, teal:008080, thistle:d8bfd8, tomato:ff6347,
  turquoise:40e0d0, violet:ee82ee, wheat:f5deb3, white:ffffff, whitesmoke:f5f5f5, yellow:ffff00,
  yellowgreen:9acd32,
`
    .split(',')
    .map((pair) => pair.trim().split(':') as [string, string]), // split() on "name:hex" always gives two parts
);

type Rgb = readonly [number, number, number];

/** `#rgb`, `#rrggbb`, `rgb(r, g, b)` or a CSS name. Anything else (alpha, `transparent`, objects, hsl) is unknown. */
function parseColor(value: unknown): Rgb | undefined {
  if (typeof value !== 'string') return undefined;
  const color = value.trim().toLowerCase();
  let hex = NAMED.get(color) ?? (/^#[0-9a-f]{3}$/.test(color) ? color.slice(1).replace(/./g, '$&$&') : undefined);
  if (hex === undefined && /^#[0-9a-f]{6}$/.test(color)) hex = color.slice(1);
  if (hex !== undefined) return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  const parts = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/.exec(color);
  if (parts === null) return undefined;
  // No array destructuring: React Native's Babel turns it into a @babel/runtime helper import.
  const channels: Rgb = [Number(parts[1]), Number(parts[2]), Number(parts[3])];
  return channels.some((c) => c > 255) ? undefined : channels;
}

/** Relative luminance, https://www.w3.org/TR/WCAG22/#dfn-relative-luminance */
function luminance([r, g, b]: Rgb): number {
  const linear = (c: number): number => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** Contrast ratio, https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio */
function contrastRatio(a: Rgb, b: Rgb): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function isDisabled(element: HostElement): boolean {
  const state: unknown = element.props.accessibilityState;
  const fromState = typeof state === 'object' && state !== null ? Reflect.get(state, 'disabled') : undefined;
  return element.props['aria-disabled'] === true || fromState === true;
}

const PLAIN_TYPES: readonly string[] = ['View', 'RCTView', 'ScrollView', 'RCTScrollView'].concat(TEXT_TYPES);

/** True when something may be painted between the text and `holder` (the element with the background): an image, a gradient, an overlay. */
function drawnBetween(text: HostElement, holder: HostElement): boolean {
  if (holder === text) return false;
  const paints = (element: HostElement): boolean =>
    !PLAIN_TYPES.includes(element.type) || flattenStyle(element.props.style).position === 'absolute';
  let branch = text;
  for (let current = text.parent; current !== null; current = current.parent) {
    if (!PLAIN_TYPES.includes(current.type)) return true;
    for (const child of current.children) {
      if (typeof child !== 'string' && child !== branch && paints(child)) return true;
    }
    if (current === holder) return false;
    branch = current;
  }
  return false;
}

/** The `backgroundColor` behind the text, as written: the nearest own or ancestor one. Undefined when none, or when it can't be trusted. */
function backgroundBehind(text: HostElement): unknown {
  let background: unknown;
  let holder: HostElement | undefined;
  // Walk to the root: opacity or disabled above the nearest background still changes what is shown.
  for (let current: HostElement | null = text; current !== null; current = current.parent) {
    const style = flattenStyle(current.props.style);
    // Any of these means the colour on screen isn't the colours we read: stay quiet.
    if (isDisabled(current) || (style.opacity !== undefined && style.opacity !== 1)) return undefined;
    if (holder === undefined && style.backgroundColor !== undefined) {
      background = style.backgroundColor;
      holder = current;
    }
  }
  return holder === undefined || drawnBetween(text, holder) ? undefined : background;
}

/** A text style value, inherited through the enclosing `Text` elements the way React Native does. */
function inheritedStyle(text: HostElement, key: string): unknown {
  for (let current: HostElement | null = text; current !== null && TEXT_TYPES.includes(current.type); current = current.parent) {
    const value = flattenStyle(current.props.style)[key];
    if (value !== undefined) return value;
  }
  return undefined;
}

/**
 * 18pt is 24 and 14pt is 18.66 in React Native's unit (dp), and bold is 700+. No `fontSize`
 * on any enclosing Text means React Native's default of 14. Undefined when the size or weight is set but isn't a known value.
 */
function isLargeText(fontSize: unknown, fontWeight: unknown): boolean | undefined {
  if (fontSize === undefined) return false;
  if (typeof fontSize !== 'number') return undefined;
  const weight = fontWeight === undefined || fontWeight === 'normal' ? 400 : fontWeight === 'bold' ? 700 : Number(fontWeight);
  if (Number.isNaN(weight)) return undefined;
  return fontSize >= 24 || (fontSize >= 18.66 && weight >= 700);
}

const rule: AuditRule = {
  id: 'text-contrast',
  wcag: ['1.4.3'],
  description: 'Text colour against its background is at least 4.5:1 (3:1 for large text). Only colours set as literals in style are checked.',
  fix: 'Use a darker text colour or a lighter background (or the other way round) until the ratio reaches 4.5:1.',
  check(element) {
    if (!TEXT_TYPES.includes(element.type)) return null;
    // A Text that only wraps other Text draws nothing itself: its children are checked on their own.
    if (!element.children.some((child) => typeof child === 'string' && child.trim() !== '')) return null;
    const color = inheritedStyle(element, 'color');
    const foreground = parseColor(color);
    const backgroundValue = backgroundBehind(element);
    const background = parseColor(backgroundValue);
    if (foreground === undefined || background === undefined) return null;
    const large = isLargeText(inheritedStyle(element, 'fontSize'), inheritedStyle(element, 'fontWeight'));
    // A size that is set but unreadable could be large text: only report what fails both limits.
    const required = large === false ? 4.5 : 3;
    const ratio = contrastRatio(foreground, background);
    if (ratio >= required) return null;
    return `${describeElement(element)} has a contrast of ${(Math.floor(ratio * 100) / 100).toFixed(2)}:1 (${String(color)} on ${String(backgroundValue)}), below ${required}:1.`;
  },
};

export default rule;
