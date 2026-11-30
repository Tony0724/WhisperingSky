// 일정 시간이 지나면 대기 중인 작업을 시간 초과 처리
export const withTimeout = (promise, timeout, message) => {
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
export const formatNumber = (value, digits = 1) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '--';
  }

  return value.toFixed(digits);
};

// 예보 시각을 해당 지역의 시간대로 변환
export const getForecastDate = (timestamp, timezoneOffset = 0) => {
  return new Date((timestamp + timezoneOffset) * 1000);
};

// 날짜를 YYYY-MM-DD 형식으로 변환
export const getDateKey = (date) => {
  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0'),
  ].join('-');
};

// 예보 시간 표시
export const getForecastTime = (timestamp, timezoneOffset = 0) => {
  const date = getForecastDate(timestamp, timezoneOffset);
  const hour = date.getUTCHours();

  return `${String(hour).padStart(2, '0')}:00`;
};

// 요일 표시
export const getWeekday = (date) => {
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
export const getDateLabel = (date, todayKey, tomorrowKey) => {
  const key = getDateKey(date);

  if (key === todayKey) return '오늘';
  if (key === tomorrowKey) return '내일';

  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
};

// 미세먼지 등급 판정
export const getDustGrade = (value, type) => {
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
export const getAqiGrade = (aqi) => {
  const grades = {
    1: '좋음',
    2: '양호',
    3: '보통',
    4: '나쁨',
    5: '매우 나쁨',
  };

  return grades[aqi] || '정보 없음';
};