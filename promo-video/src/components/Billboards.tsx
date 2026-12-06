import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS, GOLD_GRADIENT } from '../theme';
import { SpecularSweep, StageBackdrop } from './Stage';

const CLOSING_PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  baseX: ((i * 211 + 95) % 1760) + 80,
  baseY: ((i * 257 + 70) % 960) + 60,
  size: 70 + (i % 4) * 38,
  speedY: 0.22 + (i % 4) * 0.1,
  driftAmp: 16 + (i % 3) * 12,
  phase: i * 0.78,
  alpha: 0.06 + (i % 4) * 0.025,
}));

export interface ClosingMilestonePill {
  label: string;
  cue: number;
  icon: React.ReactNode;
}

const AnimatedSystemLogoBadge: React.FC<{
  theme: 'ivory' | 'obsidian';
}> = ({ theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: { damping: 14, stiffness: 135, mass: 0.85 },
  });

  const floatY = Math.sin(frame * 0.09) * 3.5;
  const orbitDeg = frame * 0.85;
  const glowIntensity = 0.28 + Math.sin(frame * 0.11) * 0.08;

  const p1 = (frame % 54) / 54;
  const p2 = ((frame + 27) % 54) / 54;

  const ringColor = theme === 'ivory' ? '184, 134, 34' : '229, 184, 92';

  return (
    <div
      style={{
        position: 'relative',
        width: 164,
        height: 164,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pop,
        transform: `translateY(${floatY}px) scale(${interpolate(pop, [0, 1], [0.68, 1])})`,
      }}
    >
      {[p1, p2].map((p, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            inset: 6,
            borderRadius: 38,
            border: `2px solid rgba(${ringColor}, ${interpolate(p, [0, 1], [0.46, 0])})`,
            transform: `scale(${interpolate(p, [0, 1], [1.0, 1.48])})`,
            pointerEvents: 'none',
          }}
        />
      ))}

      <svg
        width={196}
        height={196}
        viewBox="0 0 196 196"
        style={{
          position: 'absolute',
          left: -16,
          top: -16,
          transform: `rotate(${orbitDeg}deg)`,
          pointerEvents: 'none',
        }}
      >
        <circle
          cx={98}
          cy={98}
          r={92}
          fill="none"
          stroke={`rgba(${ringColor}, 0.5)`}
          strokeWidth={1.6}
          strokeDasharray="18 14 6 14"
          strokeLinecap="round"
        />
      </svg>

      <div
        style={{
          position: 'relative',
          width: 152,
          height: 152,
          borderRadius: 34,
          overflow: 'hidden',
          border: '2.5px solid rgba(229, 184, 92, 0.94)',
          boxShadow:
            theme === 'ivory'
              ? `0 22px 54px rgba(17, 19, 24, 0.24), 0 0 42px rgba(229, 184, 92, ${glowIntensity}), 0 0 0 7px rgba(197, 147, 51, 0.14)`
              : `0 24px 72px rgba(229, 184, 92, ${glowIntensity + 0.08}), 0 0 0 9px rgba(229, 184, 92, 0.11)`,
          backgroundColor: '#141519',
        }}
      >
        <img
          src={staticFile('daily.png')}
          alt="APG Daily Progress Report"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <SpecularSweep period={58} strength={0.38} />
      </div>
    </div>
  );
};

export const ShortPromoOpeningBillboard: React.FC<{
  durationInFrames?: number;
}> = ({ durationInFrames = 90 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(10, durationInFrames - 10), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const opacity = Math.min(fadeIn, fadeOut);

  const lineExpand = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 18, stiffness: 135 },
  });
  const eyebrowPop = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 16, stiffness: 155 },
  });
  const titlePop = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 16, stiffness: 145 },
  });
  const subPop = spring({
    frame: Math.max(0, frame - 28),
    fps,
    config: { damping: 17, stiffness: 140 },
  });

  const push = interpolate(frame, [0, durationInFrames], [0.99, 1.035], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const ruleW = interpolate(lineExpand, [0, 1], [0, 260]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity,
        backgroundColor: '#FAF7F0',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: [
            'radial-gradient(circle 780px at 50% 42%, rgba(255, 252, 244, 0.95) 0%, rgba(239, 232, 217, 0.85) 64%, rgba(226, 215, 193, 0.92) 100%)',
            'linear-gradient(to right, rgba(176, 132, 46, 0.065) 1px, transparent 1px)',
            'linear-gradient(to bottom, rgba(176, 132, 46, 0.065) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '100% 100%, 56px 56px, 56px 56px',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 34,
          borderRadius: 28,
          border: '1.5px solid rgba(178, 132, 44, 0.34)',
          boxShadow: 'inset 0 0 0 1px rgba(17, 19, 24, 0.06)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${push})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 100px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            marginBottom: 34,
          }}
        >
          <div
            style={{
              width: ruleW,
              height: 2,
              background: 'linear-gradient(90deg, transparent 0%, #C59333 100%)',
              borderRadius: 999,
            }}
          />

          <AnimatedSystemLogoBadge theme="ivory" />

          <div
            style={{
              width: ruleW,
              height: 2,
              background: 'linear-gradient(90deg, #C59333 0%, transparent 100%)',
              borderRadius: 999,
            }}
          />
        </div>

        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: '0.32em',
            textTransform: 'uppercase',
            color: '#9C6F19',
            marginBottom: 16,
            opacity: eyebrowPop,
            transform: `translateY(${interpolate(eyebrowPop, [0, 1], [10, 0])}px)`,
          }}
        >
          ALPHA PREMIER GROUP OF COMPANIES
        </div>

        <div
          style={{
            fontFamily: FONTS.tech,
            fontSize: 64,
            fontWeight: 800,
            letterSpacing: '0.06em',
            textAlign: 'center',
            lineHeight: 1.12,
            marginBottom: 22,
            opacity: titlePop,
            transform: `translateY(${interpolate(titlePop, [0, 1], [16, 0])}px)`,
          }}
        >
          <span style={{ color: '#9F6F16' }}>APG </span>
          <span style={{ color: '#111318' }}>DAILY PROGRESS REPORT</span>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            padding: '12px 28px',
            borderRadius: 999,
            backgroundColor: '#111318',
            border: '1.5px solid rgba(229, 184, 92, 0.65)',
            boxShadow: '0 16px 38px rgba(17, 19, 24, 0.16)',
            opacity: subPop,
            transform: `translateY(${interpolate(subPop, [0, 1], [12, 0])}px)`,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              backgroundColor: COLORS.gold,
            }}
          />
          <span
            style={{
              fontFamily: FONTS.display,
              fontSize: 24,
              fontWeight: 600,
              color: '#FAF7F0',
              letterSpacing: '0.02em',
            }}
          >
            Built for Real Office Momentum
          </span>
        </div>
      </div>
    </div>
  );
};

export const TutorialOpeningBillboard: React.FC<{
  durationInFrames?: number;
}> = ({ durationInFrames = 90 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(12, durationInFrames - 12), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const opacity = Math.min(fadeIn, fadeOut);

  const rulePop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 18, stiffness: 130 },
  });
  const eyebrowPop = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const titlePop = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  const push = interpolate(frame, [0, durationInFrames], [0.985, 1.035], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const auraAlpha = 0.16 + Math.sin(frame * 0.06) * 0.03;
  const ruleW = interpolate(rulePop, [0, 1], [0, 230]);

  return (
    <div style={{ position: 'absolute', inset: 0, opacity, backgroundColor: '#0A0B0E' }}>
      <StageBackdrop>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(circle 540px at 50% 42%, rgba(229, 184, 92, ${auraAlpha}), transparent 72%)`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${push})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 80px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginBottom: 34 }}>
            <div
              style={{
                width: ruleW,
                height: 2,
                background: 'linear-gradient(90deg, transparent 0%, rgba(229, 184, 92, 0.85) 100%)',
                borderRadius: 999,
              }}
            />

            <AnimatedSystemLogoBadge theme="obsidian" />

            <div
              style={{
                width: ruleW,
                height: 2,
                background: 'linear-gradient(90deg, rgba(229, 184, 92, 0.85) 0%, transparent 100%)',
                borderRadius: 999,
              }}
            />
          </div>

          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: '0.38em',
              textTransform: 'uppercase',
              color: COLORS.gold,
              marginBottom: 18,
              opacity: eyebrowPop,
              transform: `translateY(${interpolate(eyebrowPop, [0, 1], [12, 0])}px)`,
            }}
          >
            HOW IT WORKS
          </div>

          <div
            style={{
              fontFamily: FONTS.tech,
              fontSize: 62,
              fontWeight: 800,
              letterSpacing: '0.04em',
              textAlign: 'center',
              lineHeight: 1.15,
              opacity: titlePop,
              transform: `translateY(${interpolate(titlePop, [0, 1], [16, 0])}px)`,
            }}
          >
            <span style={{ color: '#FFFFFF' }}>APG Daily Progress </span>
            <span style={{ color: COLORS.gold }}>Report System</span>
          </div>
        </div>
      </StageBackdrop>
    </div>
  );
};

export const UnifiedClosingBillboard: React.FC<{
  durationInFrames: number;
  variant?: 'editorial' | 'obsidian';
  taglineFrames?: [number, number, number];
  creditsFrame?: number;
  milestonePills?: ReadonlyArray<ClosingMilestonePill>;
  pillsExitFrame?: number;
}> = ({
  durationInFrames,
  variant = 'obsidian',
  taglineFrames = [42, 72, 106],
  creditsFrame = 122,
  milestonePills,
  pillsExitFrame = 362,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(20, durationInFrames - 18), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const opacity = Math.min(fadeIn, fadeOut);

  const cameraScale = interpolate(frame, [0, durationInFrames], [0.985, 1.035], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ambientPulse = 0.14 + Math.sin(frame * 0.04) * 0.035;

  const logoPop = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 16, stiffness: 125 },
  });
  const titlePop = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const rulePop = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 18, stiffness: 135 },
  });

  const tag1 = spring({
    frame: Math.max(0, frame - taglineFrames[0]),
    fps,
    config: { damping: 16, stiffness: 145 },
  });
  const tag2 = spring({
    frame: Math.max(0, frame - taglineFrames[1]),
    fps,
    config: { damping: 16, stiffness: 145 },
  });
  const tag3 = spring({
    frame: Math.max(0, frame - taglineFrames[2]),
    fps,
    config: { damping: 15, stiffness: 150 },
  });

  const creditsPop = spring({
    frame: Math.max(0, frame - creditsFrame),
    fps,
    config: { damping: 18, stiffness: 125 },
  });

  const hasPills = Boolean(milestonePills && milestonePills.length > 0);
  const pillsExitOpacity = hasPills
    ? interpolate(frame, [pillsExitFrame - 12, pillsExitFrame + 10], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const pillsExitTranslate = hasPills
    ? interpolate(frame, [pillsExitFrame - 12, pillsExitFrame + 10], [0, -14], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const showPills = hasPills && frame < pillsExitFrame + 12;
  const showTagline = !hasPills || frame >= taglineFrames[0] - 4;

  const isEditorial = variant === 'editorial';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity,
        backgroundColor: isEditorial ? '#FAF7F0' : '#0A0B0E',
        padding: isEditorial ? 24 : 0,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: isEditorial ? 28 : 0,
          overflow: 'hidden',
          border: isEditorial ? '1.5px solid rgba(178, 132, 44, 0.45)' : 'none',
          boxShadow: isEditorial ? '0 28px 80px rgba(17, 19, 24, 0.28)' : 'none',
        }}
      >
        <StageBackdrop>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `radial-gradient(circle 660px at 50% 44%, rgba(229, 184, 92, ${ambientPulse}), transparent 72%)`,
              pointerEvents: 'none',
            }}
          />

          {CLOSING_PARTICLES.map((orb) => {
            const y = ((orb.baseY - frame * orb.speedY) % 1140 + 1140) % 1140 - 80;
            const x = orb.baseX + Math.sin(frame * 0.016 + orb.phase) * orb.driftAmp;
            return (
              <div
                key={orb.id}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: orb.size,
                  height: orb.size,
                  borderRadius: 999,
                  background: `radial-gradient(circle, rgba(229, 184, 92, ${orb.alpha}) 0%, rgba(229, 184, 92, 0.015) 48%, transparent 74%)`,
                  pointerEvents: 'none',
                }}
              />
            );
          })}

          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: `scale(${cameraScale})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 80px',
            }}
          >
            <div
              style={{
                position: 'relative',
                width: 178,
                height: 178,
                borderRadius: 999,
                overflow: 'hidden',
                border: '2.5px solid rgba(229, 184, 92, 0.92)',
                boxShadow:
                  '0 28px 80px rgba(229, 184, 92, 0.34), 0 0 0 10px rgba(229, 184, 92, 0.11)',
                background: 'radial-gradient(circle at 42% 32%, #23252F 0%, #101116 74%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 20,
                marginBottom: 28,
                opacity: logoPop,
                transform: `scale(${interpolate(logoPop, [0, 1], [0.82, 1])})`,
              }}
            >
              <img
                src={staticFile('alpha-logo.png')}
                alt="Alpha Premier Group"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 6px 18px rgba(0, 0, 0, 0.65))',
                }}
              />
              <SpecularSweep period={90} strength={0.32} />
            </div>

            <div
              style={{
                fontFamily: FONTS.tech,
                fontSize: 58,
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                marginBottom: 18,
                opacity: titlePop,
                transform: `translateY(${interpolate(titlePop, [0, 1], [18, 0])}px)`,
              }}
            >
              <span style={{ color: COLORS.gold }}>APG</span>
              <span style={{ color: '#FFFFFF' }}>DAILY PROGRESS REPORT</span>
            </div>

            <div
              style={{
                width: interpolate(rulePop, [0, 1], [0, 560]),
                height: 3,
                background: GOLD_GRADIENT,
                borderRadius: 999,
                marginBottom: 28,
              }}
            />

            <div
              style={{
                position: 'relative',
                minHeight: 112,
                width: '100%',
                maxWidth: 1620,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 28,
              }}
            >
              {showPills && milestonePills && (
                <div
                  style={{
                    position: 'absolute',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: 14,
                    opacity: pillsExitOpacity,
                    transform: `translateY(${pillsExitTranslate}px)`,
                  }}
                >
                  {milestonePills.map((m) => {
                    const p = spring({
                      frame: Math.max(0, frame - m.cue),
                      fps,
                      config: { damping: 16, stiffness: 145 },
                    });
                    const isSpokenActive = frame >= m.cue && frame < m.cue + 56;
                    return (
                      <div
                        key={m.label}
                        style={{
                          opacity: p,
                          transform: `translateY(${interpolate(p, [0, 1], [16, 0])}px) scale(${interpolate(
                            p,
                            [0, 1],
                            [0.84, isSpokenActive ? 1.06 : 1]
                          )})`,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '11px 20px',
                          borderRadius: 999,
                          backgroundColor: isSpokenActive ? '#1C1D24' : '#131419',
                          border: isSpokenActive
                            ? `2px solid ${COLORS.gold}`
                            : '1.5px solid rgba(229, 184, 92, 0.55)',
                          boxShadow: isSpokenActive
                            ? '0 0 32px rgba(229, 184, 92, 0.38), 0 12px 30px rgba(0,0,0,0.6)'
                            : '0 10px 26px rgba(0,0,0,0.5)',
                        }}
                      >
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 999,
                            background: GOLD_GRADIENT,
                            color: '#09090B',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {m.icon}
                        </div>
                        <span
                          style={{
                            fontFamily: FONTS.display,
                            fontSize: 18,
                            fontWeight: 700,
                            color: isSpokenActive ? '#FFFFFF' : COLORS.goldLight,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {m.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {showTagline && (
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 36,
                    fontWeight: 600,
                    color: '#F4F4F6',
                    letterSpacing: '0.02em',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <span
                    style={{
                      opacity: tag1,
                      transform: `translateY(${interpolate(tag1, [0, 1], [14, 0])}px)`,
                    }}
                  >
                    Every intern.
                  </span>
                  <span
                    style={{
                      opacity: tag2,
                      transform: `translateY(${interpolate(tag2, [0, 1], [14, 0])}px)`,
                    }}
                  >
                    Every milestone.
                  </span>
                  <span
                    style={{
                      opacity: tag3,
                      transform: `translateY(${interpolate(tag3, [0, 1], [14, 0])}px) scale(${interpolate(
                        tag3,
                        [0, 1],
                        [0.92, 1.05]
                      )})`,
                      color: COLORS.gold,
                      fontWeight: 800,
                      textShadow: '0 0 26px rgba(229, 184, 92, 0.38)',
                    }}
                  >
                    One place.
                  </span>
                </div>
              )}
            </div>

            <div
              style={{
                opacity: creditsPop,
                transform: `translateY(${interpolate(creditsPop, [0, 1], [12, 0])}px)`,
                padding: '12px 30px',
                borderRadius: 999,
                backgroundColor: 'rgba(19, 20, 26, 0.92)',
                border: '1px solid rgba(229, 184, 92, 0.42)',
                boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
                fontFamily: FONTS.sans,
                fontSize: 16,
                color: COLORS.textSecondary,
                letterSpacing: '0.025em',
                whiteSpace: 'nowrap',
              }}
            >
              Designed & Developed by{' '}
              <strong style={{ color: COLORS.goldLight, fontWeight: 700 }}>
                Kizziah Ishi C. De Guerto
              </strong>{' '}
              • For Alpha Premier Group of Companies
            </div>
          </div>
        </StageBackdrop>
      </div>
    </div>
  );
};
