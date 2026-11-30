import React from 'react';
import {
  ScrollView,
  Text,
  View,
} from 'react-native';

import styles from '../styles';

import {
  calculateCurrentActivityIndexes,
  calculateHourlyActivityIndexes,
} from '../activityIndex';

import {
  getBestActivityTimes,
  getTodayBestActivity,
  getTomorrowBestActivityTimes,
  getTomorrowBestActivity,
} from '../utils/activityRecommendation';

import { useWeatherContext } from '../context/WeatherContext';

import ActivityIndex from '../components/ActivityIndex';

const getScoreColor = (score) => {
  if (score >= 90) return '#65D6A2';
  if (score >= 80) return '#A5D878';
  if (score >= 70) return '#F2CF70';
  if (score >= 60) return '#F29B68';

  return '#F07878';
};

function BestActivityCard({
  recommendation,
  recommendations,
  title = '오늘의 최적 활동',
  description = '오늘 가장 적합한 야외 활동과 시간을 알려드려요.',
}) {
  if (!recommendation) return null;

  return (
    <View style={styles.activityContainer}>
      <View style={styles.activityCard}>
        <Text style={styles.activityTitle}>{title}</Text>
<Text style={styles.activitySubtitle}>{description}</Text>

        {recommendation.isRecommended ? (
          <View
            style={{
              marginTop: 20,
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: '#F5FAFF',
                fontSize: 24,
                fontWeight: '800',
              }}
            >
              {recommendation.name}
            </Text>

            <Text
              style={{
                color: '#63B8FF',
                fontSize: 25,
                fontWeight: '800',
                marginTop: 8,
              }}
            >
              {recommendation.timeLabel}
            </Text>

            <Text
              style={{
                color: getScoreColor(recommendation.score),
                fontSize: 36,
                fontWeight: '800',
                marginTop: 12,
              }}
            >
              {recommendation.score + ' '}
              <Text style={{ fontSize: 20 }}>
                 /  100
              </Text>
            </Text>

            <Text
              style={{
                color: '#B8CEE3',
                fontSize: 13,
                marginTop: 8,
              }}
            >
              {recommendation.grade}
            </Text>
          </View>
        ) : (
          <Text
            style={{
              color: '#F5FAFF',
              fontSize: 15,
              fontWeight: '700',
              lineHeight: 23,
              marginTop: 20,
            }}
          >
            {recommendation.message}
          </Text>
        )}

        <View
          style={{
            marginTop: 24,
            borderTopWidth: 1,
            borderTopColor: 'rgba(190, 220, 247, 0.12)',
            paddingTop: 18,
          }}
        >
          <Text
            style={{
              color: '#F5FAFF',
              fontSize: 16,
              fontWeight: '800',
              marginBottom: 12,
            }}
          >
            활동별 추천 시간
          </Text>

          {recommendations.map((item) => (
            <View
              key={item.key}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: 'rgba(190, 220, 247, 0.08)',
              }}
            >
              <View>
                <Text
                  style={{
                    color: '#F5FAFF',
                    fontSize: 14,
                    fontWeight: '700',
                  }}
                >
                  {item.name}
                </Text>

                <Text
                  style={{
                    color: '#89A8C6',
                    fontSize: 12,
                    marginTop: 4,
                  }}
                >
                  {item.timeLabel}
                </Text>
              </View>

              <Text
                style={{
                  color: getScoreColor(item.score),
                  fontSize: 20,
                  fontWeight: '800',
                }}
              >
                {item.score}
              </Text>
            </View>
          ))}
        </View>

        <Text
          style={{
            color: '#89A8C6',
            fontSize: 11,
            lineHeight: 18,
            marginTop: 15,
          }}
        >
          등산과 나들이는 오전 6시부터 오후 6시 사이만 추천해요.
          실제 날씨와 안전 상황을 함께 확인하세요.
        </Text>
      </View>
    </View>
  );
}

export default function ActivityScreen() {
  const {
    weatherData,
    airData,
    forecastData,
    weatherError,
    locationError,
  } = useWeatherContext();

  const currentActivityIndexes =
    calculateCurrentActivityIndexes(
      weatherData,
      airData
    );

  const hourlyActivityIndexes =
    calculateHourlyActivityIndexes(
      forecastData,
      airData
    );

  const recommendations = getBestActivityTimes(
    hourlyActivityIndexes,
    weatherData
  );

  const bestActivity = getTodayBestActivity(
    hourlyActivityIndexes,
    weatherData
  );

  const tomorrowRecommendations = getTomorrowBestActivityTimes(
  hourlyActivityIndexes,
  weatherData
);

const tomorrowBestActivity = getTomorrowBestActivity(
  hourlyActivityIndexes,
  weatherData
);

  return (
   <ScrollView
  style={styles.container}
  contentContainer={styles.contentContainer}
>
  <View style={{ paddingBottom: 40 }}>
    <Text style={styles.CityCurrentStyle}>
      WEATHER ACTIVITY
    </Text>

    <Text style={styles.CityTextStyle}>
      활동 지수
    </Text>

    {locationError ? (
      <Text style={styles.errorText}>
        {locationError}
      </Text>
    ) : null}

    {weatherData ? (
      <>
        <BestActivityCard
  recommendation={bestActivity}
  recommendations={recommendations}
  title="오늘의 최적 활동"
  description="오늘 가장 적합한 야외 활동과 시간을 알려드려요."
/>

<BestActivityCard
  recommendation={tomorrowBestActivity}
  recommendations={tomorrowRecommendations}
  title="내일의 최적 활동"
  description="내일 날씨를 바탕으로 가장 적합한 활동 시간을 추천해요."
/>

        <ActivityIndex
          weatherData={weatherData}
          currentActivityIndexes={currentActivityIndexes}
          hourlyActivityIndexes={hourlyActivityIndexes}
        />
      </>
    ) : (
      <View style={styles.messageContainer}>
        <Text style={styles.errorText}>
          {weatherError || '날씨 정보를 불러오는 중입니다.'}
        </Text>
      </View>
    )}
  </View>
</ScrollView>
  );
}