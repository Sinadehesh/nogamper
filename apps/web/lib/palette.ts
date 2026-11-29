/**
 * Evening sky: every colour the site is drawn in, written once.
 *
 * A dark page in deep blue, with panels in soft cloud tones and one pale lime
 * accent. The stylesheet takes these through the :root block in
 * app/layout.tsx (as --p-*, the kit's palette tokens, and the site's own
 * beside them); the share images and the phone icon, which are drawn by a
 * renderer that has never heard of a CSS variable, import them from here.
 * app/icon.svg is a file of its own and repeats three of them.
 *
 * Nothing else in the site writes a colour as a number: a stylesheet names a
 * token. What each token is for, and the contrast each pair was proved at, is
 * in the comment at the head of app/globals.css.
 */
export const sky = {
  /** The page: the evening sky overhead. */
  ground: "#173762",
  /** The same sky low on the screen, where it is a little lighter. */
  horizon: "#1f4677",
  /** A panel or a card: a cloud, one step lighter than the sky. */
  panel: "#24497a",
  /** What floats over a panel: a menu, a sheet, a toast, a tooltip. */
  raised: "#2d5588",
  /** The darkest tone: shadows, and the veil behind a dialog. */
  night: "#01040f",

  /** Words. A white with a little of the sky in it. */
  ink: "#f3f7fb",
  /** Quiet words: captions, labels, units. */
  muted: "#bccbe0",

  /** The one accent: Yes, the main button, a link's mark, the focus ring. */
  accent: "#dafa9c",
  /** Words on the accent. */
  accentInk: "#102846",

  /** No as a word or a marker: a neutral light, never red. */
  no: "#9fd0ff",
  /** No's part of a bar: a neutral mid tone. */
  noMark: "#5aa9f5",

  /** A form error, a destructive action. Never a figure. */
  danger: "#fe8b83",
  /** A warning that is not an error. */
  warn: "#f2b966",

  /** A light band, if a page ever lays one: cloud white, and the sky as its ink. */
  cloud: "#f1f5f9",
  cloudPanel: "#e1e8f0",
  cloudInk: "#0b1b35",
  cloudMuted: "#4c5b72",

  /** The lit ground behind a drawn piece of the game: daylight on a cloud. */
  lit: "#c2d0e2",
  litHigh: "#d9e3ee",
  litInk: "#1c2a40",
  litMuted: "#46546a",
  litTone: "#3f6a92",

  /**
   * Chart series beyond Yes and No: sky blue, dusk rose, sunset orange and
   * aqua, the colours an evening sky goes through. Always in this order, a
   * new series taking the next one, never cycled and never re-ordered: the
   * order is what keeps neighbours apart for colour-blind readers. Proved with
   * the dataviz validator on the page and on a panel, neighbours and every
   * pair (the figures are in the redesign's palette notes).
   */
  series: ["#4687db", "#c95c86", "#dd872b", "#1cb4b6"],
} as const;
