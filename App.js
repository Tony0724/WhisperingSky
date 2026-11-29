
import * as Location from 'expo-location';
import React, { useCallback, useEffect, useState, useRef } from "react";

import {
  ScrollView,
  RefreshControl,
  Text,
  Image,
  View,
  Pressable,
} from "react-native";

import styles from './styles';

import {
  MaterialCommunityIcons,
  FontAwesome5,
  Feather,
} from '@expo/vector-icons';

import getSunTime from './getSunTime';

import {
  getWeatherData,
  getAirData,
  getForecastData,
} from './api';

import {
  calculateCurrentActivityIndexes,
  calculateHourlyActivityIndexes,
} from './activityIndex';

// 일정 시간이 지나면 대기 중인 작업을 시간 초과 처리
const withTimeout = (promise, timeout, message) => {

  return new Promise((resolve, reject) => {

    const timer = setTimeout(() => {
      reject(new Error(message));
    }, timeout);

    Promise.resolve(promise)
      .then((result) => {
        clearTimeout(timer);
        resolve(result);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });

  });

};

// 숫자를 소수점 한 자리까지 표시
const formatNumber = (value, digits = 1) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '--';
  }

  return value.toFixed(digits);
};


// 예보 시각을 해당 지역의 시간대로 변환
const getForecastDate = (timestamp, timezoneOffset = 0) => {
  return new Date((timestamp + timezoneOffset) * 1000);
};


// 날짜를 YYYY-MM-DD 형식으로 변환
const getDateKey = (date) => {
  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0'),
  ].join('-');
};


// 예보 시간 표시
const getForecastTime = (timestamp, timezoneOffset = 0) => {
  const date = getForecastDate(timestamp, timezoneOffset);
  const hour = date.getUTCHours();

  return `${String(hour).padStart(2, '0')}:00`;
};


// 요일 표시
const getWeekday = (date) => {
  const weekdays = [
    '일요일',
    '월요일',
    '화요일',
    '수요일',
    '목요일',
    '금요일',
    '토요일',
  ];

  return weekdays[date.getUTCDay()];
};


// 날짜 표시
const getDateLabel = (date, todayKey, tomorrowKey) => {
  const key = getDateKey(date);

  if (key === todayKey) return '오늘';
  if (key === tomorrowKey) return '내일';

  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
};


// 날짜별 예보 데이터 정리
const getDailyForecast = (forecastData) => {

  if (!forecastData?.list) {
    return [];
  }

  const timezoneOffset = forecastData.city?.timezone || 0;

  const grouped = {};

  forecastData.list.forEach((item) => {

    const date = getForecastDate(
      item.dt,
      timezoneOffset
    );

    const key = getDateKey(date);

    if (!grouped[key]) {
      grouped[key] = {
        key,
        date,
        items: [],
        min: Infinity,
        max: -Infinity,
        pop: 0,
      };
    }

    const group = grouped[key];

    group.items.push(item);

    const min = item.main?.temp_min ?? item.main?.temp;
    const max = item.main?.temp_max ?? item.main?.temp;

    if (typeof min === 'number') {
      group.min = Math.min(group.min, min);
    }

    if (typeof max === 'number') {
      group.max = Math.max(group.max, max);
    }

    group.pop = Math.max(
      group.pop,
      item.pop || 0
    );

  });


  return Object.values(grouped).map((group) => {

    // 정오에 가장 가까운 예보를 대표 날씨로 사용
    const representative = [...group.items].sort((a, b) => {

      const dateA = getForecastDate(a.dt, timezoneOffset);
      const dateB = getForecastDate(b.dt, timezoneOffset);

      return (
        Math.abs(dateA.getUTCHours() - 12) -
        Math.abs(dateB.getUTCHours() - 12)
      );

    })[0];


    return {
      ...group,
      weather: representative?.weather?.[0],
    };

  });

};


const getClothingRecommendation = (weatherData, forecastData) => {

  if (!weatherData?.main) {
    return null;
  }

  const temperature = weatherData.main.temp;

  const feelsLike =
    weatherData.main.feels_like ?? temperature;

  const windSpeed = weatherData.wind?.speed ?? 0;

  const weather = weatherData.weather?.[0]?.main || '';

  // 현재 날씨의 강수량
  const currentRain = weatherData.rain?.['1h'] ?? 0;
  const currentSnow = weatherData.snow?.['1h'] ?? 0;

  // 향후 약 9시간 예보
  const upcomingForecast =
    forecastData?.list?.slice(0, 3) || [];

  const rainProbability = Math.max(
    0,
    ...upcomingForecast.map(item => item.pop || 0)
  );

  const forecastRain = upcomingForecast.reduce(
    (sum, item) => sum + (item.rain?.['3h'] || 0),
    0
  );

  const forecastSnow = upcomingForecast.reduce(
    (sum, item) => sum + (item.snow?.['3h'] || 0),
    0
  );

  const hasRain =
    currentRain > 0 ||
    forecastRain > 0 ||
    rainProbability >= 0.4 ||
    weather === 'Rain' ||
    weather === 'Drizzle';

  const hasSnow =
    currentSnow > 0 ||
    forecastSnow > 0 ||
    weather === 'Snow';


  // 체감온도를 기준으로 기본 옷차림 결정
  let top = '';
  let bottom = '';
  let outer = '';
  let description = '';

  if (feelsLike <= 0) {

    top = '두꺼운 니트 또는 기모 상의';
    bottom = '기모 바지';
    outer = '패딩 또는 두꺼운 겨울 외투';
    description = '추위에 대비해 보온성이 높은 옷을 추천해요.';

  } else if (feelsLike <= 7) {

    top = '니트 또는 맨투맨';
    bottom = '두꺼운 긴바지';
    outer = '패딩 또는 두꺼운 코트';
    description = '쌀쌀한 날씨이므로 따뜻하게 입는 것이 좋아요.';

  } else if (feelsLike <= 12) {

    top = '맨투맨 또는 두꺼운 긴팔';
    bottom = '청바지 또는 면바지';
    outer = '코트 또는 두꺼운 재킷';
    description = '외투를 챙겨 체온을 유지하는 것이 좋아요.';

  } else if (feelsLike <= 17) {

    top = '긴팔 티셔츠 또는 얇은 니트';
    bottom = '청바지 또는 면바지';
    outer = '가디건 또는 가벼운 재킷';
    description = '일교차와 바람에 대비해 겉옷을 준비해 주세요.';

  } else if (feelsLike <= 22) {

    top = '긴팔 티셔츠 또는 얇은 셔츠';
    bottom = '면바지 또는 청바지';
    outer = '얇은 가디건 또는 가벼운 겉옷';
    description = '비교적 온화한 날씨예요. 필요에 따라 겉옷을 챙겨 주세요.';

  } else if (feelsLike <= 27) {

    top = '반팔 티셔츠 또는 얇은 셔츠';
    bottom = '면바지 또는 얇은 긴바지';
    outer = '필요할 때 걸칠 얇은 겉옷';
    description = '가볍고 통기성이 좋은 옷을 추천해요.';

  } else {

    top = '얇고 통기성이 좋은 반팔';
    bottom = '반바지 또는 얇은 바지';
    outer = '외투 없이 가볍게 입기';
    description = '더운 날씨이므로 시원하고 통풍이 잘되는 옷을 추천해요.';

  }


  // 강한 바람에 대한 보정
  if (windSpeed >= 7) {

    outer = outer === '외투 없이 가볍게 입기'
      ? '얇은 바람막이'
      : outer + ' 또는 바람막이';

  }


  // 준비물 안내
  const items = [];

  if (hasRain) {
    items.push(
      rainProbability >= 0.7
        ? '우산을 꼭 챙겨 주세요.'
        : '비가 올 가능성이 있으니 작은 우산을 준비해 주세요.'
    );
  }

  if (hasSnow) {
    items.push('미끄럼에 주의하고 방수 기능이 있는 신발을 고려해 주세요.');
  }

  if (feelsLike <= 7) {
    items.push('목도리와 장갑을 준비하면 좋아요.');
  }

  if (feelsLike >= 27) {
    items.push('햇빛이 강하다면 모자와 선크림을 준비해 주세요.');
  }

  if (windSpeed >= 7) {
    items.push('바람이 강하므로 바람막이를 챙겨 주세요.');
  }

  if (items.length === 0) {
    items.push('특별히 필요한 준비물은 없어요.');
  }


  return {
    temperature,
    feelsLike,
    windSpeed,
    top,
    bottom,
    outer,
    description,
    items,
    rainProbability: Math.round(rainProbability * 100),
    hasRain,
    hasSnow,
  };

};

// 지원하는 패션 스타일
const CLOTHING_STYLES = [
  {
    id: 'casual',
    name: '캐주얼',
    icon: 'tshirt-crew',
    description: '편안하고 자연스러운 일상 코디',
    image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700',
  },
  {
    id: 'street',
    name: '스트릿',
    icon: 'shoe-sneaker',
    description: '오버핏과 개성 있는 포인트',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=700',
  },
  {
    id: 'minimal',
    name: '미니멀',
    icon: 'hanger',
    description: '깔끔하고 단정한 색상 조합',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=700',
  },
  {
    id: 'sports',
    name: '스포츠',
    icon: 'run',
    description: '활동하기 편한 스포티한 코디',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700',
  },
];


// 시간대별 예보 선택
function getTimePeriodForecasts(forecastData) {
  if (!forecastData?.list?.length) {
    return [];
  }

  const timezoneOffset = forecastData.city?.timezone || 0;

  // 현재 지역의 날짜와 시간
  const now = new Date(Date.now() + timezoneOffset * 1000);

  const todayKey = getDateKey(now);

  const tomorrowKey = getDateKey(
    new Date(now.getTime() + 24 * 60 * 60 * 1000)
  );

  // 시간대별 구분
  const periods = [
    {
      id: 'morning',
      name: '오전',
      icon: 'weather-sunset-up',
      startHour: 6,
      endHour: 12,
    },
    {
      id: 'afternoon',
      name: '오후',
      icon: 'white-balance-sunny',
      startHour: 12,
      endHour: 18,
    },
    {
      id: 'evening',
      name: '저녁',
      icon: 'weather-night',
      startHour: 18,
      endHour: 24,
    },
  ];

  const results = [];

  periods.forEach((period) => {

    // 해당 시간대의 미래 예보 검색
    const candidates = forecastData.list.filter((item) => {

      const forecastDate = getForecastDate(
        item.dt,
        timezoneOffset
      );

      // 지역 시간 기준 시각
      const forecastHour = forecastDate.getUTCHours();

      // 현재 시각 이전 예보 제외
      const forecastTime = item.dt * 1000;

      if (forecastTime < Date.now()) {
        return false;
      }

      return (
        forecastHour >= period.startHour &&
        forecastHour < period.endHour
      );

    });

    if (candidates.length === 0) {
      return;
    }

    // 현재 시각 이후 가장 가까운 예보 선택
    const selected = candidates.reduce((closest, current) => {

      return current.dt < closest.dt
        ? current
        : closest;

    });

    const selectedDate = getForecastDate(
      selected.dt,
      timezoneOffset
    );

    const selectedDateKey = getDateKey(selectedDate);

    const dateLabel = getDateLabel(
      selectedDate,
      todayKey,
      tomorrowKey
    );

    results.push({
      ...period,
      forecast: selected,
      time: getForecastTime(
        selected.dt,
        timezoneOffset
      ),
      date: selectedDate,
      dateLabel,
      dateKey: selectedDateKey,
    });

  });

  return results;
}


// 스타일별 코디 조합
const getStyledOutfit = (
  styleId,
  feelsLike,
  windSpeed = 0,
  hasRain = false,
  hasSnow = false
) => {

  let outfit;

  // 기온에 따른 기본 의류 구성
  const cold = feelsLike <= 7;
  const cool = feelsLike <= 15;
  const warm = feelsLike <= 23;
  const hot = feelsLike > 27;

  const base = {
    top: '',
    bottom: '',
    outer: '',
    shoes: '',
    accessory: '',
  };


  if (styleId === 'casual') {

    if (cold) {
      outfit = {
        ...base,
        top: '기모 맨투맨 또는 두꺼운 니트',
        bottom: '기모 청바지',
        outer: '패딩 또는 두꺼운 코트',
        shoes: '캐주얼 스니커즈',
      };
    } else if (cool) {
      outfit = {
        ...base,
        top: '맨투맨 또는 긴팔 티셔츠',
        bottom: '일반 청바지',
        outer: '가벼운 재킷 또는 가디건',
        shoes: '기본 스니커즈',
      };
    } else if (warm) {
      outfit = {
        ...base,
        top: '긴팔 티셔츠 또는 얇은 셔츠',
        bottom: '면바지 또는 청바지',
        outer: '얇은 가디건',
        shoes: '캔버스화',
      };
    } else {
      outfit = {
        ...base,
        top: '기본 반팔 티셔츠',
        bottom: '얇은 면바지 또는 반바지',
        outer: '필요하면 얇은 셔츠',
        shoes: '통기성 좋은 스니커즈',
      };
    }

  } else if (styleId === 'street') {

    if (cold) {
      outfit = {
        ...base,
        top: '오버핏 후드티',
        bottom: '기모 카고 팬츠',
        outer: '숏패딩 또는 오버핏 패딩',
        shoes: '하이탑 스니커즈',
      };
    } else if (cool) {
      outfit = {
        ...base,
        top: '오버핏 맨투맨',
        bottom: '와이드 데님 팬츠',
        outer: '바람막이 또는 봄버 재킷',
        shoes: '청키 스니커즈',
      };
    } else if (warm) {
      outfit = {
        ...base,
        top: '그래픽 반팔 또는 긴팔 티셔츠',
        bottom: '와이드 팬츠',
        outer: '얇은 셔츠',
        shoes: '볼륨감 있는 스니커즈',
      };
    } else {
      outfit = {
        ...base,
        top: '루즈핏 반팔 티셔츠',
        bottom: '얇은 카고 반바지',
        outer: '외투 없이 가볍게',
        shoes: '통기성 좋은 스니커즈',
      };
    }

  } else if (styleId === 'minimal') {

    if (cold) {
      outfit = {
        ...base,
        top: '목폴라 또는 두꺼운 니트',
        bottom: '슬랙스 또는 두꺼운 면바지',
        outer: '롱코트 또는 깔끔한 패딩',
        shoes: '심플한 가죽 스니커즈',
      };
    } else if (cool) {
      outfit = {
        ...base,
        top: '무지 니트 또는 셔츠',
        bottom: '스트레이트 슬랙스',
        outer: '싱글 재킷 또는 코트',
        shoes: '미니멀 스니커즈',
      };
    } else if (warm) {
      outfit = {
        ...base,
        top: '무지 긴팔 또는 셔츠',
        bottom: '일자 면바지',
        outer: '얇은 가디건',
        shoes: '단정한 스니커즈',
      };
    } else {
      outfit = {
        ...base,
        top: '무지 반팔 티셔츠',
        bottom: '얇은 슬랙스',
        outer: '외투 없이 가볍게',
        shoes: '심플한 스니커즈',
      };
    }

  } else {

    if (cold) {
      outfit = {
        ...base,
        top: '기모 기능성 긴팔',
        bottom: '기모 트레이닝 팬츠',
        outer: '보온성 있는 트레이닝 재킷',
        shoes: '운동화',
      };
    } else if (cool) {
      outfit = {
        ...base,
        top: '기능성 긴팔 또는 맨투맨',
        bottom: '조거 팬츠',
        outer: '스포츠 바람막이',
        shoes: '러닝화',
      };
    } else if (warm) {
      outfit = {
        ...base,
        top: '기능성 반팔 또는 얇은 긴팔',
        bottom: '가벼운 조거 팬츠',
        outer: '얇은 트레이닝 재킷',
        shoes: '가벼운 운동화',
      };
    } else {
      outfit = {
        ...base,
        top: '통기성 좋은 기능성 반팔',
        bottom: '얇은 반바지',
        outer: '외투 없이 가볍게',
        shoes: '통풍이 잘되는 운동화',
      };
    }

  }


  // 강풍에 대비
  if (windSpeed >= 7) {
    outfit.outer = outfit.outer === '외투 없이 가볍게'
      ? '가벼운 바람막이'
      : outfit.outer + ' (바람막이도 고려)';
  }

  // 강수에 대비
  if (hasRain) {
    outfit.accessory = '우산';
  }

  if (hasSnow) {
    outfit.accessory = '방수 신발과 미끄럼 주의';
  }

  if (!outfit.accessory && feelsLike <= 7) {
    outfit.accessory = '목도리 또는 장갑';
  }

  if (!outfit.accessory && hot) {
    outfit.accessory = '모자와 선크림';
  }

  return outfit;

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


  // 예보 상태
  const [forecastData, setForecastData] = useState(null);

  const [forecastError, setForecastError] = useState(null);


 // 실제 데이터 로딩 상태
const [loading, setLoading] = useState(false);

// 새로고침 애니메이션 상태
const [refreshing, setRefreshing] = useState(false);

// 중복 실행 방지
const loadingRef = useRef(false);

  // 사용자가 선택한 패션 스타일
const [selectedStyle, setSelectedStyle] = useState('casual');
const [selectedActivity, setSelectedActivity] = useState('running');

  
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


    // 3. 지역명 조회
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

        setAirData(data);
        setAirError(null);

      })
      .catch((error) => {

        console.error('Air Pollution API Error:', error);

        setAirError(
          '대기질 정보를 불러오지 못했습니다.'
        );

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

      })
      .catch((error) => {

        console.error('Forecast API Error:', error);

        setForecastError(
          '날씨 예보를 불러오지 못했습니다.'
        );

      });


    // 세 가지 API 요청을 동시에 실행
    await Promise.all([
      weatherTask,
      airTask,
      forecastTask,
    ]);


  } catch (error) {

    console.error('Location Error:', error);

    setLocationError(
      '현재 위치를 가져오지 못했습니다. 위치 권한과 GPS 설정을 확인해 주세요.'
    );

  } finally {

    // 로딩 상태 즉시 해제
    setLoading(false);

    // 새로고침 표시 즉시 해제
    setRefreshing(false);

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

  const temperature = forecast?.main?.temp ?? weatherData?.main?.temp ?? 20;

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

// 활동별 표시 순서
const ACTIVITY_LIST = [
  { id: 'running', name: '달리기', icon: 'run' },
  { id: 'cycling', name: '자전거', icon: 'bike' },
  { id: 'outing', name: '나들이', icon: 'walk' },
  { id: 'hiking', name: '등산', icon: 'hiking' },
];

// 점수에 따른 표시 색상
const getActivityScoreColor = (score) => {
  if (score >= 90) return '#65D6A2';
  if (score >= 75) return '#A5D878';
  if (score >= 60) return '#F2CF70';
  if (score >= 40) return '#F29B68';

  return '#F07878';
};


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


          {/* 시간별 예보 */}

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
                              uri: `https://openweathermap.org/img/wn/${icon}.png`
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

          {/* 날짜별 예보 */}

          <View style={styles.forecastContainer}>

            <View style={styles.forecastCard}>

              <Text style={styles.forecastTitle}>
                요일별 예보
              </Text>

              <Text style={styles.forecastSubtitle}>
                날짜별 예상 최저·최고 기온
              </Text>


              {dailyForecast.length > 0 ? (

                <View style={styles.dailyList}>

                  {dailyForecast.map((item, index) => {

                    const dateLabel = getDateLabel(
                      item.date,
                      todayKey,
                      tomorrowKey
                    );

                    const weekday = getWeekday(item.date);

                    const icon = item.weather?.icon;

                    const description =
                      item.weather?.description || '정보 없음';

                    const probability = Math.round(
                      item.pop * 100
                    );


                    return (

                      <View
                        key={item.key}
                        style={styles.dailyItem}
                      >

                        {/* 날짜 */}

                        <View style={styles.dailyDateContainer}>

                          <Text style={styles.dailyDate}>
                            {dateLabel}
                          </Text>

                          <Text style={styles.dailyWeekday}>
                            {weekday}
                          </Text>

                        </View>


                        {/* 날씨 아이콘 */}

                        {icon ? (

                          <Image
                            source={{
                              uri: `https://openweathermap.org/img/wn/${icon}.png`
                            }}
                            style={styles.dailyIcon}
                          />

                        ) : (

                          <View style={styles.dailyIconPlaceholder} />

                        )}


                        {/* 날씨 설명 */}

                        <View style={styles.dailyWeatherContainer}>

                          <Text
                            style={styles.dailyDescription}
                            numberOfLines={1}
                          >
                            {description}
                          </Text>

                          <View style={styles.dailyRainRow}>

                            <MaterialCommunityIcons
                              name="water"
                              size={13}
                              color="#BFE7FF"
                            />

                            <Text style={styles.dailyRain}>
                              {probability}%
                            </Text>

                          </View>

                        </View>


                        {/* 최저 및 최고 기온 */}

                        <View style={styles.dailyTemperatureContainer}>

                          <Text style={styles.dailyMinTemp}>
                            {formatNumber(item.min, 0)}°
                          </Text>

                          <View style={styles.temperatureBar} />

                          <Text style={styles.dailyMaxTemp}>
                            {formatNumber(item.max, 0)}°
                          </Text>

                        </View>

                      </View>

                    );

                  })}

                </View>

              ) : (

                <Text style={styles.forecastMessage}>
                  {forecastError || '예보 정보를 불러오는 중입니다.'}
                </Text>

              )}

            </View>

          </View>

{/* 시간대별 스타일 코디 추천 */}

{weatherData && (

  <View style={styles.styleRecommendationContainer}>

    <View style={styles.styleRecommendationCard}>

      <Text style={styles.styleSectionTitle}>
        나만의 코디 추천
      </Text>

      <Text style={styles.styleSectionSubtitle}>
        원하는 스타일을 선택하면 날씨에 맞는 코디를 추천해요.
      </Text>


      {/* 스타일 선택 */}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.styleSelector}
      >

        {CLOTHING_STYLES.map((style) => {

          const selected = selectedStyle === style.id;

          return (

            <Pressable
              key={style.id}
              onPress={() => setSelectedStyle(style.id)}
              style={[
                styles.styleOption,
                selected && styles.styleOptionSelected,
              ]}
            >

              <MaterialCommunityIcons
                name={style.icon}
                size={23}
                color="white"
              />

              <Text style={styles.styleOptionText}>
                {style.name}
              </Text>

              {selected && (
                <MaterialCommunityIcons
                  name="check-circle"
                  size={15}
                  color="white"
                />
              )}

            </Pressable>

          );

        })}

      </ScrollView>


      {/* 선택한 스타일 설명 */}

      <View style={styles.selectedStyleDescription}>

        <Text style={styles.selectedStyleName}>
          {currentStyle.name} 스타일
        </Text>

        <Text style={styles.selectedStyleText}>
          {currentStyle.description}
        </Text>

      </View>


      {/* 코디 이미지 */}

      {styledOutfit && (

        <View style={styles.outfitImageContainer}>

          <Image
            source={{ uri: currentStyle.image }}
            style={styles.outfitImage}
            resizeMode="cover"
          />

          <View style={styles.outfitImageOverlay}>

            <Text style={styles.outfitImageTitle}>
              TODAY'S OUTFIT
            </Text>

            <Text style={styles.outfitImageSubtitle}>
              {currentStyle.name} LOOK
            </Text>

          </View>

        </View>

      )}


      {/* 추천 코디 구성 */}

      {styledOutfit && (

        <View style={styles.outfitDetailContainer}>

          <Text style={styles.outfitDetailTitle}>
            추천 코디 구성
          </Text>


          {[
            {
              label: '상의',
              value: styledOutfit.top,
              icon: 'tshirt-crew',
            },
            {
              label: '하의',
              value: styledOutfit.bottom,
              icon: 'human-male',
            },
            {
              label: '외투',
              value: styledOutfit.outer,
              icon: 'hanger',
            },
            {
              label: '신발',
              value: styledOutfit.shoes,
              icon: 'shoe-sneaker',
            },
          ].map((item) => (

            <View
              key={item.label}
              style={styles.outfitDetailItem}
            >

              <MaterialCommunityIcons
                name={item.icon}
                size={25}
                color="white"
              />

              <View style={styles.outfitDetailTextContainer}>

                <Text style={styles.outfitDetailLabel}>
                  {item.label}
                </Text>

                <Text style={styles.outfitDetailValue}>
                  {item.value}
                </Text>

              </View>

            </View>

          ))}


          {styledOutfit.accessory ? (

            <View style={styles.outfitAccessory}>

              <MaterialCommunityIcons
                name="bag-personal"
                size={21}
                color="white"
              />

              <Text style={styles.outfitAccessoryText}>
                추가 준비: {styledOutfit.accessory}
              </Text>

            </View>

          ) : null}

        </View>

      )}


      {/* 시간대별 코디 */}

      <View style={styles.timeOutfitSection}>

        <Text style={styles.outfitDetailTitle}>
          시간대별 외출 코디
        </Text>

        <Text style={styles.timeOutfitSubtitle}>
          예보 기온과 체감온도를 반영한 추천이에요.
        </Text>


        {timePeriodOutfits.map((period) => (

          <View
            key={period.id}
            style={styles.timeOutfitCard}
          >

            <View style={styles.timeOutfitHeader}>

              <View style={styles.timeOutfitPeriod}>

                <MaterialCommunityIcons
                  name={period.icon}
                  size={23}
                  color="white"
                />

                <Text style={styles.timeOutfitTitle}>
                  {period.name}
                </Text>

              </View>

              <Text style={styles.timeOutfitTime}>
  {period.dateLabel} {period.time}
</Text>

            </View>


            <View style={styles.timeOutfitTemperature}>

              <Text style={styles.timeOutfitTemp}>
                {formatNumber(period.temperature, 0)}°C
              </Text>

              <Text style={styles.timeOutfitFeels}>
                체감 {formatNumber(period.feelsLike, 0)}°C
              </Text>

              <Text style={styles.timeOutfitRain}>
                강수 {period.rainProbability}%
              </Text>

            </View>


            <View style={styles.timeOutfitDescription}>

              <Text style={styles.timeOutfitClothing}>
                {period.outfit.top}
              </Text>

              <Text style={styles.timeOutfitClothing}>
                {period.outfit.bottom}
              </Text>

              <Text style={styles.timeOutfitClothing}>
                {period.outfit.outer}
              </Text>

            </View>

            {period.outfit.accessory ? (

              <Text style={styles.timeOutfitAccessory}>
                <Text>준비물: </Text>
                {period.outfit.accessory}
              </Text>

            ) : null}

          </View>

        ))}

      </View>

    </View>

  </View>

)}


{/* 의상 추천 */}

{clothingRecommendation ? (

  <View style={styles.clothingContainer}>

    <View style={styles.clothingCard}>

      <View style={styles.clothingHeader}>

        <MaterialCommunityIcons
          name="hanger"
          size={27}
          color="white"
        />

        <Text style={styles.clothingTitle}>
          오늘의 옷차림 추천
        </Text>

      </View>


      <Text style={styles.clothingDescription}>
        {clothingRecommendation.description}
      </Text>


      {/* 체감온도 */}

      <View style={styles.feelsLikeContainer}>

        <View>

          <Text style={styles.feelsLikeLabel}>
            현재 기온
          </Text>

          <Text style={styles.feelsLikeValue}>
            {formatNumber(clothingRecommendation.temperature)}°C
          </Text>

        </View>


        <View style={styles.feelsLikeDivider} />


        <View>

          <Text style={styles.feelsLikeLabel}>
            체감온도
          </Text>

          <Text style={styles.feelsLikeValue}>
            {formatNumber(clothingRecommendation.feelsLike)}°C
          </Text>

        </View>

      </View>


      {/* 상의 */}

      <View style={styles.clothingItem}>

        <MaterialCommunityIcons
          name="tshirt-crew"
          size={28}
          color="white"
        />

        <View style={styles.clothingTextContainer}>

          <Text style={styles.clothingLabel}>
            상의
          </Text>

          <Text style={styles.clothingValue}>
            {clothingRecommendation.top}
          </Text>

        </View>

      </View>


      {/* 하의 */}

      <View style={styles.clothingItem}>

        <MaterialCommunityIcons
          name="human-male"
          size={28}
          color="white"
        />

        <View style={styles.clothingTextContainer}>

          <Text style={styles.clothingLabel}>
            하의
          </Text>

          <Text style={styles.clothingValue}>
            {clothingRecommendation.bottom}
          </Text>

        </View>

      </View>


      {/* 외투 */}

      <View style={styles.clothingItem}>

        <MaterialCommunityIcons
          name="coat-rack"
          size={28}
          color="white"
        />

        <View style={styles.clothingTextContainer}>

          <Text style={styles.clothingLabel}>
            외투
          </Text>

          <Text style={styles.clothingValue}>
            {clothingRecommendation.outer}
          </Text>

        </View>

      </View>


      {/* 날씨 준비물 */}

      <View style={styles.preparationContainer}>

        <View style={styles.preparationHeader}>

          <MaterialCommunityIcons
            name="bag-personal"
            size={23}
            color="white"
          />

          <Text style={styles.preparationTitle}>
            날씨별 준비물
          </Text>

        </View>


        {clothingRecommendation.items.map((item, index) => (

          <View
            key={index}
            style={styles.preparationItem}
          >

            <MaterialCommunityIcons
              name="check-circle-outline"
              size={17}
              color="#D7E8F8"
            />

            <Text style={styles.preparationText}>
              {item}
            </Text>

          </View>

        ))}

      </View>


      {/* 강수 정보 */}

      <View style={styles.clothingRainContainer}>

        <MaterialCommunityIcons
          name="weather-rainy"
          size={21}
          color="white"
        />

        <Text style={styles.clothingRainText}>
          향후 약 9시간 강수 확률 최대 {clothingRecommendation.rainProbability}%
        </Text>

      </View>

    </View>

  </View>

) : null}

{/* 활동별 날씨 지수 */}

{weatherData && (

  <View style={styles.activityContainer}>

    <View style={styles.activityCard}>

      <Text style={styles.activityTitle}>
        활동별 날씨 지수
      </Text>

      <Text style={styles.activitySubtitle}>
        현재 날씨를 바탕으로 야외 활동에 적합한 정도를 계산해요.
      </Text>

      {/* 현재 활동 지수 */}

      <View style={styles.activityList}>

        {ACTIVITY_LIST.map((activity) => {

          const result = currentActivityIndexes?.[activity.id];

          if (!result) return null;

          const scoreColor = getActivityScoreColor(result.score);

          return (

            <View
              key={activity.id}
              style={styles.activityItem}
            >

              <View style={styles.activityHeader}>

                <View style={styles.activityIconContainer}>

                  <MaterialCommunityIcons
                    name={activity.icon}
                    size={22}
                    color="white"
                  />

                </View>

                <Text style={styles.activityName}>
                  {activity.name}
                </Text>

                <View style={{ alignItems: 'flex-end' }}>

                  <Text
                    style={[
                      styles.activityScore,
                      { color: scoreColor },
                    ]}
                  >
                    {result.score}
                    <Text style={{ fontSize: 12 }}>
                      /100
                    </Text>
                  </Text>

                  <Text style={styles.activityGrade}>
                    {result.grade}
                  </Text>

                </View>

              </View>

              {/* 점수 막대 */}

              <View style={styles.activityProgressBackground}>

                <View
                  style={[
                    styles.activityProgressFill,
                    {
                      width: `${result.score}%`,
                      backgroundColor: scoreColor,
                    },
                  ]}
                />

              </View>

              {/* 주의 사항 */}

              {result.warnings?.length > 0 && (

                <View>

                  {result.warnings.map((warning, index) => (

                    <Text
                      key={index}
                      style={styles.activityWarning}
                    >
                      ⚠ {warning}
                    </Text>

                  ))}

                </View>

              )}

              {/* 일부 데이터가 없을 때 */}

              {result.isEstimated && (

                <Text style={styles.activityEstimated}>
                  일부 날씨 정보가 없어 나머지 데이터로 계산했어요.
                </Text>

              )}

            </View>

          );

        })}

      </View>


      {/* 3시간 간격 활동 지수 */}

      <View style={styles.activityHourlySection}>

        <Text style={styles.activityHourlyTitle}>
          시간별 활동 지수
        </Text>

        <Text style={styles.activitySubtitle}>
          OpenWeather 예보를 이용한 3시간 간격 예상 지수예요.
        </Text>

        {/* 활동 선택 */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.styleSelector}
        >

          {ACTIVITY_LIST.map((activity) => {

            const selected = selectedActivity === activity.id;

            return (

              <Pressable
                key={activity.id}
                onPress={() => setSelectedActivity(activity.id)}
                style={[
                  styles.styleOption,
                  selected && styles.styleOptionSelected,
                ]}
              >

                <MaterialCommunityIcons
                  name={activity.icon}
                  size={20}
                  color="white"
                />

                <Text style={styles.styleOptionText}>
                  {activity.name}
                </Text>

                {selected && (

                  <MaterialCommunityIcons
                    name="check-circle"
                    size={14}
                    color="white"
                  />

                )}

              </Pressable>

            );

          })}

        </ScrollView>


        {/* 선택한 활동의 시간별 점수 */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.activityHourlyScroll}
        >

          {hourlyActivityIndexes?.map((item, index) => {

            const result = item.indexes?.[selectedActivity];

            if (!result) return null;

            const scoreColor = getActivityScoreColor(result.score);

            return (

              <View
                key={`${item.timestamp}-${index}`}
                style={styles.activityHourlyItem}
              >

                <Text style={styles.activityHourlyTime}>
                  {item.dateTime?.slice(5, 16) || '--'}
                </Text>

                <Text
                  style={[
                    styles.activityHourlyScore,
                    { color: scoreColor },
                  ]}
                >
                  {result.score}
                </Text>

                <Text style={styles.activityHourlyGrade}>
                  {result.grade}
                </Text>

              </View>

            );

          })}

        </ScrollView>

        <Text style={styles.activityEstimated}>
          시간별 대기질 예보는 제공되지 않아 현재 대기질을 참고해 계산해요.
        </Text>

      </View>

    </View>

  </View>

)}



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