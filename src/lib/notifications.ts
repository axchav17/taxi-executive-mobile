import messaging from '@react-native-firebase/messaging';
import auth from '@react-native-firebase/auth';
import axiosInstance from './axiosInstance';
import notifee, { AndroidImportance } from '@notifee/react-native';
import Geolocation from 'react-native-geolocation-service';
import { Platform } from 'react-native';

export async function showLocalNotification(title: string, body: string) {
  await notifee.displayNotification({
    title,
    body,
    android: {
      channelId: 'default',
      importance: AndroidImportance.HIGH,
    },
  });
}

export const getUserLocation = () =>
  new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => resolve(position.coords),
      error => reject(error),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 },
    );
  });

export async function requestUserPermissionAndToken() {
  try {
    await messaging().registerDeviceForRemoteMessages();
    // 🔹 En iOS se pide permiso vía Firebase
    if (Platform.OS === 'ios') {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (!enabled) {
        console.log('❌ Permisos de notificación denegados (iOS)');
        return null;
      }
    } else {
      // 🔹 En Android, solo se usa notifee para solicitar permiso
      await notifee.requestPermission();
    }

    // 🔑 Obtener token FCM
    const token = await messaging().getToken();
    const user = auth().currentUser;
    const idToken = await user?.getIdToken(true);

    console.log('🔑 Token FCM obtenido:', token);
    console.log('👤 Usuario actual:', user?.email);
    console.log('🆔 ID Token:', idToken);

    if (token && idToken) {
      await axiosInstance.post(
        '/fcm/register',
        { token },
        { headers: { Authorization: `Bearer ${idToken}` } },
      );

      console.log('✅ Token FCM registrado:', token);
    }

    return token;
  } catch (error) {
    console.error('❌ Error obteniendo token FCM:', error);
    return null;
  }
}
