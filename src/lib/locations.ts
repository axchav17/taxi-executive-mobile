import Geolocation from 'react-native-geolocation-service';
import {PermissionsAndroid, Platform} from 'react-native';

export async function getCurrentLocation(): Promise<{lat: number; lng: number} | null> {
  try {
    if (Platform.OS === 'android') {
      // Verificar o solicitar permiso en tiempo de ejecución
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Permiso de ubicación',
          message: 'La app necesita acceder a tu ubicación para continuar.',
          buttonNeutral: 'Preguntar luego',
          buttonNegative: 'Cancelar',
          buttonPositive: 'Aceptar',
        },
      );

      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.warn('🚫 Permiso de ubicación denegado');
        return null;
      }
    }

    // Obtener ubicación actual
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (pos) => {
          const {latitude, longitude} = pos.coords;
          console.log('📍 Coordenadas:', latitude, longitude);
          resolve({lat: latitude, lng: longitude});
        },
        (error) => {
          console.error('❌ Error obteniendo ubicación:', error);
          reject(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        },
      );
    });
  } catch (error) {
    console.error('❌ Error general en getCurrentLocation:', error);
    return null;
  }
}
