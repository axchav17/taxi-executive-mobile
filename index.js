/**
 * @format
 */
import '@react-native-firebase/app';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import messaging from '@react-native-firebase/messaging';
import { showLocalNotification } from './src/lib/notifications';

messaging().setBackgroundMessageHandler(async remoteMessage => {
  await showLocalNotification(
    remoteMessage.notification?.title || 'Notificación',
    remoteMessage.notification?.body || '',
  );
});

AppRegistry.registerComponent(appName, () => App);
