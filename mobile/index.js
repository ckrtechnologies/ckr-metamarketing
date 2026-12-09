/**
 * @format
 */

import { AppRegistry } from 'react-native';
import notifee from '@notifee/react-native';
import { getMessaging, setBackgroundMessageHandler } from '@react-native-firebase/messaging';
import App from './src/App';
import { name as appName } from './app.json';

try {
  setBackgroundMessageHandler(getMessaging(), async () => {});
  notifee.onBackgroundEvent(async () => {});
} catch {
  // Ignore if native module is not linked in an older debug shell
}

AppRegistry.registerComponent(appName, () => App);
