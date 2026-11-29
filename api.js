const BASE_URL =
  'https://api.openweathermap.org/data/2.5';

const API_KEY = '26c67ed58f6cd8d8670df2b48a80a200';


// 공통 API 요청 함수
const requestAPI = async (
  endpoint,
  latitude,
  longitude,
  additionalParams = []
) => {

  // API Key 확인
  if (!API_KEY) {
    throw new Error(
      'OpenWeather API Key를 확인해 주세요.'
    );
  }

  // 좌표 확인
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    throw new Error('올바르지 않은 위치 정보입니다.');
  }

  // 요청 주소 생성
  const params = [
    `lat=${encodeURIComponent(latitude)}`,
    `lon=${encodeURIComponent(longitude)}`,
    ...additionalParams,
    `appid=${encodeURIComponent(API_KEY)}`,
  ].join('&');

  const url = `${BASE_URL}/${endpoint}?${params}`;

  // API 요청
  const response = await fetch(url);

  // JSON 데이터 변환
  let data;

  try {
    data = await response.json();
  } catch (error) {
    throw new Error('API 응답을 읽을 수 없습니다.');
  }

  // 요청 오류 확인
  if (!response.ok) {
    throw new Error(
      data?.message || `API 요청 실패 (${response.status})`
    );
  }

  return data;
};


// 현재 날씨 데이터 가져오기
export const getWeatherData = async (
  latitude,
  longitude
) => {

  return requestAPI(
    'weather',
    latitude,
    longitude,
    [
      'units=metric',
      'lang=kr',
    ]
  );

};


// 대기질 데이터 가져오기
export const getAirData = async (
  latitude,
  longitude
) => {

  return requestAPI(
    'air_pollution',
    latitude,
    longitude
  );

};


// 5일 날씨 예보 데이터 가져오기
export const getForecastData = async (
  latitude,
  longitude
) => {

  return requestAPI(
    'forecast',
    latitude,
    longitude,
    [
      'units=metric',
      'lang=kr',
    ]
  );

};