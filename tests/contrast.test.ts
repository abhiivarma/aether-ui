import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
const css = readFileSync('src/styles.css', 'utf8');
function luminance(color: string) {
  const rgb = color.match(/[a-f\d]{2}/gi)!.map(c => parseInt(c, 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
}
function token(name: string) { return css.match(new RegExp(`--ae-${name}: (#[a-f0-9]{6})`))![1]; }
it('baseline content and action pairs exceed normal text contrast minimum', () => {
  for (const [fg, bg] of [['text', 'bg'], ['text', 'surface'], ['muted', 'bg'], ['muted', 'surface'], ['accent-ink', 'accent']]) {
    const values = [luminance(token(fg)), luminance(token(bg))].sort((a, b) => b - a);
    expect((values[0] + .05) / (values[1] + .05), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  }
});
it('input boundary reaches non-text contrast against both adjacent surfaces', () => {
  for (const bg of ['bg', 'surface']) {
    const values = [luminance(token('control-border')), luminance(token(bg))].sort((a, b) => b - a);
    expect((values[0] + .05) / (values[1] + .05)).toBeGreaterThanOrEqual(3);
  }
});
