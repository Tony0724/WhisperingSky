import React from 'react';

import {
  Text,
  View,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

import useAppStyles from '../hooks/useAppStyles';

import {
  formatNumber,
  getDustGrade,
  getAqiGrade,
} from '../utils/weatherUtils';

export default function AirQuality({
  airComponents,
  pm25,
  pm10,
  aqi,
  airError,
  loading,
  locationError,
}) {

const styles = useAppStyles();
const { theme } = useTheme();
const iconColor =
  theme.colors.primaryText ||
  theme.colors.primaryStrong ||
  theme.colors.primary;

  return (
    <View style={styles.airContainer}>
      <View style={styles.airCard}>
        <Text style={styles.airTitle}>
          대기질 정보
        </Text>

        {airComponents ? (
          <>
            {/* 미세먼지 및 초미세먼지 */}
            <View style={styles.airRow}>
              {/* 초미세먼지 */}
              <View style={styles.airItem}>
                <MaterialCommunityIcons
                  name="blur"
                  size={28}
                  color={iconColor}
                />

                <Text style={styles.airLabel}>
                  초미세먼지
                </Text>

                <Text style={styles.airValue}>
                  {formatNumber(pm25)}
                </Text>

                <Text style={styles.airUnit}>
                  μg/m³
                </Text>

                <Text style={styles.airGrade}>
                  {getDustGrade(pm25, 'pm25')}
                </Text>
              </View>

              {/* 미세먼지 */}
              <View style={styles.airItem}>
                <MaterialCommunityIcons
                  name="weather-fog"
                  size={28}
                  color={iconColor}
                />

                <Text style={styles.airLabel}>
                  미세먼지
                </Text>

                <Text style={styles.airValue}>
                  {formatNumber(pm10)}
                </Text>

                <Text style={styles.airUnit}>
                  μg/m³
                </Text>

                <Text style={styles.airGrade}>
                  {getDustGrade(pm10, 'pm10')}
                </Text>
              </View>
            </View>

            {/* OpenWeather 대기질 지수 */}
            <View style={styles.aqiContainer}>
              <Text style={styles.aqiTitle}>
                대기질 지수
              </Text>

              <Text style={styles.aqiValue}>
                {aqi ?? '--'} / 5
              </Text>

              <Text style={styles.aqiGrade}>
                {getAqiGrade(aqi)}
              </Text>
            </View>

            <Text style={styles.airDescription}>
              농도별 등급은 에어코리아 예보 기준을 참고한 값이에요.
            </Text>
          </>
        ) : (
          <View style={styles.airMessageContainer}>
            <Text style={styles.airMessage}>
              {airError ||
                (loading
                  ? '대기질 정보를 불러오는 중입니다.'
                  : locationError || '대기질 정보가 없습니다.')}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}