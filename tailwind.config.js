const c = (v) => `rgb(var(--${v}) / <alpha-value>)`;
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { bg: c('bg'), panel: c('panel'), raise: c('raise'), line: c('line'), ink: c('ink'), muted: c('muted'), accent: c('accent'), onaccent: c('onaccent'), ok: c('ok'), bad: c('bad'), warn: c('warn') },
    fontFamily: { sans: ['Bahnschrift', 'Barlow', 'Segoe UI', 'system-ui', 'sans-serif'] },
    borderRadius: { DEFAULT: '6px', lg: '10px' },
  } },
  plugins: [],
};
