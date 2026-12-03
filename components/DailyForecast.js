import React from 'react';
import {
  Text,
  Image,
  View,
} from 'react-native';

import useAppStyles from '../hooks/useAppStyles';
import { useTheme } from '../context/ThemeContext';

import {
  formatNumber,
  getDateLabel,
  getWeekday,
} from '../utils/weatherUtils';

export default function DailyForecast({
  dailyForecast,
  todayKey,
  tomorrowKey,
  forecastError,
}) {

  const styles = useAppStyles();
const { theme } = useTheme();
const iconColor =
  theme.colors.primaryText ||
  theme.colors.primaryStrong ||
  theme.colors.primary;
  return (
    <View style={styles.forecastContainer}>
      <View style={styles.forecastCard}>
        <Text style={styles.forecastTitle}>날짜별 예보</Text>
        <Text style={styles.forecastSubtitle}>
          앞으로의 날씨 예보
        </Text>

        {dailyForecast.length > 0 ? (
          <View style={styles.dailyList}>
            {dailyForecast.map((item, index) => (
              <View
                key={`${item.date}-${index}`}
                style={styles.dailyItem}
              >
                <View style={styles.dailyDateContainer}>
                  <Text style={styles.dailyDate}>
                    {getDateLabel(item.date, todayKey, tomorrowKey)}
                  </Text>
                  <Text style={styles.dailyWeekday}>
                    {getWeekday(item.date)}
                  </Text>
                </View>

                {item.weather?.icon ? (
                  <Image
                    source={{
                      uri: `https://openweathermap.org/img/wn/${item.weather.icon}.png`,
                    }}
                    style={styles.dailyIcon}
                  />
                ) : (
                  <View style={styles.dailyIconPlaceholder} />
                )}

                <View style={styles.dailyWeatherContainer}>
                  <Text style={styles.dailyDescription}>
                    {item.weather?.description || '--'}
                  </Text>

                  <View style={styles.dailyRainRow}>
                    <Text style={styles.dailyRain}>
                      강수확률 {Math.round(item.pop * 100)}%
                    </Text>
                  </View>
                </View>

                <View style={styles.dailyTemperatureContainer}>
                  <Text style={styles.dailyMinTemp}>
                    {formatNumber(item.min, 0)}°
                  </Text>

                  <View style={styles.temperatureBar} />

                  <Text style={styles.dailyMaxTemp}>
                    {formatNumber(item.max, 0)}°
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.forecastMessage}>
            {forecastError || '예보 정보를 불러오는 중입니다.'}
          </Text>
        )}
      </View>
    </View>
  );
}