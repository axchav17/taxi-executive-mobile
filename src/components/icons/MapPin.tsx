import * as React from 'react';
import Svg, { SvgProps, Path } from 'react-native-svg';

const MapPin = (props: SvgProps) => (
  <Svg width={24} height={24} fill="none" viewBox="0 0 24 24" {...props}>
    <Path
      stroke={props.color || '#EA243C'}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M17 9.056c0 6.266-8 11.636-8 11.636s-8-5.37-8-11.636c0-2.137.843-4.186 2.343-5.696A7.972 7.972 0 0 1 9 1c2.122 0 4.157.849 5.657 2.36A8.085 8.085 0 0 1 17 9.056Z"
    />
    <Path
      stroke={props.color || '#EA243C'}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M9 12.077a3.077 3.077 0 1 0 0-6.154 3.077 3.077 0 0 0 0 6.154Z"
    />
  </Svg>
);
export default MapPin;
