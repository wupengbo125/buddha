import type { Config } from 'tailwindcss';

// 玄墨静玉配色（详见 DESIGN.md）：中性色零绿偏，单青玉强调色，极少量金色点缀，细发丝线。
// 色值由 app/globals.css 的 CSS 变量提供（浅/深两套 + color-scheme），这里通过
// rgb(var(--c-x) / <alpha-value>) 引用，保证透明度修饰符在深浅模式下均生效。
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--c-bg) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        'ink-soft': 'rgb(var(--c-ink-soft) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        line: 'var(--c-line)',
        accent: 'rgb(var(--c-accent) / <alpha-value>)',
        'accent-deep': 'rgb(var(--c-accent-deep) / <alpha-value>)',
        'accent-soft': 'rgb(var(--c-accent-soft) / <alpha-value>)',
        gold: 'rgb(var(--c-gold) / <alpha-value>)',
        danger: 'rgb(var(--c-danger) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', '"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', 'sans-serif'],
        serif: ['"Songti SC"', '"STSong"', '"Noto Serif CJK SC"', '"Source Han Serif SC"', '"SimSun"', 'serif'],
      },
    },
  },
  plugins: [],
};
export default config;
