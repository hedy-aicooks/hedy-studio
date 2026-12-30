import React from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';

export type Caption = {start: number; end: number; text: string};
export type HedyProps = {captions: Caption[]; voice: string};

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

const Backdrop: React.FC<{accent?: string}> = ({accent = C.cyan}) => {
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

const CaptionBar: React.FC<{captions: Caption[]}> = ({captions}) => {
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
        backgroundColor: 'rgba(6,14,26,0.86)',
        border: `1px solid ${C.line}`,
        borderRadius: 12,
        padding: '10px 20px',
        color: C.white,
        fontSize: 22,
        fontWeight: 500,
        lineHeight: 1.35,
        textAlign: 'center',
        maxWidth: 900,
      }}>{active.text}</div>
    </div>
  );
};

const Intro: React.FC<{vertical: boolean}> = ({vertical}) => {
  const frame = useCurrentFrame();
  const s = pop(frame, 4);
  const sub = pop(frame, 18);
  return (
    <AbsoluteFill style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      opacity: fade(frame, 12, 88, 90),
    }}>
      <div style={{
        fontSize: vertical ? 96 : 120, fontWeight: 800, letterSpacing: 14,
        color: C.white, transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + s * 0.1})`,
        opacity: s,
      }}>HEDY</div>
      <div style={{
        width: 120 * sub, height: 5, backgroundColor: C.red, marginTop: 18, borderRadius: 3,
      }} />
      <div style={{
        marginTop: 24, fontSize: vertical ? 26 : 30, letterSpacing: 4,
        color: C.cyan, fontWeight: 600, opacity: sub,
      }}>DRIVES BUILT AROUND YOUR MACHINE</div>
      <div style={{
        marginTop: 14, fontSize: 18, color: C.muted, opacity: sub,
      }}>OEM ENGINEERING · ISO 9001 · SINCE 1997</div>
    </AbsoluteFill>
  );
};

const SpecChip: React.FC<{label: string; value: string; delay: number; vertical: boolean}> =
  ({label, value, delay, vertical}) => {
    const frame = useCurrentFrame();
    const p = pop(frame, delay);
    return (
      <div style={{
        backgroundColor: C.panel2, border: `1px solid ${C.cyan}55`,
        borderRadius: 12, padding: vertical ? '9px 10px' : '14px 20px',
        boxSizing: 'border-box',
        transform: `translateY(${(1 - p) * 24}px)`, opacity: p, minWidth: vertical ? 132 : 180,
      }}>
        <div style={{fontSize: vertical ? 10 : 12, color: C.muted, letterSpacing: 1, textTransform: 'uppercase'}}>{label}</div>
        <div style={{fontSize: vertical ? 20 : 28, fontWeight: 700, color: C.white, marginTop: 4}}>{value}</div>
      </div>
    );
  };

const DriveScene: React.FC<{vertical: boolean}> = ({vertical}) => {
  const frame = useCurrentFrame();
  const s = pop(frame, 2);
  const title = pop(frame, 10);
  return (
    <AbsoluteFill style={{
      padding: vertical ? '70px 40px 150px' : '48px 64px 110px',
      opacity: fade(frame, 10, 196, 210),
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{
        fontSize: 14, color: C.cyan, letterSpacing: 3, fontWeight: 700,
        opacity: title, transform: `translateY(${(1 - title) * 16}px)`,
      }}>01 / VECTOR DRIVE PLATFORM</div>
      <div style={{
        fontSize: vertical ? 44 : 52, fontWeight: 750, color: C.white, marginTop: 8,
        opacity: title, transform: `translateY(${(1 - title) * 16}px)`,
      }}>HD700 · HD710 · HD300</div>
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
          background: `radial-gradient(circle at 50% 45%, ${C.cyan}1f 0%, transparent 60%)`,
        }} />
        <Img src={staticFile('drive-family.png')} style={{
          width: '92%', height: '88%', objectFit: 'contain',
          filter: 'drop-shadow(0 24px 32px rgba(0,0,0,0.55))',
        }} />
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 18, justifyContent: 'center',
      }}>
        <SpecChip label="Power range" value="0.4–400 kW" delay={26} vertical={vertical} />
        <SpecChip label="Starting torque" value="0.5 Hz / 100%" delay={38} vertical={vertical} />
        <SpecChip label="Certification" value="UL / CE" delay={50} vertical={vertical} />
        <SpecChip label="Quality" value="ISO 9001" delay={62} vertical={vertical} />
      </div>
    </AbsoluteFill>
  );
};

const DckvScene: React.FC<{vertical: boolean}> = ({vertical}) => {
  const frame = useCurrentFrame();
  const s = pop(frame, 2);
  const title = pop(frame, 10);
  const metrics = [
    {label: 'Exhaust fan electricity', value: '50–80%', delay: 26},
    {label: 'CVC lab-tested saving', value: '54.13%', delay: 40},
    {label: 'Typical payback', value: '12–24 mo', delay: 54},
  ];
  return (
    <AbsoluteFill style={{
      padding: vertical ? '70px 40px 150px' : '48px 64px 110px',
      opacity: fade(frame, 10, 196, 210),
      display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 28,
      alignItems: 'stretch',
    }}>
      <div style={{
        flex: vertical ? 1.1 : 1.2,
        borderRadius: 20, overflow: 'hidden', border: `1px solid ${C.line}`,
        transform: `scale(${0.95 + s * 0.05})`, opacity: s,
      }}>
        <Img src={staticFile('dckv-cabinet.jpg')} style={{
          width: '100%', height: '100%', objectFit: 'cover',
        }} />
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{
          fontSize: 14, color: C.cyan, letterSpacing: 3, fontWeight: 700,
          opacity: title, transform: `translateY(${(1 - title) * 16}px)`,
        }}>02 / DEMAND-CONTROLLED VENTILATION</div>
        <div style={{
          fontSize: vertical ? 38 : 44, fontWeight: 750, color: C.white, marginTop: 8,
          opacity: title, transform: `translateY(${(1 - title) * 16}px)`,
        }}>AICOOKS DCKV</div>
        <div style={{
          fontSize: vertical ? 18 : 20, color: C.muted, marginTop: 8, lineHeight: 1.5,
          opacity: title,
        }}>Sensors, smart control and VFDs cut fan power without losing capture.</div>
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22,
        }}>
          {metrics.map((m) => {
            const p = pop(frame, m.delay);
            return (
              <div key={m.label} style={{
                backgroundColor: C.panel2, borderLeft: `4px solid ${C.cyan}`,
                borderRadius: 10, padding: '12px 18px',
                transform: `translateX(${(1 - p) * 30}px)`, opacity: p,
              }}>
                <div style={{fontSize: vertical ? 32 : 36, fontWeight: 800, color: C.cyan}}>{m.value}</div>
                <div style={{fontSize: 14, color: C.muted}}>{m.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const INDUSTRIES = [
  'Cold storage', 'Solar pumping', 'Rice milling', 'Water supply',
  'Textile', 'Dyeing', 'Coatings', 'Mixing', 'Extrusion', 'Conveying',
  'Aquaculture', 'Hotels & resorts', 'Restaurants & chains', 'Education', 'Healthcare', 'Retail',
];

const IndustriesScene: React.FC<{vertical: boolean}> = ({vertical}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{
      padding: vertical ? '70px 40px 150px' : '48px 64px 110px',
      opacity: fade(frame, 10, 106, 120),
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{fontSize: 14, color: C.cyan, letterSpacing: 3, fontWeight: 700}}>03 / PROVEN IN THE FIELD</div>
      <div style={{fontSize: vertical ? 42 : 48, fontWeight: 750, color: C.white, marginTop: 8}}>
        16 industries. 42 documented cases.
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 28, alignContent: 'center', flex: 1,
      }}>
        {INDUSTRIES.map((name, i) => {
          const p = pop(frame, 6 + i * 2);
          return (
            <div key={name} style={{
              backgroundColor: i % 4 === 0 ? `${C.cyan}22` : C.panel2,
              border: `1px solid ${C.line}`, borderRadius: 10,
              padding: vertical ? '10px 14px' : '12px 18px',
              fontSize: vertical ? 17 : 19, color: C.white, fontWeight: 500,
              transform: `translateY(${(1 - p) * 18}px)`, opacity: p,
            }}>{name}</div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{vertical: boolean}> = ({vertical}) => {
  const frame = useCurrentFrame();
  const s = pop(frame, 4);
  return (
    <AbsoluteFill style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      opacity: fade(frame, 10, 84, 90),
      textAlign: 'center', padding: '40px',
    }}>
      <div style={{fontSize: vertical ? 46 : 56, fontWeight: 800, color: C.white, opacity: s}}>
        Tell us your machine.
      </div>
      <div style={{fontSize: vertical ? 26 : 30, color: C.cyan, marginTop: 12, opacity: s}}>
        Get an engineering proposal.
      </div>
      <div style={{width: 110 * s, height: 5, backgroundColor: C.red, marginTop: 26, borderRadius: 3}} />
      <div style={{
        marginTop: 32, fontSize: vertical ? 19 : 22, color: C.muted, lineHeight: 2, opacity: s,
      }}>
        heddrives.com · aicooks-dckv.com · hedycomputer.com
      </div>
    </AbsoluteFill>
  );
};

export const HedyProduct: React.FC<HedyProps> = ({captions, voice}) => {
  const {width, height} = useVideoConfig();
  const vertical = height > width;
  return (
    <AbsoluteFill style={{fontFamily: '"Segoe UI", Arial, sans-serif', color: C.white}}>
      <Backdrop />
      <Audio src={staticFile(voice)} />
      <Sequence from={0} durationInFrames={90}><Intro vertical={vertical} /></Sequence>
      <Sequence from={90} durationInFrames={210}><DriveScene vertical={vertical} /></Sequence>
      <Sequence from={300} durationInFrames={210}><DckvScene vertical={vertical} /></Sequence>
      <Sequence from={510} durationInFrames={120}><IndustriesScene vertical={vertical} /></Sequence>
      <Sequence from={630} durationInFrames={90}><Outro vertical={vertical} /></Sequence>
      <CaptionBar captions={captions} />
    </AbsoluteFill>
  );
};
