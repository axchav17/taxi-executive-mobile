import * as React from 'react';
import Svg, { SvgProps, G, Path, Defs, ClipPath } from 'react-native-svg';

const Wheel = (props: SvgProps) => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" {...props}>
    <G clipPath="url(#a)">
      <Path
        fill={props.color || '#EA243C'}
        fillRule="evenodd"
        d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16Zm1.683-2.117a.47.47 0 0 1-.58-.315 3.765 3.765 0 0 1 4.513-4.75.47.47 0 0 1 .345.561 6.127 6.127 0 0 1-4.278 4.504ZM13.77 5.96a.47.47 0 0 1-.53.62 31.384 31.384 0 0 0-1.573-.23A31.028 31.028 0 0 0 8 6.117c-1.215 0-2.46.087-3.665.231a31.33 31.33 0 0 0-1.574.23.47.47 0 0 1-.53-.619 6.12 6.12 0 0 1 11.538 0ZM6.26 13.867a6.128 6.128 0 0 1-4.225-4.502.47.47 0 0 1 .353-.563 3.765 3.765 0 0 1 4.456 4.748.47.47 0 0 1-.584.317Z"
        clipRule="evenodd"
      />
    </G>
    <Defs>
      <ClipPath id="a">
        <Path fill="#fff" d="M0 0h16v16H0z" />
      </ClipPath>
    </Defs>
  </Svg>
);
export default Wheel;
