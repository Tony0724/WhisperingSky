
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';

import BottomTabNavigator from './navigation/BottomTabNavigator';
import { WeatherProvider } from './context/WeatherContext';

export default function App() {
  return (
    <WeatherProvider>
      <NavigationContainer>
        <BottomTabNavigator />
      </NavigationContainer>
    </WeatherProvider>
  );
}
