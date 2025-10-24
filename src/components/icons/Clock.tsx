import * as React from 'react';
import Svg, { SvgProps, G, Path, Defs, ClipPath } from 'react-native-svg';

const Clock = (props: SvgProps) => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" {...props}>
    <G fill={props.color || '#EA243C'} clipPath="url(#a)">
      <Path d="M9 18c4.962 0 9-4.038 9-9s-4.038-9-9-9-9 4.038-9 9 4.038 9 9 9ZM9 1.2c4.302 0 7.8 3.498 7.8 7.8s-3.498 7.8-7.8 7.8S1.2 13.302 1.2 9 4.698 1.2 9 1.2Z" />
      <Path d="M11.625 11.868a.597.597 0 0 0 .843-.093.6.6 0 0 0-.093-.843L9.6 8.712V4.2c0-.33-.27-.6-.6-.6-.33 0-.6.27-.6.6V9c0 .183.084.354.225.468l3 2.4Z" />
    </G>
    <Defs>
      <ClipPath id="a">
        <Path fill="#fff" d="M0 0h18v18H0z" />
      </ClipPath>
    </Defs>
  </Svg>
);
export default Clock;
