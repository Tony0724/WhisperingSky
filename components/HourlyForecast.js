import React from 'react';
import {
  ScrollView,
  Text,
  Image,
  View,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';
import useAppStyles from '../hooks/useAppStyles';

import {
  getForecastTime,
  formatNumber,
} from '../utils/weatherUtils';


export default function HourlyForecast({
  forecastList,
  timezoneOffset,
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

        <Text style={styles.forecastTitle}>
          시간별 예보
        </Text>

        <Text style={styles.forecastSubtitle}>
          3시간 간격으로 제공되는 날씨 예보
        </Text>

        {forecastList.length > 0 ? (

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hourlyScroll}
          >

            {forecastList.slice(0, 8).map((item, index) => {

              const time = getForecastTime(
                item.dt,
                timezoneOffset
              );

              const icon = item.weather?.[0]?.icon;

              const temperature = item.main?.temp;

              const probability = Math.round(
                (item.pop || 0) * 100
              );

              return (

                <View
                  key={`${item.dt}-${index}`}
                  style={styles.hourlyItem}
                >

                  <Text style={styles.hourlyTime}>
                    {time}
                  </Text>

                  {icon ? (

                    <Image
                      source={{
                        uri: `https://openweathermap.org/img/wn/${icon}.png`,
                      }}
                      style={styles.hourlyIcon}
                    />

                  ) : (

                    <View style={styles.hourlyIconPlaceholder} />

                  )}

                  <Text style={styles.hourlyTemp}>
                    {formatNumber(temperature, 0)}°
                  </Text>

                  <View style={styles.hourlyRainRow}>

                    <MaterialCommunityIcons
                      name="water"
                      size={13}
                      color="#BFE7FF"
                    />

                    <Text style={styles.hourlyRain}>
                      {probability}%
                    </Text>

                  </View>

                </View>

              );

            })}

          </ScrollView>

        ) : (

          <Text style={styles.forecastMessage}>
            {forecastError || '예보 정보를 불러오는 중입니다.'}
          </Text>

        )}

      </View>

    </View>
  );
}