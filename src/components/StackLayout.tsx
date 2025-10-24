/* eslint-disable react-native/no-inline-styles */
import React, { useRef, useEffect } from 'react';
import {
  Animated,
  StyleSheet,
  Platform,
  Easing,
  Pressable,
  View,
  TouchableOpacity,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ChevronLeft, Plus } from 'lucide-react-native';
import Text from './Text';
import { NavigationProp } from './services/ServiceCard';

const FIXED_HEADER_HEIGHT = 70;
const SCROLL_THRESHOLD = 50;

export default function StackLayout({
  title = 'Detalle del Servicio',
  children,
  headerComponent,
}: {
  title?: string;
  children: React.ReactNode;
  headerComponent?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const scrollY = useRef(new Animated.Value(0)).current;
  const collapseProgress = useRef(new Animated.Value(0)).current;
  const route = useRoute();

  const TOTAL_HEADER_HEIGHT =
    insets.top + FIXED_HEADER_HEIGHT + (headerComponent ? 56 : 0);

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

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    headerFixed: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 16,
      height: TOTAL_HEADER_HEIGHT,
      zIndex: 1001,
      backgroundColor: '#171A20',
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
    },
    headerTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      fontSize: 18,
      textAlign: 'center',
      flex: 1,
      marginTop: 2.5,
      color: '#FFFFFF',
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <Animated.View
        style={[
          styles.headerFixed,
          {
            paddingTop: insets.top + 12,
            height:
              insets.top + FIXED_HEADER_HEIGHT + (headerComponent ? 56 : 0),
            ...Platform.select({
              android: { elevation: 4 },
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
        <View style={styles.headerTopRow}>
          <Pressable onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} strokeWidth={3} color="#FFFFFF" />
          </Pressable>

          <Text style={styles.title} weight="extrabold">
            {title}
          </Text>

          {route.name === 'newService' ? (
            <TouchableOpacity
              style={{
                backgroundColor: '#EA243C',
                width: 30,
                height: 30,
                borderRadius: 30,
                justifyContent: 'center',
                alignItems: 'center',
                elevation: 5,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
              }}
              onPress={() => navigation.navigate('newClient')}
            >
              <Plus size={24} color="white" />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 24 }} />
          )}
        </View>

        {headerComponent && (
          <View style={{ marginTop: 12 }}>{headerComponent}</View>
        )}
      </Animated.View>

      <Animated.ScrollView
        contentContainerStyle={{
          paddingTop: TOTAL_HEADER_HEIGHT + 16,
          paddingHorizontal: 16,
          flexDirection: 'column',
          gap: 16,
          paddingBottom: 64,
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
