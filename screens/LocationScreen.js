
import React from 'react';

import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import styles from '../styles';

import { useWeatherContext } from '../context/WeatherContext';

export default function LocationScreen() {
  const {
    city,
    weatherData,
    locationError,
    weatherError,
    refreshing,
    loadData,
  } = useWeatherContext();

  const temperature = weatherData?.main?.temp;

  const description = weatherData?.weather?.[0]?.description;


  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingBottom: 36,
        paddingHorizontal: 16,
      }}
    >
      <Text style={styles.CityCurrentStyle}>
        WEATHER LOCATION
      </Text>

      <Text style={styles.CityTextStyle}>
        지역
      </Text>


      {/* 현재 위치 카드 */}
      <View
        style={{
          marginTop: 25,
          padding: 20,
          borderRadius: 24,
          backgroundColor: '#112E50',
          borderWidth: 1,
          borderColor: 'rgba(185, 220, 250, 0.09)',
        }}
      >
        <Text
          style={{
            color: '#89A8C6',
            textAlign: 'center',
            fontSize: 12,
            fontWeight: '700',
          }}
        >
          CURRENT LOCATION
        </Text>

        <Text
          style={{
            color: '#F5FAFF',
            textAlign: 'center',
            fontSize: 25,
            fontWeight: '800',
            marginTop: 12,
          }}
        >
          {city || '위치 확인 중'}
        </Text>

        {weatherData ? (
          <>
            <Text
              style={{
                color: '#63B8FF',
                textAlign: 'center',
                fontSize: 38,
                fontWeight: '700',
                marginTop: 15,
              }}
            >
              {typeof temperature === 'number'
                ? `${Math.round(temperature)}°`
                : '--'}
            </Text>

            <Text
              style={{
                color: '#B8CEE3',
                textAlign: 'center',
                fontSize: 14,
                marginTop: 5,
              }}
            >
              {description || '날씨 정보 없음'}
            </Text>
          </>
        ) : (
          <Text style={styles.errorText}>
            {weatherError || '날씨 정보를 불러오는 중입니다.'}
          </Text>
        )}

        {locationError ? (
          <Text
            style={{
              color: '#FFB4A8',
              fontSize: 12,
              marginTop: 12,
              lineHeight: 18,
            }}
          >
            {locationError}
          </Text>
        ) : null}

        <Pressable
          onPress={() => loadData(true)}
          disabled={refreshing}
          style={{
            marginTop: 22,
            paddingVertical: 14,
            borderRadius: 15,
            backgroundColor: '#204A73',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
          }}
        >
          {refreshing ? (
            <ActivityIndicator
              color="#A9D9FF"
              size="small"
            />
          ) : (
            <Text
              style={{
                color: '#F5FAFF',
                fontSize: 14,
                fontWeight: '800',
              }}
            >
              현재 위치 새로고침
            </Text>
          )}
        </Pressable>
      </View>


      {/* 저장 지역 기능 준비 영역 */}
      <View
        style={{
          marginTop: 22,
          padding: 20,
          borderRadius: 24,
          backgroundColor: '#112E50',
          borderWidth: 1,
          borderColor: 'rgba(185, 220, 250, 0.09)',
        }}
      >
        <Text
          style={{
            color: '#F5FAFF',
            fontSize: 18,
            fontWeight: '800',
          }}
        >
          저장한 지역
        </Text>

        <Text
          style={{
            color: '#89A8C6',
            fontSize: 12,
            lineHeight: 19,
            marginTop: 10,
          }}
        >
          자주 확인하는 지역을 저장하고 여러 지역의 날씨를 비교할 수 있도록 준비 중입니다.
        </Text>
      </View>

    </ScrollView>
  );
}
