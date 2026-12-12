import './globals.css';
import './styles/skin-effects.css';
import './styles/admin-events.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { siteName, siteSubtitle } from '@/lib/brand';
import { DEFAULT_PALETTE, PALETTES, PALETTE_KEY, THEME_COLORS, THEME_KEY } from '@/lib/theme';
import { RegisterSW } from '@/components/RegisterSW';
import { SkinProvider } from '@/components/SkinContext';

export const metadata: Metadata = {
  title: `${siteName} · ${siteSubtitle}`,
  description: '敲木鱼、念佛计数，每日记录，累计珍藏。',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: siteName },
  // app/icon.png / app/apple-icon.png / app/favicon.ico 由 Next 自动识别生成 link，这里不重复声明。
  other: { 'color-scheme': 'light dark' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: THEME_COLORS.light },
    { media: '(prefers-color-scheme: dark)', color: THEME_COLORS.dark },
  ],
};

const PALETTE_IDS = PALETTES.map((p) => p.id);

// hydrate 前同步设好 <html data-theme / data-palette>，刷新 / 冷启动不白闪；短小、无依赖、try/catch 兜底。
// 显式 light/dark 会绕过 iOS PWA standalone 里不跟随系统的 prefers-color-scheme。
const themeBootScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)}),p=localStorage.getItem(${JSON.stringify(PALETTE_KEY)}),r=document.documentElement,ps=${JSON.stringify(PALETTE_IDS)},tc=${JSON.stringify(THEME_COLORS)};if(!p||ps.indexOf(p)<0)p=${JSON.stringify(DEFAULT_PALETTE)};if(p===${JSON.stringify(DEFAULT_PALETTE)}){r.removeAttribute('data-palette')}else{r.setAttribute('data-palette',p)}if(t==='light'||t==='dark'){r.setAttribute('data-theme',t);document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute('content',tc[t])})}else{r.removeAttribute('data-theme')}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <SkinProvider>{children}</SkinProvider>
        <RegisterSW />
      </body>
    </html>
  );
}
