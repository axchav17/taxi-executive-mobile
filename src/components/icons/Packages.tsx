import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const Packages = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    {...props}
  >
    <Path
      fill="#EA243C"
      fillRule="evenodd"
      d="M21.667 22.208c.299 0 .541-.242.541-.541V13c0-.3-.242-.542-.541-.542h-3.792V4.333c0-.299-.243-.541-.542-.541H8.667c-.3 0-.542.242-.542.541v8.125H4.333c-.299 0-.541.243-.541.542v8.667c0 .299.242.541.541.541h17.334ZM9.208 4.875v7.583h7.584V4.875H9.208Zm4.334 8.667v7.583h7.583v-7.583h-7.583Zm-1.084 7.583v-7.583H4.875v7.583h7.583Z"
      clipRule="evenodd"
    />
    <Path
      fill="#EA243C"
      fillRule="evenodd"
      d="M15.167 10.833c0 .3-.243.542-.542.542h-3.25a.542.542 0 0 1 0-1.083h3.25c.299 0 .542.242.542.541ZM19.5 19.5c0 .299-.243.542-.542.542h-3.25a.542.542 0 0 1 0-1.084h3.25c.3 0 .542.243.542.542ZM10.833 19.5c0 .299-.242.542-.541.542h-3.25a.542.542 0 0 1 0-1.084h3.25c.299 0 .541.243.541.542Z"
      clipRule="evenodd"
    />
  </Svg>
)
export default Packages
