import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

type SwitchProps = {
  value: boolean;
  onChange: (newValue: boolean) => void;
  style?: object;
  duration?: number;
  trackColors?: { on: string; off: string };
  disabled?: boolean;
};

const Switch: React.FC<SwitchProps> = ({
  value,
  onChange,
  style,
  duration = 400,
  trackColors = { on: '#82cab2', off: '#fa7f7c' },
  disabled,
}) => {
  const height = useSharedValue(0);
  const width = useSharedValue(0);
  const animatedValue = useSharedValue(value ? 1 : 0);

  // sincroniza prop con animaciones
  useEffect(() => {
    animatedValue.value = withTiming(value ? 1 : 0, { duration });
  }, [value, duration, animatedValue]);

  const trackAnimatedStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      animatedValue.value,
      [0, 1],
      [trackColors.off, trackColors.on],
    );

    return {
      backgroundColor: color,
      borderRadius: height.value / 2,
    };
  });

  const thumbAnimatedStyle = useAnimatedStyle(() => {
    const moveValue = interpolate(
      animatedValue.value,
      [0, 1],
      [0, width.value - height.value],
    );

    return {
      transform: [{ translateX: moveValue }],
      borderRadius: height.value / 2,
    };
  });

  return (
    <Pressable onPress={() => onChange(!value)} disabled={disabled}>
      <Animated.View
        onLayout={(e: any) => {
          height.value = e.nativeEvent.layout.height;
          width.value = e.nativeEvent.layout.width;
        }}
        style={[styles.track, style, trackAnimatedStyle]}
         
      >
        <Animated.View style={[styles.thumb, thumbAnimatedStyle]} />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  track: {
    alignItems: 'flex-start',
    width: 80,
    height: 40,
    padding: 5,
  },
  thumb: {
    height: '100%',
    aspectRatio: 1,
    backgroundColor: 'white',
  },
});

export default Switch;
