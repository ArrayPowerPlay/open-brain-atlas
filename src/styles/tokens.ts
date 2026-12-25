/**
 * Access to the design tokens from code that cannot use CSS variables, such as Three.js materials.
 */

/**
 * Returns the current value of a token from tokens.css, for example `readToken('--region-3')`.
 */
export function readToken(name: `--${string}`): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
