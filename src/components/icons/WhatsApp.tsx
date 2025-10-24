import * as React from 'react';
import Svg, { SvgProps, Path } from 'react-native-svg';

const Whatsapp = (props: SvgProps) => (
  <Svg width={24} height={24} fill="none" viewBox="0 0 26 34" {...props}>
    <Path
      fill="#fff"
      d="M25.582 4.418A14.883 14.883 0 0 0 1.74 21.635L.161 29.301a.567.567 0 0 0 .09.445.576.576 0 0 0 .61.237l7.515-1.78A14.88 14.88 0 0 0 25.582 4.417Zm-2.343 18.698a11.657 11.657 0 0 1-13.423 2.182l-1.048-.518-4.606 1.09.014-.057.954-4.636-.513-1.012a11.651 11.651 0 1 1 18.622 2.951Z"
    />
    <Path
      fill="#fff"
      d="M22.83 19.716c-.564.889-1.456 1.977-2.577 2.247-1.964.475-4.978.017-8.728-3.48l-.046-.04"
    />
  </Svg>
);
export default Whatsapp;
