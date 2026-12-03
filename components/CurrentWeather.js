import React from 'react';
import {
  Text,
  Image,
  View,
} from 'react-native';

import useAppStyles from '../hooks/useAppStyles';

import { formatNumber } from '../utils/weatherUtils';
import { useTheme } from '../context/ThemeContext';


export default function CurrentWeather({
  weatherData,
}) {

  const styles = useAppStyles();
const { theme } = useTheme();
const iconColor =
  theme.colors.primaryText ||
  theme.colors.primaryStrong ||
  theme.colors.primary;
  if (!weatherData) return null;

  return (
    <>
      <Text style={styles.weatherMainDes}>
        {weatherData.weather[0].description}
      </Text>

      <Image
        source={{
          uri: `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`,
        }}
        style={styles.weatherIcon}
      />

      <Text style={styles.tempText}>
        {formatNumber(weatherData.main?.temp)}°C
      </Text>

      <Text style={styles.tempHighless}>
        최고 {formatNumber(weatherData.main?.temp_max)}°C
        {' / '}
        최저 {formatNumber(weatherData.main?.temp_min)}°C
      </Text>
    </>
  );
}