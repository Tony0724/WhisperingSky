
import React, { useState } from 'react';

import {
  ScrollView,
  RefreshControl,
  Text,
  View,
} from 'react-native';

import styles from './styles';

import getSunTime from './getSunTime';

import {
  calculateCurrentActivityIndexes,
  calculateHourlyActivityIndexes,
} from './activityIndex';

import {
  getDateKey,
} from './utils/weatherUtils';

import {
  getDailyForecast,
  getTimePeriodForecasts,
} from './utils/forecastUtils';

import {
  getClothingRecommendation,
  CLOTHING_STYLES,
  getStyledOutfit,
} from './utils/clothingUtils';

import useWeatherData from './hooks/useWeatherData';

import CurrentWeather from './components/CurrentWeather';
import HourlyForecast from './components/HourlyForecast';
import DailyForecast from './components/DailyForecast';
import StyleRecommendation from './components/StyleRecommendation';
import ClothingRecommendation from './components/ClothingRecommendation';
import ActivityIndex from './components/ActivityIndex';
import WeatherDetails from './components/WeatherDetails';
import AirQuality from './components/AirQuality';

export default function App() {

  // 날씨 데이터 관리 Hook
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
  } = useWeatherData();


  // 사용자가 선택한 패션 스타일
  const [selectedStyle, setSelectedStyle] = useState('casual');


  // 날씨 데이터 추출
  const sys = weatherData?.sys;

  const sunsetTime =
    typeof sys?.sunset === 'number'
      ? getSunTime(sys.sunset)
      : '--';

  const sunriseTime =
    typeof sys?.sunrise === 'number'
      ? getSunTime(sys.sunrise)
      : '--';


  // 대기질 데이터 추출
  const airRecord = airData?.list?.[0];

  const airComponents = airRecord?.components;

  const pm25 = airComponents?.pm2_5;

  const pm10 = airComponents?.pm10;

  const aqi = airRecord?.main?.aqi;


  // 예보 데이터 추출
  const forecastList = forecastData?.list || [];

  const timezoneOffset = forecastData?.city?.timezone || 0;


  // 현재 예보 지역의 날짜
  const currentLocalDate = new Date(
    Date.now() + timezoneOffset * 1000
  );

  const todayKey = getDateKey(currentLocalDate);

  const tomorrowDate = new Date(
    currentLocalDate.getTime() + 24 * 60 * 60 * 1000
  );

  const tomorrowKey = getDateKey(tomorrowDate);


  // 날짜별 예보 계산
  const dailyForecast = getDailyForecast(forecastData);


  // 의상 추천 데이터
  const clothingRecommendation = getClothingRecommendation(
    weatherData,
    forecastData
  );


  // 시간대별 예보 데이터
  const timePeriodForecasts = getTimePeriodForecasts(
    forecastData
  );


  // 현재 선택된 스타일
  const currentStyle = CLOTHING_STYLES.find(
    style => style.id === selectedStyle
  ) || CLOTHING_STYLES[0];


  // 시간대별 코디 계산
  const timePeriodOutfits = timePeriodForecasts.map((period) => {

    const forecast = period.forecast;

    const temperature =
      forecast?.main?.temp ?? weatherData?.main?.temp ?? 20;

    const feelsLike =
      forecast?.main?.feels_like ?? temperature;

    const windSpeed =
      forecast?.wind?.speed ?? weatherData?.wind?.speed ?? 0;

    const weatherMain =
      forecast?.weather?.[0]?.main || '';

    const rainProbability = forecast?.pop || 0;

    const rainAmount = forecast?.rain?.['3h'] || 0;

    const snowAmount = forecast?.snow?.['3h'] || 0;

    const hasRain =
      rainProbability >= 0.4 ||
      rainAmount > 0 ||
      weatherMain === 'Rain' ||
      weatherMain === 'Drizzle';

    const hasSnow =
      snowAmount > 0 ||
      weatherMain === 'Snow';

    const outfit = getStyledOutfit(
      selectedStyle,
      feelsLike,
      windSpeed,
      hasRain,
      hasSnow
    );

    return {
      ...period,
      temperature,
      feelsLike,
      windSpeed,
      rainProbability: Math.round(rainProbability * 100),
      weatherIcon: forecast?.weather?.[0]?.icon,
      outfit,
    };

  });


  // 현재 날씨 기준 스타일별 코디
  const styledOutfit = clothingRecommendation
    ? getStyledOutfit(
        selectedStyle,
        clothingRecommendation.feelsLike,
        clothingRecommendation.windSpeed,
        clothingRecommendation.hasRain,
        clothingRecommendation.hasSnow
      )
    : null;


  // 현재 활동별 날씨 지수
  const currentActivityIndexes = calculateCurrentActivityIndexes(
    weatherData,
    airData
  );


  // 3시간 간격 활동별 날씨 지수
  const hourlyActivityIndexes = calculateHourlyActivityIndexes(
    forecastData,
    airData
  );


  return (

    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => loadData(true)}
          tintColor="#A9D9FF"
          colors={["#63B8FF"]}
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

          <StyleRecommendation
            selectedStyle={selectedStyle}
            setSelectedStyle={setSelectedStyle}
            currentStyle={currentStyle}
            styledOutfit={styledOutfit}
            timePeriodOutfits={timePeriodOutfits}
          />

          <ClothingRecommendation
            clothingRecommendation={clothingRecommendation}
          />

          <ActivityIndex
            weatherData={weatherData}
            currentActivityIndexes={currentActivityIndexes}
            hourlyActivityIndexes={hourlyActivityIndexes}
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
