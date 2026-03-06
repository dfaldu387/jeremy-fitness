import * as React from "react"
import Svg, { Path } from "react-native-svg"


const CircleBg = (props) => (
    <Svg width="120" height="" viewBox="122 0 130 64" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <Path d="M375 44C375 55.0457 366.046 64 355 64H20C8.95431 64 0 55.0457 0 44V20C0 8.95431 8.9543 0 20 0H128C139.046 0 147.582 9.51738 153.01 19.1374C159.7 30.9942 172.415 39 187 39C201.585 39 214.3 30.9942 220.99 19.1374C226.418 9.51738 234.954 0 246 0H355C366.046 0 375 8.95431 375 20V44Z" fill={props.fill}/>
    </Svg>
)
export default CircleBg;