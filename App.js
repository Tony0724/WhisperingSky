
import * as Location from 'expo-location';
import React, { useCallback, useEffect, useState, useRef } from "react";

import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  Image,
  Dimensions,
  View,
  Pressable,
} from "react-native";

import {
  MaterialCommunityIcons,
  FontAwesome5,
  Feather,
} from '@expo/vector-icons';

import getSunTime from './getSunTime';

import {
  getWeatherData,
  getAirData,
} from './api';


// 화면 너비
const { width } = Dimensions.get('window');


// 숫자를 소수점 한 자리까지 표시
const formatNumber = (value, digits = 1) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '--';
  }

  return value.toFixed(digits);
};


// 미세먼지 등급 판정
const getDustGrade = (value, type) => {

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '정보 없음';
  }

  if (value < 0) {
    return '정보 없음';
  }

  if (type === 'pm25') {

    if (value <= 15) return '좋음';
    if (value <= 35) return '보통';
    if (value <= 75) return '나쁨';

    return '매우 나쁨';
  }

  if (type === 'pm10') {

    if (value <= 30) return '좋음';
    if (value <= 80) return '보통';
    if (value <= 150) return '나쁨';

    return '매우 나쁨';
  }

  return '정보 없음';
};


// OpenWeather 대기질 지수 등급
const getAqiGrade = (aqi) => {

  const grades = {
    1: '좋음',
    2: '양호',
    3: '보통',
    4: '나쁨',
    5: '매우 나쁨',
  };

  return grades[aqi] || '정보 없음';
};


export default function App() {

  // 위치 및 날씨 상태
  const [city, setCity] = useState("현재 위치");

  const [weatherData, setWeatherData] = useState(null);

  const [locationError, setLocationError] = useState(null);
  const [weatherError, setWeatherError] = useState(null);


  // 대기질 상태
  const [airData, setAirData] = useState(null);

  const [airError, setAirError] = useState(null);


  // 실제 데이터 로딩 상태
  const [loading, setLoading] = useState(false);

  // 새로고침 버튼 로딩 상태
  const [refreshing, setRefreshing] = useState(false);

  // 중복 실행 방지
  const loadingRef = useRef(false);


  // 날씨 및 대기질 데이터 불러오기
  const loadData = useCallback(async (showRefreshAnimation = false) => {

    // 이미 실행 중이면 중복 실행 방지
    if (loadingRef.current) return;

    loadingRef.current = true;

    // 로딩 시작 시간 기록
    const loadingStartedAt = Date.now();

    setLoading(true);

    // 버튼을 눌러 새로고침한 경우에만 애니메이션 표시
    if (showRefreshAnimation) {
      setRefreshing(true);
    }

    setLocationError(null);
    setWeatherError(null);
    setAirError(null);

    try {

      // 1. 위치 권한 확인
      let { status } =
        await Location.getForegroundPermissionsAsync();

      if (status !== 'granted') {

        ({ status } =
          await Location.requestForegroundPermissionsAsync());

      }

      if (status !== 'granted') {

        setLocationError(
          '현재 위치를 확인하려면 위치 권한을 허용해 주세요.'
        );

        return;
      }


      // 2. 최근 위치 우선 사용
      // 최근 1분 이내의 위치라면 바로 사용
      let position = await Location.getLastKnownPositionAsync({
        maxAge: 60 * 1000,
        requiredAccuracy: 2000,
      });


      // 최근 위치가 없으면 새 위치 가져오기
      if (!position) {

        position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      }


      const {
        latitude,
        longitude,
      } = position.coords;


      // 3. 지역명 조회는 별도로 실행
      // 날씨 및 대기질 API를 기다리게 하지 않음
      Location.reverseGeocodeAsync(
        { latitude, longitude },
        { useGoogleMaps: false }
      )
        .then((location) => {

          const place = location?.[0];

          if (place?.region && place?.district) {

            setCity(place.region + ' ' + place.district);

          } else if (place?.region && place?.city) {

            setCity(place.region + ' ' + place.city);

          } else {

            setCity(
              place?.city ||
              place?.region ||
              place?.country ||
              '현재 위치'
            );

          }

        })
        .catch((error) => {

          console.warn('지역명 조회 실패:', error);

        });


      // 4. 날씨 API 호출
      const weatherTask = getWeatherData(
        latitude,
        longitude
      )
        .then((data) => {

          if (!data?.main || !data?.weather?.[0]) {

            throw new Error('잘못된 날씨 데이터입니다.');

          }

          // 응답 즉시 화면 업데이트
          setWeatherData(data);
          setWeatherError(null);

        })
        .catch((error) => {

          console.error('Weather API Error:', error);

          setWeatherError(
            '날씨 정보를 불러오지 못했습니다.'
          );

        });


      // 5. 대기질 API 호출
      const airTask = getAirData(
        latitude,
        longitude
      )
        .then((data) => {

          if (!data?.list?.[0]?.components) {

            throw new Error('잘못된 대기질 데이터입니다.');

          }

          // 응답 즉시 화면 업데이트
          setAirData(data);
          setAirError(null);

        })
        .catch((error) => {

          console.error('Air Pollution API Error:', error);

          setAirError(
            '대기질 정보를 불러오지 못했습니다.'
          );

        });


      // 두 API 요청만 기다림
      // 각 데이터는 응답 즉시 이미 화면에 반영됨
      await Promise.all([
        weatherTask,
        airTask,
      ]);


    } catch (error) {

      console.error('Location Error:', error);

      setLocationError(
        '현재 위치를 가져오지 못했습니다. 위치 권한과 GPS 설정을 확인해 주세요.'
      );

    } finally {

      // 실제 데이터 로딩 상태 해제
      setLoading(false);

      // 버튼을 눌러 새로고침한 경우에만 최소 3초 유지
      if (showRefreshAnimation) {

        const elapsedTime = Date.now() - loadingStartedAt;

        const remainingTime = Math.max(
          0,
          3000 - elapsedTime
        );

        if (remainingTime > 0) {
          await new Promise(resolve =>
            setTimeout(resolve, remainingTime)
          );
        }

        setRefreshing(false);
      }

      // 중복 실행 방지 해제
      loadingRef.current = false;

    }

  }, []);


  // 앱 실행 시 데이터 불러오기
  useEffect(() => {

    loadData();

  }, [loadData]);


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


  return (

    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >

      {/* 현재 위치 */}

      <Text style={styles.CityCurrentStyle}>
        (현재 위치)
      </Text>

      <Text style={styles.CityTextStyle}>
        {city}
      </Text>


      {/* 새로고침 버튼 */}

      <Pressable
        style={styles.refreshButton}
        onPress={() => loadData(true)}
        disabled={loading || refreshing}
        accessibilityRole="button"
        accessibilityLabel={
          refreshing
            ? "새로고침 중"
            : "날씨 및 대기질 새로고침"
        }
      >
        {refreshing ? (
          <ActivityIndicator
            size="large"
            color="white"
          />
        ) : (
          <Text style={styles.refreshButtonText}>
            ⟳
          </Text>
        )}
      </Pressable>


      {/* 위치 오류 */}

      {locationError ? (

        <Text style={styles.errorText}>
          {locationError}
        </Text>

      ) : null}


      {/* 날씨 정보 */}

      {weatherData ? (

        <>

          <Text style={styles.weatherMainDes}>
            {weatherData.weather[0].description}
          </Text>


          <Image
            source={{
              uri:
                `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`
            }}
            style={styles.weatherIcon}
          />


          <Text style={styles.tempText}>
            {formatNumber(weatherData.main?.temp)}°C
          </Text>


          <Text style={styles.tempHighless}>
            최고 {formatNumber(weatherData.main?.temp_max)}°C
            {' / '}
            최저 {formatNumber(weatherData.main?.temp_min)}°C
          </Text>


          {/* 날씨 상세 정보 */}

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
                      color="white"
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
                      color="white"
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
                      color="white"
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
                      color="white"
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
                      color="white"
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
                      color="white"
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
                      color="white"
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
                      color="white"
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

        </>

      ) : (

        <View style={styles.messageContainer}>

          <Text style={styles.errorText}>
            {weatherError || '날씨 정보를 불러오는 중입니다.'}
          </Text>

        </View>

      )}


      {/* 대기질 정보 */}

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
                    color="white"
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
                    color="white"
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
                농도별 등급은 에어코리아 예보 기준을 참고한 값입니다.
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

    </ScrollView>

  );

}


// 스타일
const styles = StyleSheet.create({

  container: {
    backgroundColor: "#227BCE",
  },

  contentContainer: {
    paddingBottom: 25,
  },


  // 현재 위치

  CityCurrentStyle: {
    textAlign: "center",
    marginTop: 20,
    color: "white",
    fontSize: 17,
  },

  CityTextStyle: {
    textAlign: "center",
    marginTop: 10,
    color: "white",
    fontSize: 30,
  },


  // 새로고침 버튼

  refreshButton: {
    width: 45,
    height: 45,
    borderRadius: 50,
    backgroundColor: "#3C6094",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: 12,
    elevation: 3,
  },

  refreshButtonText: {
    color: "white",
    fontSize: 32,
    fontWeight: "400",
    lineHeight: 38,
    textAlign: "center",
  },


  // 현재 날씨

  weatherMainDes: {
    textAlign: "center",
    marginTop: 10,
    color: "white",
    fontSize: 19,
  },

  weatherIcon: {
    width: 200,
    height: 200,
    alignSelf: "center",
  },

  tempText: {
    textAlign: "center",
    marginTop: 18,
    color: "white",
    fontSize: 35,
  },

  tempHighless: {
    textAlign: "center",
    marginTop: 17,
    color: "white",
    fontSize: 18,
  },


  // 날씨 상세 정보 카드

  weatherDetailContainer: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 0,
  },

  weatherDetailCard: {
    width: width - 20,
    backgroundColor: "#3C6094",
    borderRadius: 15,
    padding: 15,
  },

  weatherDetailTitle: {
    color: "white",
    fontSize: 21,
    fontWeight: "700",
    marginBottom: 15,
  },

  weatherDetailGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  weatherDetailItem: {
    width: "48%",
    backgroundColor: "#5275A0",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    minHeight: 85,
    justifyContent: "center",
  },

  weatherDetailHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  weatherDetailLabel: {
    color: "white",
    fontSize: 13,
    fontWeight: "700",
    marginLeft: 8,
  },

  weatherDetailValue: {
    color: "white",
    fontSize: 20,
    fontWeight: "700",
    marginTop: 9,
  },


  // 대기질 정보 카드

  airContainer: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 10,
  },

  airCard: {
    width: width - 20,
    backgroundColor: "#3C6094",
    borderRadius: 15,
    padding: 15,
  },

  airTitle: {
    color: "white",
    fontSize: 21,
    fontWeight: "700",
  },

  airRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },

  airItem: {
    width: "48%",
    backgroundColor: "#5275A0",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  airLabel: {
    color: "white",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 7,
  },

  airValue: {
    color: "white",
    fontSize: 25,
    fontWeight: "700",
    marginTop: 10,
  },

  airUnit: {
    color: "white",
    fontSize: 12,
  },

  airGrade: {
    color: "white",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 8,
  },

  aqiContainer: {
    marginTop: 15,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#5275A0",
    alignItems: "center",
  },

  aqiTitle: {
    color: "white",
    fontSize: 15,
    fontWeight: "700",
  },

  aqiValue: {
    color: "white",
    fontSize: 24,
    fontWeight: "700",
    marginTop: 5,
  },

  aqiGrade: {
    color: "white",
    fontSize: 15,
    marginTop: 3,
  },

  airDescription: {
    color: "#E0EAF5",
    textAlign: "center",
    fontSize: 11,
    marginTop: 12,
  },

  airMessageContainer: {
    marginTop: 15,
    paddingVertical: 10,
  },

  airMessage: {
    color: "white",
    fontSize: 14,
    textAlign: "center",
  },


  // 오류 및 안내 메시지

  messageContainer: {
    alignItems: "center",
    marginTop: 25,
    paddingHorizontal: 15,
  },

  errorText: {
    color: "white",
    textAlign: "center",
    fontSize: 14,
    marginTop: 10,
  },

});
