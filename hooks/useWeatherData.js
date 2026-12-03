
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  getWeatherData,
  getAirData,
  getForecastData,
} from '../api';

import {
  formatKoreanAddress,
} from '../utils/locationUtils';

import { withTimeout } from '../utils/weatherUtils';

// 한국어 지역명 조회
let cachedLocationKey = null;
let cachedLocationName = null;
let lastNominatimRequestAt = 0;

async function getKoreanLocationName(latitude, longitude) {
  // 좌표가 거의 동일하면 이전 결과 재사용
  const locationKey =
    `${latitude.toFixed(4)},${longitude.toFixed(4)}`;

  if (
    cachedLocationKey === locationKey &&
    cachedLocationName
  ) {
    return cachedLocationName;
  }

  // 공개 서버 요청 간격 준수
  const elapsed = Date.now() - lastNominatimRequestAt;
  const waitTime = Math.max(0, 1100 - elapsed);

  if (waitTime > 0) {
    await new Promise(resolve =>
      setTimeout(resolve, waitTime)
    );
  }

  lastNominatimRequestAt = Date.now();

  const url =
    `https://nominatim.openstreetmap.org/reverse` +
    `?format=jsonv2` +
    `&lat=${latitude}` +
    `&lon=${longitude}` +
    `&accept-language=ko` +
    `&addressdetails=1` +
    `&zoom=18`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'WhisperingSky/1.0',
      'Accept-Language': 'ko',
    },
  });

  if (!response.ok) {
    throw new Error(
      `지역명 조회 실패: HTTP ${response.status}`
    );
  }

  const data = await response.json();
  const address = data?.address;

  if (!address) {
    throw new Error('주소 정보를 찾을 수 없습니다.');
  }

  // 공통 지역명 변환 함수 사용
  const result = formatKoreanAddress(address);

  if (result === '이름 없는 지역') {
    throw new Error('지역명을 찾을 수 없습니다.');
  }

  cachedLocationKey = locationKey;
  cachedLocationName = result;

  return result;
}


export default function useWeatherData() {
  // 위치 및 날씨 상태
  const [city, setCity] = useState('현재 위치');

  const [weatherData, setWeatherData] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [weatherError, setWeatherError] = useState(null);

  // 대기질 상태
  const [airData, setAirData] = useState(null);
  const [airError, setAirError] = useState(null);

  // 예보 상태
  const [forecastData, setForecastData] = useState(null);
  const [forecastError, setForecastError] = useState(null);

  // 로딩 상태
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // 마지막 정상 업데이트 시각
  const [lastUpdated, setLastUpdated] = useState(null);

  // 중복 실행 방지
  const loadingRef = useRef(false);


  // 날씨 및 대기질 데이터 불러오기
  const loadData = useCallback(async (showRefreshAnimation = false) => {

    // 이미 데이터 로딩 중이면 중복 실행 방지
    if (loadingRef.current) return;

    loadingRef.current = true;

    setLoading(true);

    // 화면을 당겨 새로고침한 경우에만 표시
    if (showRefreshAnimation) {
      setRefreshing(true);
    }

    // 기존 오류 초기화
    setLocationError(null);
    setWeatherError(null);
    setAirError(null);
    setForecastError(null);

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
      let position = await Location.getLastKnownPositionAsync();

      // 최근 위치가 없으면 현재 위치 가져오기
      if (!position) {
        try {
          position = await withTimeout(
            Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.Balanced,
            }),
            30000,
            '현재 위치 확인 시간이 초과되었습니다.'
          );
        } catch (error) {
          console.error('현재 위치 확인 실패:', error);
          throw error;
        }
      }

      // 위치 정보 확인
      if (
        !position?.coords ||
        !Number.isFinite(position.coords.latitude) ||
        !Number.isFinite(position.coords.longitude)
      ) {
        throw new Error('올바른 위치 정보를 가져오지 못했습니다.');
      }

      const { latitude, longitude } = position.coords;


      // 3. 한국어 지역명 조회
      getKoreanLocationName(latitude, longitude)
        .then((locationName) => {
          setCity(locationName);
        })
        .catch((error) => {
          console.warn('한국어 지역명 조회 실패:', error);
        });


      // 4. 현재 날씨 API 호출
      const weatherTask = getWeatherData(
        latitude,
        longitude
      )
        .then((data) => {

          if (!data?.main || !data?.weather?.[0]) {
            throw new Error('잘못된 날씨 데이터입니다.');
          }

          setWeatherData(data);
          setWeatherError(null);

          return true;

        })
        .catch((error) => {

          console.error('Weather API Error:', error);

          setWeatherError(
            '날씨 정보를 불러오지 못했습니다.'
          );

          return false;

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

          setAirData(data);
          setAirError(null);

          return true;

        })
        .catch((error) => {

          console.error('Air Pollution API Error:', error);

          setAirError(
            '대기질 정보를 불러오지 못했습니다.'
          );

          return false;

        });


      // 6. 5일 예보 API 호출
      const forecastTask = getForecastData(
        latitude,
        longitude
      )
        .then((data) => {

          if (!Array.isArray(data?.list)) {
            throw new Error('잘못된 예보 데이터입니다.');
          }

          setForecastData(data);
          setForecastError(null);

          return true;

        })
        .catch((error) => {

          console.error('Forecast API Error:', error);

          setForecastError(
            '날씨 예보를 불러오지 못했습니다.'
          );

          return false;

        });


      // 세 가지 API 요청을 동시에 실행
      const results = await Promise.all([
        weatherTask,
        airTask,
        forecastTask,
      ]);

      // 세 가지 데이터가 모두 정상적으로 불러와진 경우에만 갱신
      if (results.every(result => result === true)) {
        setLastUpdated(new Date());
      }

    } catch (error) {

      console.error('Location Error:', error);

      setLocationError(
        '현재 위치를 가져오지 못했습니다. 위치 권한과 GPS 설정을 확인해 주세요.'
      );

    } finally {

      // 로딩 상태 해제
      setLoading(false);

      // 새로고침 표시 해제
      setRefreshing(false);

      // 중복 실행 방지 해제
      loadingRef.current = false;

    }

  }, []);


  // 앱 실행 시 데이터 불러오기
  useEffect(() => {
    loadData();
  }, [loadData]);


  // App.js에서 사용할 상태와 함수 반환
  return {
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
  };
}
