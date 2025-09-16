/* eslint-disable react-native/no-inline-styles */
import React, { useRef, useEffect } from 'react';
import { Animated, StyleSheet, Platform, Easing, View } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { DefaultTheme, useRoute } from '@react-navigation/native';
import { Menu } from 'lucide-react-native';
import { Avatar } from '@kolking/react-native-avatar';
import Switch from './Switch';
import Text from './Text';
import TabMenu from './TabMenu';

const FIXED_HEADER_HEIGHT = 60;
const COLLAPSIBLE_HEADER_HEIGHT = 72;
const SCROLL_THRESHOLD = 50;

export default function Layout({
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const collapseProgress = useRef(new Animated.Value(0)).current;
  const theme = DefaultTheme;
  const route = useRoute();

  const TOTAL_HEADER_HEIGHT =
    insets.top + FIXED_HEADER_HEIGHT + COLLAPSIBLE_HEADER_HEIGHT;

  useEffect(() => {
    const listenerId = scrollY.addListener(({ value }) => {
      const shouldCollapse = value > SCROLL_THRESHOLD;

      Animated.timing(collapseProgress, {
        toValue: shouldCollapse ? 1 : 0,
        duration: shouldCollapse ? 180 : 120,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start();
    });

    return () => {
      scrollY.removeListener(listenerId);
    };
  }, [scrollY, collapseProgress]);

  const collapsibleTranslate = collapseProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -COLLAPSIBLE_HEADER_HEIGHT],
  });

  const collapsibleOpacity = collapseProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const fixedBorder = collapseProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  });

  const fixedElevation = collapseProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 4],
  });

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    headerFixed: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      zIndex: 1001,
      backgroundColor: theme.colors.card,
    },
    headerCollapsible: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: COLLAPSIBLE_HEADER_HEIGHT,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
      backgroundColor: theme.colors.card,
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <Animated.View
        style={[
          styles.headerFixed,
          {
            paddingTop: insets.top,
            height: insets.top + FIXED_HEADER_HEIGHT,
            borderBottomLeftRadius: fixedBorder,
            borderBottomRightRadius: fixedBorder,
            ...Platform.select({
              android: { elevation: fixedElevation },
              ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: collapseProgress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.2],
                }),
                shadowRadius: 4,
              },
            }),
          },
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Menu size={24} strokeWidth={3} color={theme.colors.text} />
          <Avatar
            source={{
              uri: 'https://static.wikia.nocookie.net/31minutos/images/5/57/JuaninJuanHarryPelicula.webp/revision/latest/scale-to-width/360?cb=20241007021515',
            }}
            email={'email@gmail.com'}
            size={46}
          />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Text
            weight="semibold"
            style={{
              color: true ? '#FB7500' : theme.colors.border,
            }}
          >
            Ocupado
          </Text>
          <Switch
            value={false}
            onChange={val => console.log(val)}
            trackColors={{
              on: '#2BB95A',
              off: '#FB7500',
            }}
          />
          <Text
            weight="semibold"
            style={{ color: !true ? '#2BB95A' : theme.colors.border }}
          >
            Disponible
          </Text>
        </View>
      </Animated.View>

      {route.name === 'services' && (
        <Animated.View
          style={[
            styles.headerCollapsible,
            {
              top: insets.top + FIXED_HEADER_HEIGHT,
              transform: [{ translateY: collapsibleTranslate }],
              opacity: collapsibleOpacity,
              borderBottomLeftRadius: 20,
              borderBottomRightRadius: 20,
              ...Platform.select({
                android: { elevation: 4 },
                ios: {
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                },
              }),
              paddingHorizontal: 16,
            },
          ]}
        >
          <TabMenu />
        </Animated.View>
      )}

      <Animated.ScrollView
        contentContainerStyle={{
          paddingTop: TOTAL_HEADER_HEIGHT,
          paddingHorizontal: 16,
        }}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
      >
        {children}
      </Animated.ScrollView>
    </SafeAreaView>
  );
}
