import React from 'react';
import {Composition} from 'remotion';
import {HedyProduct, HedyProps, Product} from './HedyProduct';

const defaultProduct: Product = {
  id: 'hd700',
  brand: 'HEDY',
  domain: 'hedydrives.com',
  url: 'https://www.hedydrives.com/products-hd700.html',
  image: 'drive-family.png',
  accent: '#38BDF8',
  eyebrow: '01 / VECTOR DRIVE PLATFORM',
  headline: 'HD700 · HD710 · HD300',
  subline: 'Application-engineered AC drives for machine builders.',
  specs: [
    {label: 'Power range', value: '0.4–400 kW'},
    {label: 'Starting torque', value: '0.5 Hz / 100%'},
    {label: 'Certification', value: 'UL / CE'},
    {label: 'Quality', value: 'ISO 9001'},
  ],
  metrics: [
    {label: 'Dual CPU control', value: 'Built-in PID'},
    {label: '16 industries', value: '42 cases'},
    {label: 'OEM customization', value: 'Parameter presets'},
  ],
  industries: ['Cold storage', 'Solar pumping', 'Rice milling', 'Water supply', 'Textile', 'Dyeing',
    'Coatings', 'Mixing', 'Extrusion', 'Conveying', 'Aquaculture', 'Hotels & resorts',
    'Restaurants & chains', 'Education', 'Healthcare', 'Retail'],
  cta: 'Tell us your machine. Get an engineering proposal.',
  sites: 'hedydrives.com · aicooks-dckv.com · hedycomputer.com',
  hashtags: ['#VFD', '#OEM', '#HEDY'],
};

const defaultProps: HedyProps = {
  captions: [],
  voice: 'voice.mp3',
  voiceDuration: 24,
  product: defaultProduct,
};

const calculateMetadata = async ({props}: {props: HedyProps}) => ({
  durationInFrames: Math.max(240, Math.ceil((props.voiceDuration + 1.2) * 30)),
});

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HedyVertical"
        component={HedyProduct}
        durationInFrames={720}
        fps={30}
        width={720}
        height={1280}
        defaultProps={defaultProps}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="HedyHorizontal"
        component={HedyProduct}
        durationInFrames={720}
        fps={30}
        width={1280}
        height={720}
        defaultProps={defaultProps}
        calculateMetadata={calculateMetadata}
      />
    </>
  );
};
