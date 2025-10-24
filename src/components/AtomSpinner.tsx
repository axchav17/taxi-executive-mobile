/* eslint-disable react-native/no-inline-styles */
import React, { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Ellipse } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';

interface AtomSpinnerProps {
  size?: number;
  color?: string;
  duration?: number;
  strokeWidth?: number;
}

export default function AtomSpinner({
  size = 90,
  color = '#E53935',
  duration = 2500,
  strokeWidth = 1.6,
}: AtomSpinnerProps) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(withTiming(1, { duration }), -1);
  }, [duration, rotation]);

  // Animación para cada órbita
  const makeOrbitStyle = (offset: number) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useAnimatedStyle(() => {
      const rotate = interpolate(
        rotation.value,
        [0, 1],
        [offset, offset + 360],
      );
      return { transform: [{ rotate: `${rotate}deg` }] };
    });

  const orbit1 = makeOrbitStyle(0);
  const orbit2 = makeOrbitStyle(120);
  const orbit3 = makeOrbitStyle(240);

  return (
    <View
      style={{
        width: size,
        height: size,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {[orbit1, orbit2, orbit3].map((style, i) => (
        <Animated.View
          key={i}
          style={[
            {
              position: 'absolute',
              transform: [
                { perspective: 1000 },
                { rotateX: `${i === 0 ? 60 : i === 1 ? 120 : 90}deg` },
              ],
            },
            style,
          ]}
        >
          <Svg width={size} height={size}>
            <Ellipse
              cx={size / 2}
              cy={size / 2}
              rx={size / 2 - 4}
              ry={size / 3}
              stroke={color}
              strokeWidth={strokeWidth}
              strokeOpacity={0.9}
              fill="none"
            />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}
