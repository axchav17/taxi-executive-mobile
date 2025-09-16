// Taxi Executive App
import LoginScreen from '@/screens/Login';
import ServicesScreen from '@/screens/services';
import {
  createStaticNavigation,
  DefaultTheme,
  Theme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const RootStack = createNativeStackNavigator({
  screens: {
    login: {
      screen: LoginScreen,
      options: {
        headerShown: false,
      },
    },
    services: {
      screen: ServicesScreen,
      options: {
        headerShown: false,
      },
    },
  },
});

const Navigation = createStaticNavigation(RootStack);

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const theme: Theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: '#F2F1F6',
    },
  };

  const styles = {
    container: { flex: 1, color: theme.colors.text },
  };

  return (
    <SafeAreaProvider style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <Navigation theme={theme} />
    </SafeAreaProvider>
  );
}

export default App;
