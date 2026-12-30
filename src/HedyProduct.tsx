import React from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';

export type Caption = {start: number; end: number; text: string};
export type Spec = {label: string; value: string};
export type Product = {
  id: string;
  brand: string;
  domain: string;
  url: string;
  image: string;
  accent: string;
  eyebrow: string;
  headline: string;
  subline: string;
  specs: Spec[];
  metrics: Spec[];
  industries: string[];
  cta: string;
  sites: string;
  hashtags: string[];
};
export type HedyProps = {
  captions: Caption[];
  voice: string;
  voiceDuration: number;
  product: Product;
};

const C = {
  bg: '#08111F',
  panel: '#122036',
  panel2: '#182B45',
  cyan: '#38BDF8',
  red: '#E11D48',
  white: '#F8FAFC',
  muted: '#94A3B8',
  line: 'rgba(148,163,184,0.16)',
};

const fade = (frame: number, inEnd = 14, outStart = 26, total = 120) =>
  interpolate(frame, [0, inEnd, outStart - 14, outStart], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

const pop = (frame: number, delay = 0, fps = 30) =>
  spring({frame: Math.max(0, frame - delay), fps, config: {damping: 14, stiffness: 110, mass: 0.7}});

const Backdrop: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  const shift = (frame * 0.4) % 80;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg, overflow: 'hidden'}}>
      <div style={{
        position: 'absolute', inset: -80,
        backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
        backgroundSize: '80px 80px',
        transform: `translateY(${shift}px)`,
        opacity: 0.45,
      }} />
      <div style={{
        position: 'absolute', width: 900, height: 900, right: -260, top: -320,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${accent}22 0%, transparent 65%)`,
      }} />
      <div style={{
        position: 'absolute', left: 0, top: 0, width: 8, height: '100%', backgroundColor: C.red,
      }} />
    </AbsoluteFill>
  );
};

const CaptionBar: React.FC<{captions: Caption[]; vertical: boolean}> = ({captions, vertical}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const active = captions.find((c) => t >= c.start && t <= c.end);
  if (!active) return null;
  return (
    <div style={{
      position: 'absolute', left: '6%', right: '6%', bottom: '5%',
      display: 'flex', justifyContent: 'center',
    }}>
      <div style={{
        backgroundColor: 'rgba(6,14,26,0.88)',
        border: `1px solid ${C.line}`,
        borderRadius: 12,
        padding: vertical ? '9px 14px' : '10px 20px',
        color: C.white,
        fontSize: vertical ? 20 : 22,
        fontWeight: 500,
        lineHeight: 1.35,
        textAlign: 'center',
        maxWidth: 900,
      }}>{active.text}</div>
    </div>
  );
};

const Intro: React.FC<{vertical: boolean; brand: string; tagline: string; scale: number}> =
  ({vertical, brand, tagline, scale}) => {
    const frame = useCurrentFrame();
    const s = pop(frame, 4);
    const sub = pop(frame, 18);
    return (
      <AbsoluteFill style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        opacity: fade(frame, 12, 88 * scale, 90 * scale),
        textAlign: 'center', padding: 30,
      }}>
        <div style={{
          fontSize: vertical ? 92 : 116, fontWeight: 800, letterSpacing: 10,
          color: C.white, transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + s * 0.1})`,
          opacity: s,
        }}>{brand.toUpperCase()}</div>
        <div style={{
          width: 120 * sub, height: 5, backgroundColor: C.red, marginTop: 18, borderRadius: 3,
        }} />
        <div style={{
          marginTop: 24, fontSize: vertical ? 22 : 28, letterSpacing: 3,
          color: C.cyan, fontWeight: 600, opacity: sub,
        }}>{tagline}</div>
        <div style={{
          marginTop: 14, fontSize: 18, color: C.muted, opacity: sub,
        }}>OEM ENGINEERING · ISO 9001 · GUANGZHOU</div>
      </AbsoluteFill>
    );
  };

const SpecChip: React.FC<{label: string; value: string; delay: number; vertical: boolean; accent: string}> =
  ({label, value, delay, vertical, accent}) => {
    const frame = useCurrentFrame();
    const p = pop(frame, delay);
    return (
      <div style={{
        backgroundColor: C.panel2, border: `1px solid ${accent}55`,
        borderRadius: 12, padding: vertical ? '9px 10px' : '14px 20px',
        boxSizing: 'border-box',
        transform: `translateY(${(1 - p) * 24}px)`, opacity: p, minWidth: vertical ? 132 : 175,
      }}>
        <div style={{fontSize: vertical ? 10 : 12, color: C.muted, letterSpacing: 1, textTransform: 'uppercase'}}>{label}</div>
        <div style={{fontSize: vertical ? 20 : 26, fontWeight: 700, color: C.white, marginTop: 4}}>{value}</div>
      </div>
    );
  };

const ProductScene: React.FC<{vertical: boolean; product: Product; scale: number}> =
  ({vertical, product, scale}) => {
    const frame = useCurrentFrame();
    const s = pop(frame, 2);
    const title = pop(frame, 10);
    return (
      <AbsoluteFill style={{
        padding: vertical ? '70px 40px 150px' : '48px 64px 110px',
        opacity: fade(frame, 10, 196 * scale, 210 * scale),
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{
          fontSize: 14, color: product.accent, letterSpacing: 3, fontWeight: 700,
          opacity: title, transform: `translateY(${(1 - title) * 16}px)`,
        }}>{product.eyebrow}</div>
        <div style={{
          fontSize: vertical ? 40 : 50, fontWeight: 750, color: C.white, marginTop: 8,
          opacity: title, transform: `translateY(${(1 - title) * 16}px)`,
        }}>{product.headline}</div>
        <div style={{
          flex: 1, marginTop: vertical ? 30 : 18,
          borderRadius: 20, backgroundColor: C.panel,
          border: `1px solid ${C.line}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden', position: 'relative',
          transform: `scale(${0.94 + s * 0.06})`, opacity: s,
        }}>
          <div style={{
            position: 'absolute', inset: 0,
            background: `radial-gradient(circle at 50% 45%, ${product.accent}1f 0%, transparent 60%)`,
          }} />
          <Img src={staticFile(product.image)} style={{
            width: '92%', height: '88%', objectFit: 'contain',
            filter: 'drop-shadow(0 24px 32px rgba(0,0,0,0.55))',
          }} />
        </div>
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 18, justifyContent: 'center',
        }}>
          {product.specs.map((sp, i) => (
            <SpecChip key={sp.label} label={sp.label} value={sp.value}
              delay={26 + i * 12} vertical={vertical} accent={product.accent} />
          ))}
        </div>
      </AbsoluteFill>
    );
  };

const MetricsScene: React.FC<{vertical: boolean; product: Product; scale: number}> =
  ({vertical, product, scale}) => {
    const frame = useCurrentFrame();
    const s = pop(frame, 2);
    const title = pop(frame, 10);
    return (
      <AbsoluteFill style={{
        padding: vertical ? '70px 40px 150px' : '48px 64px 110px',
        opacity: fade(frame, 10, 196 * scale, 210 * scale),
        display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 28,
        alignItems: 'stretch',
      }}>
        <div style={{
          flex: vertical ? 1.1 : 1.2,
          borderRadius: 20, overflow: 'hidden', border: `1px solid ${C.line}`,
          transform: `scale(${0.95 + s * 0.05})`, opacity: s,
        }}>
          <Img src={staticFile(product.image)} style={{
            width: '100%', height: '100%', objectFit: 'cover',
          }} />
        </div>
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{
            fontSize: 14, color: product.accent, letterSpacing: 3, fontWeight: 700,
            opacity: title, transform: `translateY(${(1 - title) * 16}px)`,
          }}>PROVEN PERFORMANCE</div>
          <div style={{
            fontSize: vertical ? 36 : 42, fontWeight: 750, color: C.white, marginTop: 8,
            opacity: title, transform: `translateY(${(1 - title) * 16}px)`,
          }}>{product.headline}</div>
          <div style={{
            fontSize: vertical ? 18 : 20, color: C.muted, marginTop: 8, lineHeight: 1.5,
            opacity: title,
          }}>{product.subline}</div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22}}>
            {product.metrics.map((m, i) => {
              const p = pop(frame, 26 + i * 14);
              return (
                <div key={m.label} style={{
                  backgroundColor: C.panel2, borderLeft: `4px solid ${product.accent}`,
                  borderRadius: 10, padding: '12px 18px',
                  transform: `translateX(${(1 - p) * 30}px)`, opacity: p,
                }}>
                  <div style={{fontSize: vertical ? 30 : 34, fontWeight: 800, color: product.accent}}>{m.value}</div>
                  <div style={{fontSize: 14, color: C.muted}}>{m.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    );
  };

const IndustriesScene: React.FC<{vertical: boolean; product: Product; scale: number}> =
  ({vertical, product, scale}) => {
    const frame = useCurrentFrame();
    return (
      <AbsoluteFill style={{
        padding: vertical ? '70px 40px 150px' : '48px 64px 110px',
        opacity: fade(frame, 10, 106 * scale, 120 * scale),
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{fontSize: 14, color: product.accent, letterSpacing: 3, fontWeight: 700}}>APPLICATIONS</div>
        <div style={{fontSize: vertical ? 38 : 46, fontWeight: 750, color: C.white, marginTop: 8}}>
          Built for your industry.
        </div>
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 28, alignContent: 'center', flex: 1,
        }}>
          {product.industries.map((name, i) => {
            const p = pop(frame, 6 + i * 2);
            return (
              <div key={name} style={{
                backgroundColor: i % 4 === 0 ? `${product.accent}22` : C.panel2,
                border: `1px solid ${C.line}`, borderRadius: 10,
                padding: vertical ? '10px 14px' : '12px 18px',
                fontSize: vertical ? 16 : 19, color: C.white, fontWeight: 500,
                transform: `translateY(${(1 - p) * 18}px)`, opacity: p,
              }}>{name}</div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  };

const Outro: React.FC<{vertical: boolean; product: Product; scale: number}> =
  ({vertical, product, scale}) => {
    const frame = useCurrentFrame();
    const s = pop(frame, 4);
    return (
      <AbsoluteFill style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        opacity: fade(frame, 10, 84 * scale, 90 * scale),
        textAlign: 'center', padding: 40,
      }}>
        <div style={{fontSize: vertical ? 40 : 52, fontWeight: 800, color: C.white, opacity: s}}>
          {product.cta}
        </div>
        <div style={{width: 110 * s, height: 5, backgroundColor: C.red, marginTop: 26, borderRadius: 3}} />
        <div style={{
          marginTop: 32, fontSize: vertical ? 18 : 22, color: C.muted, lineHeight: 2, opacity: s,
        }}>{product.sites}</div>
      </AbsoluteFill>
    );
  };

export const HedyProduct: React.FC<HedyProps> = ({captions, voice, product}) => {
  const {width, height, durationInFrames} = useVideoConfig();
  const vertical = height > width;
  const scale = durationInFrames / 720;
  const seq = (base: number, dur: number) => ({
    from: Math.round(base * scale),
    durationInFrames: Math.round(dur * scale),
  });
  return (
    <AbsoluteFill style={{fontFamily: '"Segoe UI", Arial, sans-serif', color: C.white}}>
      <Backdrop accent={product.accent} />
      <Audio src={staticFile(voice)} />
      <Sequence {...seq(0, 90)}>
        <Intro vertical={vertical} brand={product.brand} tagline={product.domain} scale={scale} />
      </Sequence>
      <Sequence {...seq(90, 210)}>
        <ProductScene vertical={vertical} product={product} scale={scale} />
      </Sequence>
      <Sequence {...seq(300, 210)}>
        <MetricsScene vertical={vertical} product={product} scale={scale} />
      </Sequence>
      <Sequence {...seq(510, 120)}>
        <IndustriesScene vertical={vertical} product={product} scale={scale} />
      </Sequence>
      <Sequence {...seq(630, 90)}>
        <Outro vertical={vertical} product={product} scale={scale} />
      </Sequence>
      <CaptionBar captions={captions} vertical={vertical} />
    </AbsoluteFill>
  );
};
