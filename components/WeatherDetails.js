import React from 'react';

import { Text, View } from 'react-native';

import {
  MaterialCommunityIcons,
  FontAwesome5,
  Feather,
} from '@expo/vector-icons';

import useAppStyles from '../hooks/useAppStyles';
import { useTheme } from '../context/ThemeContext';
import { formatNumber } from '../utils/weatherUtils';

export default function WeatherDetails({
  weatherData,
  sunriseTime,
  sunsetTime,
}) {

const styles = useAppStyles();

const { theme } = useTheme();
const iconColor =
  theme.colors.primaryText ||
  theme.colors.primaryStrong ||
  theme.colors.primary;
  if (!weatherData) return null;

  return (
    <View style={styles.weatherDetailContainer}>
      <View style={styles.weatherDetailCard}>
        <Text style={styles.weatherDetailTitle}>
          날씨 상세 정보
        </Text>

        <View style={styles.weatherDetailGrid}>
          {/* 체감온도 */}
          <View style={styles.weatherDetailItem}>
            <View style={styles.weatherDetailHeader}>
              <FontAwesome5
                name="temperature-high"
                size={21}
                color={iconColor}
              />

              <Text style={styles.weatherDetailLabel}>
                체감온도
              </Text>
            </View>

            <Text style={styles.weatherDetailValue}>
              {formatNumber(weatherData.main?.feels_like)}°C
            </Text>
          </View>

          {/* 습도 */}
          <View style={styles.weatherDetailItem}>
            <View style={styles.weatherDetailHeader}>
              <MaterialCommunityIcons
                name="air-humidifier"
                size={23}
                color={iconColor}
              />

              <Text style={styles.weatherDetailLabel}>
                습도
              </Text>
            </View>

            <Text style={styles.weatherDetailValue}>
              {weatherData.main?.humidity ?? '--'}%
            </Text>
          </View>

          {/* 일출시간 */}
          <View style={styles.weatherDetailItem}>
            <View style={styles.weatherDetailHeader}>
              <Feather
                name="sunrise"
                size={23}
                color={iconColor}
              />

              <Text style={styles.weatherDetailLabel}>
                일출시간
              </Text>
            </View>

            <Text style={styles.weatherDetailValue}>
              {sunriseTime}
            </Text>
          </View>

          {/* 일몰시간 */}
          <View style={styles.weatherDetailItem}>
            <View style={styles.weatherDetailHeader}>
              <Feather
                name="sunset"
                size={23}
                color={iconColor}
              />

              <Text style={styles.weatherDetailLabel}>
                일몰시간
              </Text>
            </View>

            <Text style={styles.weatherDetailValue}>
              {sunsetTime}
            </Text>
          </View>

          {/* 풍속 */}
          <View style={styles.weatherDetailItem}>
            <View style={styles.weatherDetailHeader}>
              <Feather
                name="wind"
                size={23}
                color={iconColor}
              />

              <Text style={styles.weatherDetailLabel}>
                풍속
              </Text>
            </View>

            <Text style={styles.weatherDetailValue}>
              {formatNumber(weatherData.wind?.speed)}m/s
            </Text>
          </View>

          {/* 풍향 */}
          <View style={styles.weatherDetailItem}>
            <View style={styles.weatherDetailHeader}>
              <MaterialCommunityIcons
                name="weather-cloudy-arrow-right"
                size={23}
                color={iconColor}
              />

              <Text style={styles.weatherDetailLabel}>
                풍향
              </Text>
            </View>

            <Text style={styles.weatherDetailValue}>
              {weatherData.wind?.deg ?? '--'}°
            </Text>
          </View>

          {/* 흐림 정도 */}
          <View style={styles.weatherDetailItem}>
            <View style={styles.weatherDetailHeader}>
              <MaterialCommunityIcons
                name="weather-fog"
                size={23}
                color={iconColor}
              />

              <Text style={styles.weatherDetailLabel}>
                흐림 정도
              </Text>
            </View>

            <Text style={styles.weatherDetailValue}>
              {weatherData.clouds?.all ?? '--'}%
            </Text>
          </View>

          {/* 기압 */}
          <View style={styles.weatherDetailItem}>
            <View style={styles.weatherDetailHeader}>
              <MaterialCommunityIcons
                name="arrow-collapse-down"
                size={23}
                color={iconColor}
              />

              <Text style={styles.weatherDetailLabel}>
                기압
              </Text>
            </View>

            <Text style={styles.weatherDetailValue}>
              {weatherData.main?.pressure ?? '--'}hPa
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}