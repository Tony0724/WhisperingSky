
import React, { useState } from 'react';

import {
  ScrollView,
  RefreshControl,
  Text,
  View,
  Modal,
  Pressable,
} from 'react-native';

import {
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';
import useAppStyles from '../hooks/useAppStyles';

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

    lastUpdated,

    loadData,
  } = useWeatherContext();

  const styles = useAppStyles();

  const {
    theme,
    themePreference,
    activeMode,
    changeTheme,
  } = useTheme();

  const colors = theme.colors;

  const [settingsVisible, setSettingsVisible] = useState(false);

  const iconColor =
    colors.primaryText ||
    colors.primaryStrong ||
    colors.primary;

  // 마지막 업데이트 시간 표시
  const formattedLastUpdated = lastUpdated
    ? lastUpdated.toLocaleTimeString('ko-KR', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    : null;

  // 테마 선택 항목
  const themeOptions = [
    {
      id: 'system',
      title: '시스템 설정',
      description: '휴대폰의 테마 설정을 따라갑니다.',
      icon: 'cellphone',
    },
    {
      id: 'light',
      title: '라이트 모드',
      description: '밝은 화면을 사용합니다.',
      icon: 'white-balance-sunny',
    },
    {
      id: 'dark',
      title: '다크 모드',
      description: '어두운 화면을 사용합니다.',
      icon: 'moon-waning-crescent',
    },
  ];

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
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.card}
          />
        }
      >

        {/* 상단 설정 버튼 */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            zIndex: 10,
          }}
        >
          <Pressable
            onPress={() => setSettingsVisible(true)}
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.line,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <MaterialCommunityIcons
              name="cog-outline"
              size={24}
              color={iconColor}
            />
          </Pressable>
        </View>

        {/* 현재 위치 - 중앙 정렬 */}
        <View
          style={{
            alignItems: 'center',
            width: '100%',
          }}
        >
          <Text style={styles.CityCurrentStyle}>
            (현재 위치)
          </Text>

          <Text style={styles.CityTextStyle}>
            {city}
          </Text>

          {/* 마지막 데이터 업데이트 시간 */}
          {formattedLastUpdated && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 5,
              }}
            >
              <MaterialCommunityIcons
                name="clock-outline"
                size={13}
                color={colors.textMuted}
              />

              <Text
                style={{
                  fontSize: 11,
                  color: colors.textMuted,
                  marginLeft: 4,
                }}
              >
                마지막 업데이트: {formattedLastUpdated}
              </Text>
            </View>
          )}
        </View>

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

      {/* 테마 설정 모달 */}
      <Modal
        visible={settingsVisible}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
        onRequestClose={() => setSettingsVisible(false)}
      >
        <Pressable
          onPress={() => setSettingsVisible(false)}
          style={{
            flex: 1,
            backgroundColor: colors.overlay,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 24,
          }}
        >
          <Pressable
            onPress={(event) => event.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 420,
              backgroundColor: colors.card,
              borderRadius: 24,
              padding: 22,
              borderWidth: 1,
              borderColor: colors.line,
            }}
          >

            {/* 설정 제목 */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <View>
                <Text
                  style={{
                    fontSize: 21,
                    fontWeight: '800',
                    color: colors.text,
                  }}
                >
                  설정
                </Text>

                <Text
                  style={{
                    fontSize: 13,
                    color: colors.textSecondary,
                    marginTop: 5,
                  }}
                >
                  WhisperingSky 환경 설정
                </Text>
              </View>

              <Pressable
                onPress={() => setSettingsVisible(false)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  backgroundColor: colors.cardSecondary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={21}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>

            {/* 테마 설정 */}
            <View style={{ marginTop: 22 }}>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '800',
                  color: colors.text,
                  marginBottom: 5,
                }}
              >
                화면 테마
              </Text>

              <Text
                style={{
                  fontSize: 12,
                  color: colors.textSecondary,
                  marginBottom: 16,
                }}
              >
                앱에서 사용할 화면 테마를 선택하세요.
              </Text>

              {themeOptions.map((option) => {
                const selected =
                  themePreference === option.id;

                return (
                  <Pressable
                    key={option.id}
                    onPress={() => changeTheme(option.id)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: 15,
                      marginBottom: 10,
                      borderRadius: 16,

                      backgroundColor: selected
                        ? colors.primaryStrong
                        : colors.cardSecondary,

                      borderWidth: selected ? 0 : 1,
                      borderColor: colors.line,
                    }}
                  >
                    <MaterialCommunityIcons
                      name={option.icon}
                      size={25}
                      color={selected ? '#FFFFFF' : iconColor}
                    />

                    <View
                      style={{
                        flex: 1,
                        marginLeft: 13,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: '800',
                          color: selected
                            ? '#FFFFFF'
                            : colors.text,
                        }}
                      >
                        {option.title}
                      </Text>

                      <Text
                        style={{
                          fontSize: 11,
                          marginTop: 4,
                          color: selected
                            ? 'rgba(255,255,255,0.8)'
                            : colors.textSecondary,
                        }}
                      >
                        {option.description}
                      </Text>
                    </View>

                    {selected && (
                      <MaterialCommunityIcons
                        name="check-circle"
                        size={21}
                        color="#FFFFFF"
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>

            {/* 현재 적용 테마 */}
            <View
              style={{
                backgroundColor: colors.cardSecondary,
                padding: 13,
                borderRadius: 13,
                marginTop: 5,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textSecondary,
                  textAlign: 'center',
                }}
              >
                현재 적용 중: {
                  activeMode === 'dark'
                    ? '다크 모드'
                    : '라이트 모드'
                }
              </Text>
            </View>

          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
