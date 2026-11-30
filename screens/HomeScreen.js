
import React from 'react';

import {
  ScrollView,
  RefreshControl,
  Text,
  View,
} from 'react-native';

import styles from '../styles';

import getSunTime from '../getSunTime';

import { getDateKey } from '../utils/weatherUtils';

import {
  getDailyForecast,
} from '../utils/forecastUtils';

import { useWeatherContext } from '../context/WeatherContext';

import CurrentWeather from '../components/CurrentWeather';
import HourlyForecast from '../components/HourlyForecast';
import DailyForecast from '../components/DailyForecast';
import WeatherDetails from '../components/WeatherDetails';
import AirQuality from '../components/AirQuality';

export default function HomeScreen() {
  const {
    city,
    weatherData,
    locationError,
    weatherError,

    airData,
    airError,

    forecastData,
    forecastError,

    loading,
    refreshing,

    loadData,
  } = useWeatherContext();


  // 일출 및 일몰 시간
  const sys = weatherData?.sys;

  const sunsetTime =
    typeof sys?.sunset === 'number'
      ? getSunTime(sys.sunset)
      : '--';

  const sunriseTime =
    typeof sys?.sunrise === 'number'
      ? getSunTime(sys.sunrise)
      : '--';


  // 대기질 데이터
  const airRecord = airData?.list?.[0];

  const airComponents = airRecord?.components;

  const pm25 = airComponents?.pm2_5;

  const pm10 = airComponents?.pm10;

  const aqi = airRecord?.main?.aqi;


  // 시간별 예보
  const forecastList = forecastData?.list || [];

  const timezoneOffset = forecastData?.city?.timezone || 0;


  // 현재 지역 날짜
  const currentLocalDate = new Date(
    Date.now() + timezoneOffset * 1000
  );

  const todayKey = getDateKey(currentLocalDate);

  const tomorrowDate = new Date(
    currentLocalDate.getTime() + 24 * 60 * 60 * 1000
  );

  const tomorrowKey = getDateKey(tomorrowDate);


  // 일별 예보
  const dailyForecast = getDailyForecast(forecastData);


  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => loadData(true)}
          tintColor="#A9D9FF"
          colors={['#63B8FF']}
          progressBackgroundColor="#112E50"
        />
      }
    >

      {/* 현재 위치 */}
      <Text style={styles.CityCurrentStyle}>
        (현재 위치)
      </Text>

      <Text style={styles.CityTextStyle}>
        {city}
      </Text>


      {/* 위치 오류 */}
      {locationError ? (
        <Text style={styles.errorText}>
          {locationError}
        </Text>
      ) : null}


      {/* 날씨 정보 */}
      {weatherData ? (
        <>
          <CurrentWeather
            weatherData={weatherData}
          />

          <HourlyForecast
            forecastList={forecastList}
            timezoneOffset={timezoneOffset}
            forecastError={forecastError}
          />

          <DailyForecast
            dailyForecast={dailyForecast}
            todayKey={todayKey}
            tomorrowKey={tomorrowKey}
            forecastError={forecastError}
          />

          <WeatherDetails
            weatherData={weatherData}
            sunriseTime={sunriseTime}
            sunsetTime={sunsetTime}
          />
        </>
      ) : (
        <View style={styles.messageContainer}>
          <Text style={styles.errorText}>
            {weatherError || '날씨 정보를 불러오는 중입니다.'}
          </Text>
        </View>
      )}


      {/* 대기질 정보 */}
      <AirQuality
        airComponents={airComponents}
        pm25={pm25}
        pm10={pm10}
        aqi={aqi}
        airError={airError}
        loading={loading}
        locationError={locationError}
      />

    </ScrollView>
  );
}
