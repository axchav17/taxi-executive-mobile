/* eslint-disable react-native/no-inline-styles */
import React, { useRef, useEffect, useState, useContext } from 'react';
import {
  Animated,
  StyleSheet,
  Platform,
  Easing,
  View,
  RefreshControl,
  Image,
  TouchableOpacity,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  DefaultTheme,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { LogOut, Menu, X } from 'lucide-react-native';
// import { Avatar } from '@kolking/react-native-avatar';
import Switch from './Switch';
import Text from './Text';
import TabMenu from './TabMenu';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Plus } from 'lucide-react-native';
import { NavigationProp } from './services/ServiceCard';
import auth from '@react-native-firebase/auth';
import ReanimatedDrawerLayout, {
  DrawerLayoutMethods,
  DrawerPosition,
  DrawerType,
} from 'react-native-gesture-handler/ReanimatedDrawerLayout';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { DriverStatusContext } from '@/context/DriverStatusContext';

const FIXED_HEADER_HEIGHT = 60;
const COLLAPSIBLE_HEADER_HEIGHT = 72;
const SCROLL_THRESHOLD = 50;

export default function Layout({
  children,
  onRefresh,
}: {
  title?: string;
  children: React.ReactNode;
  onRefresh?: () => Promise<void> | void;
}) {
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const collapseProgress = useRef(new Animated.Value(0)).current;
  const theme = DefaultTheme;
  const route = useRoute();
  const tabBarHeight = useBottomTabBarHeight();
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation<NavigationProp>();
  const drawerRef = useRef<DrawerLayoutMethods>(null);
  const tapGesture = Gesture.Tap()
    .runOnJS(true)
    .onStart(() => drawerRef.current?.openDrawer());
  const driverStatusContext = useContext(DriverStatusContext);

  const handlePress = () => {
    navigation.navigate('newService');
  };

  const TOTAL_HEADER_HEIGHT =
    insets.top +
    FIXED_HEADER_HEIGHT +
    (route.name === 'management' ? COLLAPSIBLE_HEADER_HEIGHT : 0);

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

  async function handleRefresh() {
    try {
      setRefreshing(true);
      await onRefresh?.();
    } finally {
      setRefreshing(false);
    }
  }

  // Función corregida para manejar el toggle
  const handleToggle = async () => {
    if (driverStatusContext?.loading || !driverStatusContext?.status) return;

    try {
      await driverStatusContext?.switchStatus?.();
    } catch (error) {
      console.error('Error switching status:', error);
    }
  };

  // Determinar el valor del switch basado en el estado actual
  const switchValue = driverStatusContext?.status === 'AVAILABLE';

  // Determinar colores y textos basados en el estado
  const getStatusConfig = () => {
    const isAvailable = driverStatusContext?.status === 'AVAILABLE';

    return {
      availableTextColor: isAvailable ? '#2BB95A' : theme.colors.border,
      busyTextColor: !isAvailable ? '#FB7500' : theme.colors.border,
      availableText: 'Disponible',
      busyText:
        driverStatusContext?.status === 'BUSY'
          ? 'Ocupado'
          : 'Ocupado',
    };
  };

  const statusConfig = getStatusConfig();

  return (
    <ReanimatedDrawerLayout
      ref={drawerRef}
      renderNavigationView={() => (
        <View
          style={{
            flex: 1,
            backgroundColor: '#fff',
            padding: 20,
            paddingTop: insets.top + 20,
            gap: 24,
          }}
        >
          <Text weight="semibold" style={{ fontSize: 18, marginBottom: 8 }}>
            Opciones
          </Text>
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#eee',
            }}
            onPress={async () => {
              await auth().signOut();
            }}
          >
            <LogOut size={22} color="#D9534F" />
            <Text style={{ fontSize: 15, color: '#D9534F' }}>
              Cerrar sesión
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 12,
            }}
            onPress={() => {
              drawerRef.current?.closeDrawer();
            }}
          >
            <X size={22} color="#888" />
            <Text style={{ fontSize: 15, color: '#888' }}>Cerrar menú</Text>
          </TouchableOpacity>
        </View>
      )}
      drawerPosition={DrawerPosition.LEFT}
      drawerType={DrawerType.FRONT}
    >
      <SafeAreaView
        style={styles.container}
        edges={['left', 'right', 'bottom']}
      >
        <Animated.View
          style={[
            styles.headerFixed,
            {
              paddingTop: insets.top,
              height: insets.top + FIXED_HEADER_HEIGHT,
              borderBottomLeftRadius:
                route.name === 'management' ? fixedBorder : 20,
              borderBottomRightRadius:
                route.name === 'management' ? fixedBorder : 20,
              ...Platform.select({
                android: {
                  elevation: route.name === 'management' ? fixedElevation : 4,
                },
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
            <GestureDetector gesture={tapGesture}>
              <Menu
                size={24}
                strokeWidth={3}
                color={theme.colors.text}
                onPress={() => {
                  drawerRef.current?.openDrawer();
                }}
              />
            </GestureDetector>

            <Image
              source={require('@/assets/logo.png')}
              style={{ width: 64, height: 64, resizeMode: 'contain' }}
            />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Text
              weight="semibold"
              style={{
                color: statusConfig.busyTextColor,
                fontSize: 14,
              }}
            >
              {statusConfig.busyText}
            </Text>

            <Switch
              value={switchValue}
              onChange={handleToggle}
              trackColors={{
                on: '#2BB95A',
                off: '#FB7500',
              }}
              style={{
                opacity: driverStatusContext?.loading ? 0.6 : 1,
              }}
              disabled={driverStatusContext?.loading}
            />

            <Text
              weight="semibold"
              style={{
                color: statusConfig.availableTextColor,
                fontSize: 14,
              }}
            >
              {statusConfig.availableText}
            </Text>
          </View>
        </Animated.View>

        {route.name === 'management' && (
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
            paddingTop:
              route.name === 'map'
                ? TOTAL_HEADER_HEIGHT - 16
                : TOTAL_HEADER_HEIGHT + 16,
            paddingHorizontal:
              route.name === 'map' || route.name === 'driver' ? 0 : 16,
            display: 'flex',
            flexDirection: 'column',
            paddingBottom:
              route.name === 'map' || route.name === 'driver'
                ? tabBarHeight - 24
                : tabBarHeight + 16,
            minHeight: '100%',
          }}
          scrollEventThrottle={16}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false },
          )}
          refreshControl={
            route.name === 'map' ? undefined : (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[theme.colors.primary]}
                tintColor={theme.colors.primary}
                progressViewOffset={TOTAL_HEADER_HEIGHT}
              />
            )
          }
          contentInset={{ top: -TOTAL_HEADER_HEIGHT }}
          contentOffset={{ x: 0, y: -TOTAL_HEADER_HEIGHT }}
        >
          {children}
        </Animated.ScrollView>

        {route.name === 'management' && (
          <TouchableOpacity
            style={{
              backgroundColor: '#EA243C',
              width: 60,
              height: 60,
              borderRadius: 30,
              justifyContent: 'center',
              alignItems: 'center',
              position: 'absolute',
              bottom: tabBarHeight + 20,
              right: 20,
              elevation: 5,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
            }}
            onPress={handlePress}
          >
            <Plus size={24} color="white" />
          </TouchableOpacity>
        )}
      </SafeAreaView>
    </ReanimatedDrawerLayout>
  );
}
