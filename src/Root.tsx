import React from 'react';
import {Composition} from 'remotion';
import {HedyProduct, HedyProps} from './HedyProduct';

const defaultProps: HedyProps = {
  captions: [],
  voice: 'voice.mp3',
};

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
      />
      <Composition
        id="HedyHorizontal"
        component={HedyProduct}
        durationInFrames={720}
        fps={30}
        width={1280}
        height={720}
        defaultProps={defaultProps}
      />
    </>
  );
};
