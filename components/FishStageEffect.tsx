'use client';

import type { CSSProperties } from 'react';
import type { FishSkin } from '@/lib/fish-skins';

const LOTUS_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const SUN_RAYS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export function FishStageEffect({
  skin,
  compact = false,
}: {
  skin: FishSkin;
  compact?: boolean;
}) {
  const scene = skin.scene;
  if (!scene) return null;

  const style = {
    '--skin-accent': scene.accent,
    '--skin-accent-soft': scene.accentSoft,
    '--skin-backdrop': scene.backdrop,
  } as CSSProperties;

  const effect = scene.effect;

  return (
    <div
      className={`fish-fx ${compact ? 'fish-fx-compact' : ''}`}
      data-effect={effect}
      style={style}
      aria-hidden="true"
    >
      <span className="fish-fx-glow" style={{ background: scene.backdrop }} />

      {effect === 'mandala' && (
        <svg className="fish-fx-svg" viewBox="0 0 400 400" fill="none">
          <g className="fx-spin-slow">
            <circle cx="200" cy="200" r="168" stroke="var(--skin-accent)" strokeWidth="1" strokeOpacity="0.45" strokeDasharray="6 6" />
            <circle cx="200" cy="200" r="154" stroke="var(--skin-accent)" strokeWidth="1.2" strokeOpacity="0.55" />
            {LOTUS_ANGLES.map((deg) => (
              <path
                key={deg}
                d="M200 32 C214 54 214 68 200 80 C186 68 186 54 200 32 Z"
                stroke="var(--skin-accent)"
                strokeWidth="1"
                strokeOpacity="0.42"
                transform={`rotate(${deg} 200 200)`}
              />
            ))}
          </g>
          <g className="fx-spin-rev">
            <circle cx="200" cy="200" r="136" stroke="var(--skin-accent-soft)" strokeWidth="0.9" strokeOpacity="0.38" strokeDasharray="2 8" />
            <circle cx="200" cy="54" r="3" fill="var(--skin-accent-soft)" fillOpacity="0.85" />
            <circle cx="200" cy="346" r="2.4" fill="var(--skin-accent)" fillOpacity="0.7" />
          </g>
        </svg>
      )}

      {effect === 'dunhuang' && (
        <svg className="fish-fx-svg" viewBox="0 0 400 400" fill="none">
          <g className="fx-spin-slow">
            <circle cx="200" cy="200" r="164" stroke="var(--skin-accent)" strokeWidth="1.2" strokeOpacity="0.48" />
            <circle cx="200" cy="200" r="146" stroke="var(--skin-accent-soft)" strokeWidth="1" strokeOpacity="0.4" strokeDasharray="10 6" />
            {LOTUS_ANGLES.map((deg) => (
              <path
                key={deg}
                d="M200 28 Q218 52 200 72 Q182 52 200 28 Z"
                stroke="var(--skin-accent)"
                strokeWidth="1.1"
                strokeOpacity="0.5"
                fill="var(--skin-accent)"
                fillOpacity="0.08"
                transform={`rotate(${deg} 200 200)`}
              />
            ))}
          </g>
          <g className="fx-ribbon-a">
            <path
              d="M44 220 C34 128 118 46 218 44 C298 42 356 100 356 172"
              stroke="var(--skin-accent)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeOpacity="0.65"
            />
          </g>
          <g className="fx-ribbon-b">
            <path
              d="M356 184 C364 274 282 354 184 356 C106 358 48 302 46 232"
              stroke="var(--skin-accent-soft)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeOpacity="0.62"
            />
          </g>
        </svg>
      )}

      {effect === 'aurora' && (
        <svg className="fish-fx-svg" viewBox="0 0 400 400" fill="none">
          <defs>
            <linearGradient id="fx-aurora-g1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--skin-accent)" stopOpacity="0" />
              <stop offset="50%" stopColor="var(--skin-accent)" stopOpacity="0.72" />
              <stop offset="100%" stopColor="var(--skin-accent-soft)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="fx-aurora-g2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--skin-accent-soft)" stopOpacity="0" />
              <stop offset="50%" stopColor="var(--skin-accent-soft)" stopOpacity="0.68" />
              <stop offset="100%" stopColor="var(--skin-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g className="fx-ribbon-a">
            <path d="M36 196 C52 94 148 34 252 54 C328 68 370 132 362 204" stroke="url(#fx-aurora-g1)" strokeWidth="7" strokeLinecap="round" />
          </g>
          <g className="fx-ribbon-b">
            <path d="M364 206 C348 308 250 366 146 346 C72 332 32 268 40 198" stroke="url(#fx-aurora-g2)" strokeWidth="6" strokeLinecap="round" />
          </g>
          <circle className="fx-twinkle-1" cx="76" cy="96" r="2.8" fill="var(--skin-accent)" />
          <circle className="fx-twinkle-2" cx="326" cy="112" r="2.4" fill="var(--skin-accent-soft)" />
          <circle className="fx-twinkle-3" cx="308" cy="306" r="2.6" fill="var(--skin-accent)" />
          <circle className="fx-twinkle-1" cx="92" cy="304" r="2.2" fill="var(--skin-accent-soft)" />
        </svg>
      )}

      {effect === 'astral' && (
        <svg className="fish-fx-svg" viewBox="0 0 400 400" fill="none">
          <g className="fx-spin-slow">
            <circle cx="200" cy="200" r="164" stroke="var(--skin-accent)" strokeWidth="1" strokeOpacity="0.52" />
            <ellipse cx="200" cy="200" rx="176" ry="120" stroke="var(--skin-accent)" strokeWidth="1.1" strokeOpacity="0.48" transform="rotate(-24 200 200)" />
            <circle cx="348" cy="134" r="3.4" fill="var(--skin-accent)" fillOpacity="0.9" />
            <circle cx="52" cy="266" r="2.6" fill="var(--skin-accent-soft)" fillOpacity="0.85" />
          </g>
          <g className="fx-spin-rev">
            <ellipse cx="200" cy="200" rx="172" ry="114" stroke="var(--skin-accent-soft)" strokeWidth="1" strokeOpacity="0.45" transform="rotate(28 200 200)" />
            <circle cx="200" cy="36" r="2.8" fill="var(--skin-accent)" fillOpacity="0.85" />
          </g>
        </svg>
      )}

      {effect === 'incense' && (
        <svg className="fish-fx-svg" viewBox="0 0 400 400" fill="none">
          <circle cx="200" cy="200" r="152" stroke="var(--skin-accent)" strokeWidth="1" strokeOpacity="0.28" />
          <path
            className="fx-smoke-1"
            d="M84 328 C58 278 106 236 78 184 C54 140 96 98 118 62"
            stroke="var(--skin-accent-soft)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />
          <path
            className="fx-smoke-2"
            d="M316 332 C342 280 294 238 322 186 C346 142 304 102 282 66"
            stroke="var(--skin-accent)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeOpacity="0.42"
          />
          <path
            className="fx-smoke-3"
            d="M114 344 C94 298 134 260 112 214"
            stroke="var(--skin-accent)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeOpacity="0.32"
          />
        </svg>
      )}

      {effect === 'sunburst' && (
        <svg className="fish-fx-svg" viewBox="0 0 400 400" fill="none">
          <g className="fx-spin-slow">
            {SUN_RAYS.map((deg) => (
              <line
                key={deg}
                x1="200"
                y1="22"
                x2="200"
                y2="68"
                stroke="var(--skin-accent)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeOpacity="0.52"
                transform={`rotate(${deg} 200 200)`}
              />
            ))}
            <circle cx="200" cy="200" r="164" stroke="var(--skin-accent)" strokeWidth="1.4" strokeOpacity="0.58" />
          </g>
          <g className="fx-spin-rev">
            <circle cx="200" cy="200" r="146" stroke="var(--skin-accent-soft)" strokeWidth="1.1" strokeOpacity="0.55" strokeDasharray="5 7" />
            <circle cx="200" cy="54" r="3.4" fill="var(--skin-accent-soft)" />
            <circle cx="346" cy="200" r="3" fill="var(--skin-accent)" />
            <circle cx="200" cy="346" r="3.4" fill="var(--skin-accent-soft)" />
            <circle cx="54" cy="200" r="3" fill="var(--skin-accent)" />
          </g>
        </svg>
      )}

      {effect === 'lotus' && (
        <svg className="fish-fx-svg" viewBox="0 0 400 400" fill="none">
          <g className="fx-spin-slow">
            {LOTUS_ANGLES.map((deg) => (
              <path
                key={deg}
                d="M200 24 C224 62 222 86 200 102 C178 86 176 62 200 24 Z"
                stroke="var(--skin-accent)"
                strokeWidth="1.2"
                strokeOpacity="0.52"
                fill="var(--skin-accent)"
                fillOpacity="0.09"
                transform={`rotate(${deg} 200 200)`}
              />
            ))}
          </g>
          <g className="fx-spin-rev">
            <circle cx="200" cy="200" r="154" stroke="var(--skin-accent-soft)" strokeWidth="1" strokeOpacity="0.46" strokeDasharray="8 8" />
          </g>
          <circle className="fx-float-1" cx="92" cy="296" r="3" fill="var(--skin-accent)" />
          <circle className="fx-float-2" cx="308" cy="284" r="2.6" fill="var(--skin-accent-soft)" />
          <circle className="fx-float-3" cx="132" cy="336" r="2.2" fill="var(--skin-accent)" />
          <circle className="fx-float-2" cx="272" cy="332" r="2.5" fill="var(--skin-accent)" />
        </svg>
      )}

      {effect === 'prism' && (
        <svg className="fish-fx-svg" viewBox="0 0 400 400" fill="none">
          <defs>
            <linearGradient id="fx-prism-ring" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5a8d8" stopOpacity="0.72" />
              <stop offset="35%" stopColor="#9be2ff" stopOpacity="0.72" />
              <stop offset="70%" stopColor="#ffe29a" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#c6a4ff" stopOpacity="0.72" />
            </linearGradient>
          </defs>
          <g className="fx-spin-slow">
            <circle cx="200" cy="200" r="164" stroke="url(#fx-prism-ring)" strokeWidth="2.4" />
            <ellipse cx="200" cy="200" rx="174" ry="138" stroke="url(#fx-prism-ring)" strokeWidth="1.2" strokeOpacity="0.58" transform="rotate(-18 200 200)" />
          </g>
          <g className="fx-spin-rev">
            <circle cx="200" cy="200" r="144" stroke="url(#fx-prism-ring)" strokeWidth="1.1" strokeOpacity="0.52" strokeDasharray="4 10" />
            <path d="M200 26 L203 34 L211 37 L203 40 L200 48 L197 40 L189 37 L197 34 Z" fill="#ffe6a8" fillOpacity="0.9" />
            <path d="M200 352 L202 358 L208 360 L202 362 L200 368 L198 362 L192 360 L198 358 Z" fill="#a2e6ff" fillOpacity="0.9" />
          </g>
          <circle className="fx-twinkle-1" cx="70" cy="148" r="2.8" fill="#f7b8e6" />
          <circle className="fx-twinkle-2" cx="332" cy="242" r="2.8" fill="#9be2ff" />
          <circle className="fx-twinkle-3" cx="312" cy="96" r="2.4" fill="#ffe29a" />
        </svg>
      )}
    </div>
  );
}
