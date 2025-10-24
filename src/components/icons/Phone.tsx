import * as React from 'react';
import Svg, { SvgProps, G, Path, Defs, ClipPath } from 'react-native-svg';
const Phone = (props: SvgProps) => (
  <Svg width={24} height={24} viewBox="0 0 22 22" fill="none" {...props}>
    <G clipPath="url(#a)">
      <Path
        fill="#fff"
        d="m21.401 16.146-3.07-3.07c-1.096-1.097-2.96-.658-3.4.767-.328.987-1.424 1.535-2.411 1.316-2.193-.548-5.154-3.4-5.702-5.702-.329-.987.329-2.083 1.316-2.412 1.425-.439 1.864-2.303.767-3.4L5.831.576c-.877-.767-2.193-.767-2.96 0L.787 2.66c-2.083 2.193.22 8.004 5.373 13.158 5.153 5.153 10.965 7.566 13.158 5.373l2.083-2.084c.768-.877.768-2.193 0-2.96Z"
      />
    </G>
    <Defs>
      <ClipPath id="a">
        <Path fill="#fff" d="M0 0h22v22H0z" />
      </ClipPath>
    </Defs>
  </Svg>
);
export default Phone;
