// Applies the saved Appearance settings (theme, accent color, font size, density).
// Load this in the <head> of every page after login so there is no flash of the wrong theme.

function shade(hex, amount) {            // amount > 0 lightens, amount < 0 darkens
  const n = parseInt(hex.slice(1), 16);
  const target = amount < 0 ? 0 : 255;
  const mix = (c) => Math.round(c + (target - c) * Math.abs(amount));
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(mix);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function applyAppearance(s) {
  const root = document.documentElement;

  // Theme: light, dark, or follow the device
  const dark = s.theme === 'dark' || (s.theme === 'system' && systemDark.matches);
  root.dataset.theme = dark ? 'dark' : 'light';

  // Accent color
  const custom = s.accent && s.accent !== '#5b21f0';
  if (custom) {
    root.style.setProperty('--purple', s.accent);
    root.style.setProperty('--purple-dark', shade(s.accent, -0.2));
    root.style.setProperty('--purple-light', shade(s.accent, 0.25));
  } else {
    ['--purple', '--purple-dark', '--purple-light'].forEach((v) => root.style.removeProperty(v));
  }
  // Purple text needs to be lighter on a dark background
  if (dark && custom) root.style.setProperty('--link', shade(s.accent, 0.4));
  else root.style.removeProperty('--link');

  root.style.fontSize = { small: '14px', normal: '16px', large: '18px' }[s.fontSize || 'normal'];
  root.dataset.density = s.density || 'spacious';
}

const savedAppearance = () => JSON.parse(localStorage.getItem('examhub_settings') || '{}');
applyAppearance(savedAppearance());
systemDark.addEventListener('change', () => applyAppearance(savedAppearance()));