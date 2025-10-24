/* eslint-disable react-native/no-inline-styles */
// Taxi Executive App
import LoginScreen from '@/screens/Login';
import ServiceScreen from '@/screens/service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createStaticNavigation,
  DefaultTheme,
  Theme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useEffect, useState } from 'react';
import { Platform, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import Menu from '@/components/icons/Menu';
import Text from '@/components/Text';
import { AppStackParamList } from '@/types/navigation';
import ManagementScreen from '@/screens/management';
import User from '@/components/icons/User';
import Bill from '@/components/icons/Bill';
import MapLocation from '@/components/icons/MapLocation';
import DriverScreen from '@/screens/driver';
import MapScreen from '@/screens/map';
import BillingScreen from '@/screens/billing';
import NewServiceScreen from '@/screens/newService';
import NewClientScreen from '@/screens/newClient';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { BottomSheetProvider } from '@/context/BottomSheetProvider';
import {
  requestUserPermissionAndToken,
  showLocalNotification,
} from '@/lib/notifications';
import messaging from '@react-native-firebase/messaging';
import ToastManager from 'toastify-react-native';
import { ManagementProvider } from '@/context/ManagementContext';
import CreateServiceScreen from '@/screens/createService';
import EditServiceScreen from '@/screens/editService';
import EditClientScreen from '@/screens/editClient';
import axiosInstance from '@/lib/axiosInstance';
import notifee from '@notifee/react-native';
import { History } from 'lucide-react-native';
import DriverHistory from '@/screens/driverHistory';
import { DriverStatusProvider } from '@/context/DriverStatusContext';
// import { getCurrentLocation } from '@/lib/locations';

const AuthStack = createNativeStackNavigator({
  screens: {
    login: {
      screen: LoginScreen,
      options: { headerShown: false },
    },
  },
  initialRouteName: 'login',
});

const AppTabs = createBottomTabNavigator({
  screens: {
    management: {
      screen: ManagementScreen,
      options: {
        headerShown: false,
        safeAreaInsets: { top: 0 },
        tabBarStyle: {
          paddingTop: 0,
          marginTop: 0,
          position: 'absolute' as const,
        },
        tabBarIcon: ({ color, size }) => (
          <Menu color={color} width={size} height={size} />
        ),
        tabBarLabel: ({ color }) => (
          <Text style={{ color, fontSize: 14 }} weight="medium">
            Gestión
          </Text>
        ),
      },
    },
    driver: {
      screen: DriverScreen,
      options: {
        headerShown: false,
        safeAreaInsets: { top: 0 },
        tabBarStyle: {
          paddingTop: 0,
          marginTop: 0,
          position: 'absolute' as const,
        },
        tabBarIcon: ({ color, size }) => (
          <User color={color} width={size} height={size} />
        ),
        tabBarLabel: ({ color }) => (
          <Text style={{ color, fontSize: 14 }} weight="medium">
            Conductor
          </Text>
        ),
      },
    },
    billing: {
      screen: BillingScreen,
      options: {
        headerShown: false,
        safeAreaInsets: { top: 0 },
        tabBarStyle: {
          paddingTop: 0,
          marginTop: 0,
          position: 'absolute' as const,
        },
        tabBarIcon: ({ color, size }) => (
          <Bill color={color} width={size} height={size} />
        ),
        tabBarLabel: ({ color }) => (
          <Text style={{ color, fontSize: 14 }} weight="medium">
            Facturación
          </Text>
        ),
      },
    },
    map: {
      screen: MapScreen,
      options: {
        headerShown: false,
        safeAreaInsets: { top: 0 },
        tabBarStyle: {
          paddingTop: 0,
          marginTop: 0,
          position: 'absolute' as const,
        },
        tabBarIcon: ({ color, size }) => (
          <MapLocation color={color} width={size} height={size} />
        ),
        tabBarLabel: ({ color }) => (
          <Text style={{ color, fontSize: 14 }} weight="medium">
            Mapa
          </Text>
        ),
      },
    },
  },
  screenOptions: {
    tabBarActiveTintColor: '#EA243C',
    tabBarInactiveTintColor: '#999999',
    tabBarStyle: {
      paddingTop: 0,
      marginTop: 0,
      position: 'absolute',
    },
    freezeOnBlur: true,
    unmountOnBlur: true,
  },
  initialRouteName: 'management',
});

const AppDefaultTabs = createBottomTabNavigator({
  screens: {
    driver: {
      screen: DriverScreen,
      options: {
        headerShown: false,
        safeAreaInsets: { top: 0 },
        tabBarStyle: {
          paddingTop: 0,
          marginTop: 0,
          position: 'absolute' as const,
        },
        tabBarIcon: ({ color, size }) => (
          <User color={color} width={size} height={size} />
        ),
        tabBarLabel: ({ color }) => (
          <Text style={{ color, fontSize: 14 }} weight="medium">
            Conductor
          </Text>
        ),
      },
    },
    history: {
      screen: DriverHistory,
      options: {
        headerShown: false,
        safeAreaInsets: { top: 0 },
        tabBarStyle: {
          paddingTop: 0,
          marginTop: 0,
          position: 'absolute' as const,
        },
        tabBarIcon: ({ color, size }) => (
          <History color={color} width={size} height={size} />
        ),
        tabBarLabel: ({ color }) => (
          <Text style={{ color, fontSize: 14 }} weight="medium">
            Histórico
          </Text>
        ),
      },
    },
    billing: {
      screen: BillingScreen,
      options: {
        headerShown: false,
        safeAreaInsets: { top: 0 },
        tabBarStyle: {
          paddingTop: 0,
          marginTop: 0,
          position: 'absolute' as const,
        },
        tabBarIcon: ({ color, size }) => (
          <Bill color={color} width={size} height={size} />
        ),
        tabBarLabel: ({ color }) => (
          <Text style={{ color, fontSize: 14 }} weight="medium">
            Facturación
          </Text>
        ),
      },
    },
  },
  screenOptions: {
    tabBarActiveTintColor: '#EA243C',
    tabBarInactiveTintColor: '#999999',
    tabBarStyle: {
      paddingTop: 0,
      marginTop: 0,
      position: 'absolute',
    },
    freezeOnBlur: true,
    unmountOnBlur: true,
  },
  initialRouteName: 'driver',
});

const AppStack = createNativeStackNavigator<AppStackParamList>({
  screens: {
    tabs: {
      screen: AppTabs,
      options: { headerShown: false },
    },
    service: {
      screen: ServiceScreen,
      options: { headerShown: false },
    },
    newService: {
      screen: NewServiceScreen,
      options: { headerShown: false },
    },
    createService: {
      screen: CreateServiceScreen,
      options: { headerShown: false },
    },
    editService: {
      screen: EditServiceScreen,
      options: { headerShown: false },
    },
    newClient: {
      screen: NewClientScreen,
      options: { headerShown: false },
    },
    editClient: {
      screen: EditClientScreen,
      options: { headerShown: false },
    },
  },
  initialRouteName: 'tabs',
});

const AppDefaultStack = createNativeStackNavigator<AppStackParamList>({
  screens: {
    tabs: {
      screen: AppDefaultTabs,
      options: { headerShown: false },
    },
    service: {
      screen: ServiceScreen,
      options: { headerShown: false },
    },
    newService: {
      screen: NewServiceScreen,
      options: { headerShown: false },
    },
    createService: {
      screen: CreateServiceScreen,
      options: { headerShown: false },
    },
    editService: {
      screen: EditServiceScreen,
      options: { headerShown: false },
    },
    newClient: {
      screen: NewClientScreen,
      options: { headerShown: false },
    },
    editClient: {
      screen: EditClientScreen,
      options: { headerShown: false },
    },
  },
  initialRouteName: 'tabs',
});

const AuthNavigation = createStaticNavigation(AuthStack);
const AppNavigation = createStaticNavigation(AppStack);
const AppDefaultNavigation = createStaticNavigation(AppDefaultStack);

function App() {
  const theme: Theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: '#F2F1F6',
      card: '#FFFFFF',
    },
  };

  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const initNotifications = async () => {
      if (!user) return;

      await requestUserPermissionAndToken();

      const unsubscribe = messaging().onTokenRefresh(async token => {
        console.log('🔄 Nuevo token:', token);
        await requestUserPermissionAndToken();
      });

      return unsubscribe;
    };

    initNotifications();
  }, [user]);

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('📩 Mensaje recibido en foreground:', remoteMessage);

      await showLocalNotification(
        remoteMessage.notification?.title || 'Notificación',
        remoteMessage.notification?.body || '',
      );
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    async function onAuthStateChanged(currentUser: any) {
      setUser(currentUser);

      if (currentUser) {
        const response = await axiosInstance.get('/drivers/current', {
          headers: {
            Authorization: `Bearer ${await currentUser.getIdToken()}`,
          },
        });

        setIsAdmin(response.data.is_admin);
      }

      if (initializing) setInitializing(false);
    }

    const subscriber = auth().onAuthStateChanged(onAuthStateChanged);
    return subscriber;
  }, [initializing]);

  useEffect(() => {
    const checkRemember = async () => {
      const remember = await AsyncStorage.getItem('rememberUser');
      if (remember === 'false') {
        auth().signOut();
      }
    };
    checkRemember();
  }, []);

  useEffect(() => {
    async function createChannel() {
      // create only if notification channel doesn't exist and notification permission granted
      if (await notifee.isChannelCreated('default')) {
        return;
      }

      if (Platform.OS === 'android') {
        const settings = await notifee.getNotificationSettings();
        if (settings.authorizationStatus < 1) {
          // not authorized
          return;
        }
      }

      await notifee.createChannel({
        id: 'default',
        name: 'General Notifications',
        importance: 4,
      });
    }
    createChannel();
  }, []);

  // useEffect(() => {
  //   const initLocation = async () => {
  //     const location = await getCurrentLocation();
  //     if (location) {
  //       console.log('✅ Ubicación obtenida:', location);
  //     }
  //   };

  //   if (user) {
  //     initLocation();
  //   }
  // }, [user]);

  // useEffect(() => {
  //   const handleAppStateChange = (state: string) => {
  //     if (state === 'active') {
  //       getCurrentLocation().then(coords => {
  //         if (coords) {
  //           console.log(
  //             '✅ Ubicación actualizada al reactivar la app:',
  //             coords,
  //           );
  //         }
  //       });
  //     }
  //   };

  //   const subscription = AppState.addEventListener(
  //     'change',
  //     handleAppStateChange,
  //   );
  //   return () => subscription.remove();
  // }, []);

  if (initializing) return null;

  return (
    <SafeAreaProvider style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      {user ? (
        <GestureHandlerRootView style={{ flex: 1 }}>
          <ManagementProvider>
            <DriverStatusProvider>
              <BottomSheetModalProvider>
                <BottomSheetProvider>
                  {isAdmin ? (
                    <AppNavigation theme={theme} />
                  ) : (
                    <AppDefaultNavigation theme={theme} />
                  )}
                </BottomSheetProvider>
              </BottomSheetModalProvider>
            </DriverStatusProvider>
          </ManagementProvider>
        </GestureHandlerRootView>
      ) : (
        <AuthNavigation theme={theme} />
      )}
      <ToastManager />
    </SafeAreaProvider>
  );
}

export default App;
