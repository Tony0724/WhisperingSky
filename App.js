import React from 'react';

import { NavigationContainer } from '@react-navigation/native';

import BottomTabNavigator from './navigation/BottomTabNavigator';

import { WeatherProvider } from './context/WeatherContext';
import { ThemeProvider } from './context/ThemeContext';

export default function App() {
  return (
    <ThemeProvider>
      <WeatherProvider>
        <NavigationContainer>
          <BottomTabNavigator />
        </NavigationContainer>
      </WeatherProvider>
    </ThemeProvider>
  );
}