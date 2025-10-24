import * as React from 'react';
import Svg, { SvgProps, Path } from 'react-native-svg';

const LocationGPS = (props: SvgProps) => (
  <Svg width={24} height={24} viewBox="0 0 18 18" fill="none" {...props}>
    <Path
      fill={props.color || '#EA243C'}
      d="M11.875 18.75h-.044a.625.625 0 0 1-.562-.481l-1.788-7.75-7.75-1.769a.625.625 0 0 1-.081-1.187l16.213-6.238a.625.625 0 0 1 .812.813L12.456 18.35a.626.626 0 0 1-.581.4ZM4.013 7.975l6.13 1.4a.624.624 0 0 1 .463.463l1.419 6.13 5-12.993-13.012 5Z"
    />
  </Svg>
);
export default LocationGPS;
