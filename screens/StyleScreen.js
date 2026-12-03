import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import useAppStyles from '../hooks/useAppStyles';

import {
  getClothingRecommendation,
  CLOTHING_STYLES,
  getStyledOutfit,
} from '../utils/clothingUtils';

import { getTimePeriodForecasts } from '../utils/forecastUtils';

import { useWeatherContext } from '../context/WeatherContext';

import StyleRecommendation from '../components/StyleRecommendation';
import ClothingRecommendation from '../components/ClothingRecommendation';

export default function StyleScreen() {
  const {
    weatherData,
    forecastData,
    weatherError,
  } = useWeatherContext();

  const [selectedStyle, setSelectedStyle] = useState('casual');
  const styles = useAppStyles();

  // 현재 날씨를 기준으로 기본 코디 추천
  const clothingRecommendation = getClothingRecommendation(
    weatherData,
    forecastData
  );

  // 시간대별 예보 데이터
  const timePeriodForecasts = getTimePeriodForecasts(forecastData);

  // 선택한 코디 스타일
  const currentStyle =
    CLOTHING_STYLES.find(
      style => style.id === selectedStyle
    ) || CLOTHING_STYLES[0];

  // 시간대별 코디 계산
  const timePeriodOutfits = timePeriodForecasts.map(period => {
    const forecast = period.forecast;

    const temperature =
      forecast?.main?.temp ??
      weatherData?.main?.temp ??
      20;

    const feelsLike =
      forecast?.main?.feels_like ??
      temperature;

    const windSpeed =
      forecast?.wind?.speed ??
      weatherData?.wind?.speed ??
      0;

    const weatherMain =
      forecast?.weather?.[0]?.main || '';

    const rainProbability =
      forecast?.pop || 0;

    const rainAmount =
      forecast?.rain?.['3h'] || 0;

    const snowAmount =
      forecast?.snow?.['3h'] || 0;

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
      rainProbability: Math.round(
        rainProbability * 100
      ),
      weatherIcon: forecast?.weather?.[0]?.icon,
      outfit,
    };
  });

  // 현재 시간대의 선택 스타일 코디
  const styledOutfit = clothingRecommendation
    ? getStyledOutfit(
        selectedStyle,
        clothingRecommendation.feelsLike,
        clothingRecommendation.windSpeed,
        clothingRecommendation.hasRain,
        clothingRecommendation.hasSnow
      )
    : null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.CityCurrentStyle}>
        WEATHER STYLE
      </Text>

      <Text style={styles.CityTextStyle}>
        오늘의 코디
      </Text>

      {weatherData ? (
        <>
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
        </>
      ) : (
        <View style={styles.messageContainer}>
          <Text style={styles.errorText}>
            {weatherError || '날씨 정보를 불러오는 중입니다.'}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}