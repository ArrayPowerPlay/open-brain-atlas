/**
 * Access to the design tokens from code that cannot use CSS variables, such as Three.js materials.
 */

/**
 * Returns the current value of a token from tokens.css, for example `readToken('--region-3')`.
 * Theme colours change with the theme, so read them again when it changes. Region colours do not.
 */
export function readToken(name: `--${string}`): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
