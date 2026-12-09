import React from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { Provider as ReduxProvider } from 'react-redux';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import store from './store';
import RootNavigator from './navigation/RootNavigator';

export const navigationRef = createNavigationContainerRef();

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <KeyboardProvider statusBarTranslucent>
          <ReduxProvider store={store}>
            <BottomSheetModalProvider>
              <NavigationContainer ref={navigationRef}>
                <RootNavigator navigationRef={navigationRef} />
              </NavigationContainer>
            </BottomSheetModalProvider>
          </ReduxProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
