'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, Moon, Palette as PaletteIcon, Sun } from 'lucide-react';
import {
  DEFAULT_PALETTE,
  PALETTES,
  applyPalette,
  applyTheme,
  readPalette,
  readTheme,
  resolveTheme,
  savePalette,
  saveTheme,
  type Palette,
  type Theme,
} from '@/lib/theme';

export function AppearanceSection({
  paletteOpen,
  themeOpen,
  onTogglePalette,
  onToggleTheme,
}: {
  paletteOpen: boolean;
  themeOpen: boolean;
  onTogglePalette: () => void;
  onToggleTheme: () => void;
}) {
  const [theme, setTheme] = useState<Theme>('system');
  const [palette, setPalette] = useState<Palette>(DEFAULT_PALETTE);
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const t = readTheme();
    const p = readPalette();
    setTheme(t);
    setPalette(p);
    setSystemDark(resolveTheme('system') === 'dark');

    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const onChange = () => setSystemDark(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const changeTheme = (t: Theme) => {
    saveTheme(t);
    applyTheme(t);
    setTheme(t);
    setSystemDark(resolveTheme('system') === 'dark');
  };

  const changePalette = (p: Palette) => {
    savePalette(p);
    applyPalette(p);
    setPalette(p);
  };

  const effectiveDark = theme === 'dark' || (theme === 'system' && systemDark);
  const currentPalette = PALETTES.find((item) => item.id === palette) ?? PALETTES[0];
  const themeLabel = theme === 'system' ? `跟随系统（${systemDark ? '深色' : '浅色'}）` : theme === 'light' ? '浅色' : '深色';

  return (
    <>
      <div className="mine-item">
        <button type="button" className="mine-row" aria-expanded={paletteOpen} onClick={onTogglePalette}>
          <PaletteIcon size={18} className="mine-row-icon" />
          <span className="mine-row-title">主题色</span>
          <span className="mine-row-value">
            <span
              className="palette-swatch"
              style={{ width: 14, height: 14, backgroundColor: effectiveDark ? currentPalette.dark : currentPalette.light }}
              aria-hidden="true"
            />
            <span>{currentPalette.label}</span>
          </span>
          <ChevronDown size={17} className="mine-row-chevron" data-open={paletteOpen} />
        </button>
        {paletteOpen && (
          <div className="mine-panel">
            <div className="palette-grid" role="group" aria-label="主题色">
              {PALETTES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="palette-option"
                  onClick={() => changePalette(item.id)}
                  aria-pressed={palette === item.id}
                >
                  <span className="palette-swatch" style={{ backgroundColor: effectiveDark ? item.dark : item.light }} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mine-item">
        <button type="button" className="mine-row" aria-expanded={themeOpen} onClick={onToggleTheme}>
          {effectiveDark ? <Moon size={18} className="mine-row-icon" /> : <Sun size={18} className="mine-row-icon" />}
          <span className="mine-row-title">外观模式</span>
          <span className="mine-row-value">{themeLabel}</span>
          <ChevronDown size={17} className="mine-row-chevron" data-open={themeOpen} />
        </button>
        {themeOpen && (
          <div className="mine-panel">
            <div className="segmented" role="group" aria-label="外观模式">
              {(['system', 'light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => changeTheme(t)}
                  aria-pressed={theme === t}
                >
                  {t === 'system' ? '跟随系统' : t === 'light' ? '浅色' : '深色'}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
