import React, {useEffect} from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Provider, useDispatch} from 'react-redux';
import {store} from './src/store';
import {restoreAuth} from './src/store/authSlice';
import AppNavigator from './src/navigation/AppNavigator';
import ErrorBoundary from './src/components/ErrorBoundary';

function AppInit() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(restoreAuth() as any);
  }, [dispatch]);

  return (
    <SafeAreaProvider>
      <StatusBar translucent={false} barStyle="light-content" backgroundColor="#0F172A" />
      <AppNavigator />
    </SafeAreaProvider>
  );
}

function App() {
  return (
    <Provider store={store}>
      <ErrorBoundary>
        <AppInit />
      </ErrorBoundary>
    </Provider>
  );
}

export default App;
