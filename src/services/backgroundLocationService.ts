import BackgroundService from 'react-native-background-actions';
import Geolocation, { GeoPosition, GeoError } from 'react-native-geolocation-service';
import { PermissionsAndroid, Platform } from 'react-native';
import axiosInstance from '@/lib/axiosInstance';
import auth from '@react-native-firebase/auth';

// 🕒 5 minutos
const LOCATION_INTERVAL_MS = 300000;

async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
      ]);

      const fineGranted = granted['android.permission.ACCESS_FINE_LOCATION'] === 'granted';
      const backgroundGranted = granted['android.permission.ACCESS_BACKGROUND_LOCATION'] === 'granted';

      return fineGranted && backgroundGranted;
    } catch (error) {
      console.error('Error solicitando permisos:', error);
      return false;
    }
  }
  return true;
}

const getLocation = (): Promise<GeoPosition['coords']> =>
  new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => resolve(position.coords),
      (error: GeoError) => reject(error),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 },
    );
  });

const sendLocation = async (): Promise<void> => {
  try {
    const coords = await getLocation();

    const user = auth().currentUser;
    if (!user) {
      console.warn('⚠️ Usuario no autenticado, omitiendo envío de ubicación');
      return;
    }

    const idToken = await user.getIdToken();

    await axiosInstance.post(
      '/drivers/location',
      { latitude: coords.latitude, longitude: coords.longitude },
      { headers: { Authorization: `Bearer ${idToken}` } },
    );

    console.log('✅ Ubicación enviada:', coords);
  } catch (err: any) {
    console.error('❌ Error al enviar ubicación:', err.message);
  }
};

const backgroundTask = async (taskData?: { delay?: number }) => {
  const delay = taskData?.delay ?? LOCATION_INTERVAL_MS;

  console.log(`📡 BackgroundTask iniciada con intervalo de ${delay / 1000 / 60} minutos`);

  const hasPermission = await requestPermissions();
  if (!hasPermission) {
    console.warn('🚫 Permisos de ubicación denegados');
    return;
  }

  while (BackgroundService.isRunning()) {
    await sendLocation();
    await new Promise<void>(resolve => setTimeout(() => resolve(), delay));
  }
};

const options = {
  taskName: 'Ubicación',
  taskTitle: 'Taxi Executive activo',
  taskDesc: 'Actualizando tu ubicación cada 5 minutos.',
  taskIcon: { name: 'ic_launcher', type: 'mipmap' },
  color: '#007bff',
  linkingURI: 'com.taxi_executive://home',
  parameters: { delay: LOCATION_INTERVAL_MS },
};

export const startBackgroundLocation = async (): Promise<void> => {
  try {
    console.log('▶️ Iniciando envío de ubicación...');
    await BackgroundService.start(backgroundTask, options);
  } catch (err: any) {
    console.error('🚨 Error iniciando BackgroundService:', err.message);
  }
};

export const stopBackgroundLocation = async (): Promise<void> => {
  console.log('⏹️ Deteniendo envío de ubicación...');
  await BackgroundService.stop();
};
