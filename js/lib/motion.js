// The maths every scene shares. Scenes run on progress: 0 when a section
// starts, 1 when it ends, always worked out from the scroll position.

export const clamp = (x) => Math.max(0, Math.min(1, x));

/** How far p has got through the stretch from a to b, as 0 to 1. */
export const seg = (p, a, b) => clamp((p - a) / (b - a));

/** Slow start, slow end. */
export const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export const mix = (a, b, t) => a + (b - a) * t;

/** Visible between a and b, fading in and out at each end. */
export const between = (p, a, b, fade = 0.025) => Math.min(seg(p, a, a + fade), 1 - seg(p, b - fade, b));

/** The last entry whose `at` has been reached. */
export const indexAt = (entries, p) => entries.reduce((found, entry, i) => (p >= entry.at ? i : found), 0);

/** A CSS colour that is `share` (0 to 1) of one colour and the rest another. */
export const blend = (color, share, other) => `color-mix(in srgb, ${color} ${Math.round(share * 100)}%, ${other})`;
