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
  ground: "#f4f1ea",
  /** The same sky low on the screen, where it is a little lighter. */
  horizon: "#efe9dd",
  /** A panel or a card: a cloud, one step lighter than the sky. */
  panel: "#ffffff",
  /** What floats over a panel: a menu, a sheet, a toast, a tooltip. */
  raised: "#ffffff",
  /** The darkest tone: shadows, and the veil behind a dialog. */
  night: "#2a2418",

  /** Words. A white with a little of the sky in it. */
  ink: "#14161a",
  /** Quiet words: captions, labels, units. */
  muted: "#5c5a55",

  /** The one accent: Yes, the main button, a link's mark, the focus ring. */
  accent: "#ff5b1f",
  /** Words on the accent. */
  accentInk: "#14161a",

  /** No as a word or a marker: a neutral light, never red. */
  no: "#2f5f99",
  /** No's part of a bar: a neutral mid tone. */
  noMark: "#4f7fbf",

  /** A form error, a destructive action. Never a figure. */
  danger: "#b3261e",
  /** A warning that is not an error. */
  warn: "#8a5a00",

  /** A light band, if a page ever lays one: cloud white, and the sky as its ink. */
  cloud: "#14161a",
  cloudPanel: "#1f2228",
  cloudInk: "#f4f1ea",
  cloudMuted: "#b9b5ab",

  /** The lit ground behind a drawn piece of the game: daylight on a cloud. */
  lit: "#e8e1d2",
  litHigh: "#f1ebdf",
  litInk: "#14161a",
  litMuted: "#55514a",
  litTone: "#c2410c",

  /**
   * Chart series beyond Yes and No: sky blue, dusk rose, sunset orange and
   * aqua, the colours an evening sky goes through. Always in this order, a
   * new series taking the next one, never cycled and never re-ordered: the
   * order is what keeps neighbours apart for colour-blind readers. Proved with
   * the dataviz validator on the page and on a panel, neighbours and every
   * pair (the figures are in the redesign's palette notes).
   */
  series: ["#0f7c80", "#e8590c", "#6a4fc9", "#2f5f99"],
} as const;
