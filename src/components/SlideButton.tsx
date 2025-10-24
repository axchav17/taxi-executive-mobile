/* eslint-disable react-native/no-inline-styles */
import React, { useRef, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  Easing,
} from 'react-native';

const { width } = Dimensions.get('window');
const SLIDE_WIDTH = width * 0.8;
const CIRCLE_SIZE = 60;

export default function SlideButton({
  text = 'Desliza para continuar',
  backgroundColor = '#00AEEF',
  successColor = '#00B050',
  disabled = false,
  onSlideComplete,
}: {
  text?: string;
  backgroundColor?: string;
  successColor?: string;
  disabled?: boolean;
  onSlideComplete?: () => void;
}) {
  const translateX = useRef(new Animated.Value(0)).current;
  const [completed, setCompleted] = useState(false);

  const resetSlider = React.useCallback(() => {
    Animated.timing(translateX, {
      toValue: 0,
      duration: 300,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setCompleted(false);
    });
  }, [translateX]);

  // ✅ PanResponder actualizado con dependencias dinámicas
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabled && !completed,
        onMoveShouldSetPanResponder: () => !disabled && !completed,

        onPanResponderMove: (_, gesture) => {
          if (disabled || completed) return;
          const newX = Math.min(
            Math.max(0, gesture.dx),
            SLIDE_WIDTH - CIRCLE_SIZE,
          );
          translateX.setValue(newX);
        },

        onPanResponderRelease: (_, gesture) => {
          if (disabled || completed) return;

          if (gesture.dx > SLIDE_WIDTH - CIRCLE_SIZE - 20) {
            Animated.timing(translateX, {
              toValue: SLIDE_WIDTH - CIRCLE_SIZE,
              duration: 200,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }).start(() => {
              setCompleted(true);
              onSlideComplete?.();

              // Reinicia automáticamente después de un corto delay
              setTimeout(() => resetSlider(), 900);
            });
          } else {
            resetSlider();
          }
        },
      }),
    [completed, disabled, onSlideComplete, resetSlider, translateX],
  );

  const progress = translateX.interpolate({
    inputRange: [0, SLIDE_WIDTH - CIRCLE_SIZE],
    outputRange: [0, 1],
  });

  const styles = StyleSheet.create({
    container: {
      height: CIRCLE_SIZE,
      width: SLIDE_WIDTH,
      backgroundColor: disabled ? '#BFBFBF' : backgroundColor,
      borderRadius: CIRCLE_SIZE / 2,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      overflow: 'hidden',
      opacity: disabled ? 0.6 : 1,
    },
    progressFill: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: successColor,
      transformOrigin: 'left center',
    },
    text: {
      color: 'white',
      fontWeight: 'bold',
      position: 'absolute',
      alignSelf: 'center',
      fontSize: 18,
      textAlign: 'center',
    },
    circle: {
      position: 'absolute',
      left: 0,
      width: CIRCLE_SIZE,
      height: CIRCLE_SIZE,
      borderRadius: CIRCLE_SIZE / 2,
      backgroundColor: 'white',
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
    },
    arrow: {
      fontSize: 22,
      color: completed ? successColor : backgroundColor,
      fontWeight: 'bold',
    },
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.progressFill,
          {
            transform: [{ scaleX: progress }],
            opacity: completed ? 0.8 : 0.3,
          },
        ]}
      />
      <Text style={styles.text}>{completed ? '¡Completado!' : text}</Text>
      <Animated.View
        {...panResponder.panHandlers}
        style={[styles.circle, { transform: [{ translateX }] }]}
      >
        <Text style={styles.arrow}>{completed ? '✓' : '➝'}</Text>
      </Animated.View>
    </View>
  );
}
