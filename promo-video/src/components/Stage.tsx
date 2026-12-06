import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, GOLD_GRADIENT } from '../theme';

const StageRefContext = createContext<React.RefObject<HTMLDivElement | null> | null>(null);

export const StageBackdrop: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const stageRef = useRef<HTMLDivElement | null>(null);

  return (
    <StageRefContext.Provider value={stageRef}>
      <div
        ref={stageRef}
        data-stage-root="true"
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          backgroundColor: COLORS.obsidianBg,
          color: COLORS.textPrimary,
          fontFamily: FONTS.sans,
          wordSpacing: '0.06em',
          letterSpacing: '0.012em',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: [
              'radial-gradient(circle 720px at 14% 12%, rgba(229, 184, 92, 0.14), rgba(229, 184, 92, 0.03) 48%, transparent 72%)',
              'radial-gradient(circle 660px at 88% 82%, rgba(229, 184, 92, 0.12), rgba(229, 184, 92, 0.025) 48%, transparent 72%)',
              'radial-gradient(circle 940px at 50% 48%, rgba(36, 37, 45, 0.45), transparent 75%)',
            ].join(', '),
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(to right, rgba(229, 184, 92, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(229, 184, 92, 0.04) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            opacity: 0.55,
            pointerEvents: 'none',
          }}
        />
        {children}
      </div>
    </StageRefContext.Provider>
  );
};

export interface BrowserCamera {
  scale?: number;
  x?: number;
  y?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
}

export interface CameraKeyframe {
  frame: number;
  scale: number;
  x: number;
  y: number;
  rotateX?: number;
  rotateY?: number;
}

export function computeCamera(
  frame: number,
  fps: number,
  keyframes: CameraKeyframe[]
): BrowserCamera {
  if (keyframes.length === 0) return { scale: 1, x: 0, y: 0, rotateX: 0, rotateY: 0 };

  let idx = 0;
  for (let i = 1; i < keyframes.length; i++) {
    if (frame >= keyframes[i].frame) idx = i;
  }

  let baseScale = keyframes[0].scale;
  let baseX = keyframes[0].x;
  let baseY = keyframes[0].y;

  if (idx > 0) {
    const prev = keyframes[idx - 1];
    const curr = keyframes[idx];
    const t = spring({
      frame: frame - curr.frame,
      fps,
      config: { damping: 20, stiffness: 115, mass: 0.85 },
    });
    baseScale = interpolate(t, [0, 1], [prev.scale, curr.scale]);
    baseX = interpolate(t, [0, 1], [prev.x, curr.x]);
    baseY = interpolate(t, [0, 1], [prev.y, curr.y]);
  }

  const holdFrames = Math.max(0, frame - keyframes[idx].frame);
  const driftScale = Math.min(0.045, holdFrames * 0.00015);
  const floatX = Math.sin(frame * 0.014) * 2.5;
  const floatY = Math.cos(frame * 0.016) * 2.0;

  return {
    scale: baseScale + driftScale,
    x: baseX + floatX,
    y: baseY + floatY,
    rotateX: 0,
    rotateY: 0,
  };
}

interface BrowserWindowProps {
  camera?: BrowserCamera;
  children: React.ReactNode;
  url?: string;
  spotlightDim?: boolean;
}

export const BrowserWindow: React.FC<BrowserWindowProps> = ({
  camera = {},
  children,
  url = 'apg-daily-progress.internal',
}) => {
  const {
    scale = 1,
    x = 0,
    y = 0,
  } = camera;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 1,
        isolation: 'isolate',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 1580,
          height: 920,
          transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
          borderRadius: 22,
          border: '1.5px solid rgba(229, 184, 92, 0.5)',
          backgroundColor: COLORS.surfaceBg,
          padding: 4,
          boxShadow:
            '0 42px 110px rgba(0, 0, 0, 0.88), 0 0 0 1px rgba(255,255,255,0.05), 0 18px 60px rgba(229, 184, 92, 0.14)',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 18,
            backgroundColor: COLORS.obsidianBg,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            border: `1px solid ${COLORS.innerBorder}`,
            position: 'relative',
          }}
        >
          <div
            style={{
              height: 42,
              backgroundColor: '#0E0F12',
              borderBottom: `1px solid ${COLORS.border}`,
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: '#EF4444',
                  display: 'inline-block',
                }}
              />
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: '#F59E0B',
                  display: 'inline-block',
                }}
              />
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: '#10B981',
                  display: 'inline-block',
                }}
              />
            </div>

            <div
              style={{
                width: 440,
                height: 26,
                borderRadius: 999,
                backgroundColor: '#18191E',
                border: '1px solid #2C2E37',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontFamily: FONTS.mono,
                fontSize: 11,
                color: '#A1A1AA',
                letterSpacing: '0.02em',
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 999,
                  backgroundColor: COLORS.gold,
                  display: 'inline-block',
                }}
              />
              <span>{url}</span>
            </div>

            <div
              style={{
                fontFamily: FONTS.tech,
                fontSize: 10,
                fontWeight: 700,
                color: COLORS.gold,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}
            >
              APG LIVE WORKSPACE
            </div>
          </div>

          <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export interface RectBox {
  cx: number;
  cy: number;
  left: number;
  top: number;
  width: number;
  height: number;
  isLive?: boolean;
}

export interface CursorTargetStep {
  frame: number;
  target: string;
  click?: boolean;
  hoverGlow?: boolean;
  glideFrames?: number;
  fallback?: [number, number];
}

interface DomCursorProps {
  steps: CursorTargetStep[];
  visible?: boolean;
  initialPos?: [number, number];
}

export const DomCursor: React.FC<DomCursorProps> = ({
  steps,
  visible = true,
  initialPos = [960, 540],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stageRef = useContext(StageRefContext);
  const cachedBoxesRef = useRef<Record<string, RectBox>>({});
  const [measured, setMeasured] = useState<{
    x: number;
    y: number;
    hoverBox: RectBox | null;
  }>({
    x: initialPos[0],
    y: initialPos[1],
    hoverBox: null,
  });

  useLayoutEffect(() => {
    const stageEl =
      stageRef?.current ??
      (document.querySelector('[data-stage-root="true"]') as HTMLDivElement | null);
    if (!visible || steps.length === 0 || !stageEl) return;

    const measureNow = (): boolean => {
      const stageRect = stageEl.getBoundingClientRect();
      if (stageRect.width <= 0 || stageRect.height <= 0) return false;
      const sx = 1920 / stageRect.width;
      const sy = 1080 / stageRect.height;

      const readBox = (targetId: string, fallback?: [number, number]): RectBox | null => {
        const el = document.querySelector(`[data-target="${targetId}"]`) as HTMLElement | null;
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            const box: RectBox = {
              cx: (r.left - stageRect.left + r.width / 2) * sx,
              cy: (r.top - stageRect.top + r.height / 2) * sy,
              left: (r.left - stageRect.left) * sx,
              top: (r.top - stageRect.top) * sy,
              width: r.width * sx,
              height: r.height * sy,
              isLive: true,
            };
            cachedBoxesRef.current[targetId] = { ...box, isLive: false };
            return box;
          }
        }
        if (cachedBoxesRef.current[targetId]) {
          return { ...cachedBoxesRef.current[targetId], isLive: false };
        }
        if (fallback) {
          return {
            cx: fallback[0],
            cy: fallback[1],
            left: fallback[0] - 40,
            top: fallback[1] - 18,
            width: 80,
            height: 36,
            isLive: false,
          };
        }
        return null;
      };

      let curX = initialPos[0];
      let curY = initialPos[1];
      let activeHover: RectBox | null = null;

      if (frame < steps[0].frame) {
        const glide = steps[0].glideFrames ?? 20;
        const startF = Math.max(0, steps[0].frame - glide);
        const firstBox = readBox(steps[0].target, steps[0].fallback);
        if (firstBox) {
          if (frame >= startF) {
            const t = spring({
              frame: frame - startF,
              fps,
              durationInFrames: Math.max(8, glide),
              config: { damping: 20, stiffness: 155, mass: 0.7 },
            });
            curX = interpolate(t, [0, 1], [initialPos[0], firstBox.cx]);
            curY = interpolate(t, [0, 1], [initialPos[1], firstBox.cy]);
            if (t > 0.6 && steps[0].hoverGlow !== false && firstBox.isLive) {
              activeHover = firstBox;
            }
          } else {
            curX = initialPos[0];
            curY = initialPos[1];
          }
        }
      } else {
        let currentIdx = 0;
        for (let i = 0; i < steps.length; i++) {
          if (frame >= steps[i].frame) currentIdx = i;
        }

        const curStep = steps[currentIdx];
        const nextStep = steps[currentIdx + 1];
        const curBox = readBox(curStep.target, curStep.fallback);

        if (nextStep) {
          const glide = nextStep.glideFrames ?? 18;
          const startGlide = Math.max(curStep.frame + 6, nextStep.frame - glide);
          const nextBox = readBox(nextStep.target, nextStep.fallback);

          if (frame >= startGlide && nextBox && curBox) {
            const t = spring({
              frame: frame - startGlide,
              fps,
              durationInFrames: Math.max(8, nextStep.frame - startGlide),
              config: { damping: 20, stiffness: 165, mass: 0.65 },
            });
            curX = interpolate(t, [0, 1], [curBox.cx, nextBox.cx]);
            curY = interpolate(t, [0, 1], [curBox.cy, nextBox.cy]);
            if (t > 0.6 && nextStep.hoverGlow !== false && nextBox.isLive) {
              activeHover = nextBox;
            }
          } else if (curBox) {
            curX = curBox.cx;
            curY = curBox.cy;
            if (curStep.hoverGlow !== false && curBox.isLive && frame - curStep.frame <= 42) {
              activeHover = curBox;
            }
          }
        } else if (curBox) {
          curX = curBox.cx;
          curY = curBox.cy;
          if (curStep.hoverGlow !== false && curBox.isLive && frame - curStep.frame <= 42) {
            activeHover = curBox;
          }
        }
      }

      const changed =
        Math.abs(measured.x - curX) > 0.2 ||
        Math.abs(measured.y - curY) > 0.2 ||
        Boolean(measured.hoverBox) !== Boolean(activeHover) ||
        (measured.hoverBox &&
          activeHover &&
          (Math.abs(measured.hoverBox.left - activeHover.left) > 0.4 ||
            Math.abs(measured.hoverBox.top - activeHover.top) > 0.4 ||
            Math.abs(measured.hoverBox.width - activeHover.width) > 0.4));

      if (changed) {
        setMeasured({ x: curX, y: curY, hoverBox: activeHover });
      }
      return true;
    };

    if (measureNow()) return;

    let rafId = 0;
    const ro = new ResizeObserver(() => {
      if (measureNow()) ro.disconnect();
    });
    ro.observe(stageEl);

    const tick = () => {
      if (!measureNow()) {
        rafId = requestAnimationFrame(tick);
      } else {
        ro.disconnect();
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      ro.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [frame, fps, steps, visible, stageRef, initialPos, measured]);

  if (!visible || steps.length === 0) return null;

  let clickScale = 1;
  let activeClickProgress = -1;
  for (const st of steps) {
    if (st.click && frame >= st.frame && frame <= st.frame + 22) {
      const df = frame - st.frame;
      activeClickProgress = df / 22;
      clickScale =
        df < 5
          ? interpolate(df, [0, 5], [1, 0.8])
          : interpolate(df, [5, 14], [0.8, 1], { extrapolateRight: 'clamp' });
      break;
    }
  }

  const ringBreath = 1 + Math.sin(frame * 0.14) * 0.012;

  return (
    <>
      {measured.hoverBox && (
        <div
          style={{
            position: 'absolute',
            left: measured.hoverBox.left - 4,
            top: measured.hoverBox.top - 4,
            width: measured.hoverBox.width + 8,
            height: measured.hoverBox.height + 8,
            transform: `scale(${ringBreath})`,
            borderRadius: 10,
            border: '2px solid rgba(229, 184, 92, 0.88)',
            boxShadow: '0 0 20px rgba(229, 184, 92, 0.45), inset 0 0 10px rgba(229, 184, 92, 0.14)',
            pointerEvents: 'none',
            zIndex: 87,
          }}
        />
      )}

      <div
        style={{
          position: 'absolute',
          left: measured.x,
          top: measured.y,
          zIndex: 92,
          pointerEvents: 'none',
        }}
      >
        {activeClickProgress >= 0 && (
          <>
            <div
              style={{
                position: 'absolute',
                left: -20,
                top: -20,
                width: 40,
                height: 40,
                borderRadius: 999,
                border: `2.5px solid ${COLORS.gold}`,
                transform: `scale(${interpolate(activeClickProgress, [0, 1], [0.35, 2.4])})`,
                opacity: interpolate(activeClickProgress, [0, 0.2, 1], [1, 0.85, 0]),
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: -14,
                top: -14,
                width: 28,
                height: 28,
                borderRadius: 999,
                backgroundColor: 'rgba(229, 184, 92, 0.35)',
                transform: `scale(${interpolate(activeClickProgress, [0, 1], [0.4, 1.8])})`,
                opacity: interpolate(activeClickProgress, [0, 1], [0.85, 0]),
              }}
            />
          </>
        )}
        <svg
          width="32"
          height="36"
          viewBox="0 0 28 32"
          style={{
            transform: `scale(${clickScale})`,
            transformOrigin: '4px 4px',
            filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.75))',
          }}
        >
          <path
            d="M4 2.5L23.5 16.5L14.2 18.2L19 27.5L15.4 29.2L10.6 19.9L4.5 25.2V2.5Z"
            fill="#FFFFFF"
            stroke="#0B0B0C"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="8.5" cy="9.5" r="2.2" fill={COLORS.gold} />
        </svg>
      </div>
    </>
  );
};

export const SpecularSweep: React.FC<{
  period?: number;
  delay?: number;
  strength?: number;
}> = ({ period = 105, delay = 0, strength = 0.24 }) => {
  const frame = useCurrentFrame();
  const f = Math.max(0, frame - delay);
  const progress = (f % period) / Math.max(1, period);
  const leftPct = interpolate(progress, [0, 0.42, 1], [-55, 145, 145]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        borderRadius: 'inherit',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-25%',
          bottom: '-25%',
          left: `${leftPct}%`,
          width: '38%',
          background: `linear-gradient(108deg, transparent 0%, rgba(229, 184, 92, ${strength}) 50%, transparent 100%)`,
          transform: 'skewX(-18deg)',
        }}
      />
    </div>
  );
};

export const KineticSectionStinger: React.FC<{
  step: string;
  title: string;
}> = ({ step, title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame >= 36) return null;

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.72 },
  });
  const translateY =
    frame < 26
      ? interpolate(enter, [0, 1], [-92, 0])
      : interpolate(frame, [26, 36], [0, -92], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const lineWidth = interpolate(enter, [0, 1], [0, 180]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 18,
        left: '50%',
        transform: `translateX(-50%) translateY(${translateY}px)`,
        opacity: 1,
        zIndex: 90,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 24px',
          borderRadius: 999,
          backgroundColor: '#0F1115',
          border: '1.5px solid rgba(229, 184, 92, 0.9)',
          boxShadow: '0 18px 44px rgba(0,0,0,0.88), 0 0 26px rgba(229, 184, 92, 0.28)',
        }}
      >
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 12,
            fontWeight: 800,
            color: '#09090B',
            background: GOLD_GRADIENT,
            padding: '2px 9px',
            borderRadius: 999,
          }}
        >
          {step}
        </span>
        <span
          style={{
            fontFamily: FONTS.tech,
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: '0.1em',
            color: '#FFFFFF',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </span>
        <div
          style={{
            width: lineWidth,
            height: 2,
            background: GOLD_GRADIENT,
            borderRadius: 999,
          }}
        />
      </div>
    </div>
  );
};

interface HeroPopOutCardProps {
  title: string;
  badge?: string;
  enterFrame: number;
  exitFrame: number;
  width?: number;
  children: React.ReactNode;
}

export const HeroPopOutCard: React.FC<HeroPopOutCardProps> = ({
  title,
  badge,
  enterFrame,
  exitFrame,
  width = 820,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame || frame > exitFrame) return null;

  const enter = spring({
    frame: frame - enterFrame,
    fps,
    config: { damping: 16, stiffness: 145, mass: 0.78 },
  });
  const exitProgress = interpolate(frame, [exitFrame - 10, exitFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scale =
    exitProgress > 0
      ? interpolate(exitProgress, [0, 1], [1, 0.92])
      : interpolate(enter, [0, 1], [0.88, 1]);
  const translateY =
    exitProgress > 0
      ? interpolate(exitProgress, [0, 1], [0, 26])
      : interpolate(enter, [0, 1], [24, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 86,
        isolation: 'isolate',
        backgroundColor: 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width,
          opacity: 1,
          transform: `translateY(${translateY}px) scale(${scale})`,
          borderRadius: 20,
          border: '2px solid rgba(229, 184, 92, 0.92)',
          backgroundColor: '#0F1115',
          padding: 4,
          boxShadow: '0 40px 104px rgba(0, 0, 0, 0.98), 0 0 48px rgba(229, 184, 92, 0.26)',
        }}
      >
        <div
          style={{
            borderRadius: 16,
            backgroundColor: '#0F1115',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <div style={{ height: 3, background: GOLD_GRADIENT }} />
            <div
              style={{
                position: 'relative',
                overflow: 'hidden',
                padding: '13px 22px',
                backgroundColor: '#16181F',
                borderBottom: '1px solid rgba(229, 184, 92, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span
              style={{
                fontFamily: FONTS.tech,
                fontSize: 13.5,
                fontWeight: 800,
                letterSpacing: '0.09em',
                color: COLORS.gold,
                textTransform: 'uppercase',
              }}
            >
              {title}
            </span>
            {badge && (
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: '#09090B',
                  background: GOLD_GRADIENT,
                  padding: '3px 10px',
                  borderRadius: 999,
                }}
              >
                {badge}
              </span>
            )}
          </div>
          <div style={{ padding: '22px 26px', backgroundColor: '#0F1115' }}>{children}</div>
        </div>
      </div>
    </div>
  );
};

interface FeatureCalloutProps {
  title: string;
  subtitle: string;
  icon?: React.ReactNode;
  enterFrame?: number;
  exitFrame?: number;
  position?: { left?: number; right?: number; top?: number; bottom?: number };
  width?: number;
}

export const FeatureCallout: React.FC<FeatureCalloutProps> = ({
  title,
  subtitle,
  icon,
  enterFrame = 0,
  exitFrame = 99999,
  position = { right: 48, bottom: 56 },
  width = 430,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame || frame > exitFrame) return null;

  const enter = spring({
    frame: frame - enterFrame,
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.75 },
  });
  const fadeOut =
    exitFrame < 99999
      ? interpolate(frame, [exitFrame - 12, exitFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const opacity = Math.min(enter, fadeOut);
  const translateY = interpolate(enter, [0, 1], [18, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        ...position,
        width,
        zIndex: 85,
        opacity,
        transform: `translateY(${translateY}px)`,
        borderRadius: 16,
        border: '1.5px solid rgba(229, 184, 92, 0.75)',
        backgroundColor: 'rgba(18, 18, 22, 0.96)',
        boxShadow: '0 22px 54px rgba(0, 0, 0, 0.85), 0 0 28px rgba(229, 184, 92, 0.16)',
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <div style={{ height: 3, width: '100%', background: GOLD_GRADIENT }} />
      <div style={{ padding: '14px 18px', display: 'flex', alignItems: 'flex-start', gap: 13 }}>
        {icon && (
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: GOLD_GRADIENT,
              color: '#09090B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: 2,
            }}
          >
            {icon}
          </div>
        )}
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontFamily: FONTS.tech,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: COLORS.gold,
              marginBottom: 4,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: 14,
              lineHeight: 1.48,
              fontWeight: 500,
              color: '#F4F4F6',
              wordSpacing: '0.05em',
            }}
          >
            {subtitle}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ChapterBadge: React.FC<{
  step: string;
  label: string;
  progress: number;
}> = ({ step, label, progress }) => {
  return (
    <>
      <div
        style={{
          position: 'absolute',
          bottom: 18,
          left: 28,
          zIndex: 88,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '7px 14px',
          borderRadius: 999,
          backgroundColor: 'rgba(18, 18, 22, 0.94)',
          border: '1px solid rgba(229, 184, 92, 0.5)',
          boxShadow: '0 10px 28px rgba(0,0,0,0.6)',
        }}
      >
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 11,
            fontWeight: 700,
            color: '#09090B',
            background: GOLD_GRADIENT,
            padding: '2px 8px',
            borderRadius: 999,
          }}
        >
          {step}
        </span>
        <span
          style={{
            fontFamily: FONTS.tech,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.09em',
            color: '#F4F4F6',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 3,
          backgroundColor: 'rgba(255,255,255,0.06)',
          zIndex: 95,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, Math.max(0, progress * 100))}%`,
            height: '100%',
            background: GOLD_GRADIENT,
          }}
        />
      </div>
    </>
  );
};

export const SceneTransition: React.FC<{
  durationInFrames: number;
  isFirst?: boolean;
  isLast?: boolean;
  children: React.ReactNode;
}> = ({ durationInFrames, isFirst = false, isLast = false, children }) => {
  const frame = useCurrentFrame();
  const fadeFrames = 12;

  let opacity = 1;
  let translateX = 0;

  if (!isFirst && frame < fadeFrames) {
    opacity = interpolate(frame, [0, fadeFrames], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    translateX = interpolate(frame, [0, fadeFrames], [16, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (!isLast && frame > durationInFrames - fadeFrames) {
    opacity = interpolate(frame, [durationInFrames - fadeFrames, durationInFrames], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    translateX = interpolate(frame, [durationInFrames - fadeFrames, durationInFrames], [0, -16], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity,
        transform: translateX === 0 ? undefined : `translateX(${translateX}px)`,
      }}
    >
      {children}
    </div>
  );
};
