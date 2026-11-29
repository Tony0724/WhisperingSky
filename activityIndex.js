
import activityConfig from './activityConfig';

// 점수를 0~100 범위로 제한
const clamp = (value, min = 0, max = 100) =>
  Math.max(min, Math.min(max, value));

// 적정 범위에서는 100점,
// 범위를 벗어나면 거리에 따라 점수 감소
const rangeScore = (value, range) => {
  if (!Number.isFinite(value)) return null;

  const { min, max, falloff } = range;

  if (value >= min && value <= max) return 100;

  const distance =
    value < min ? min - value : value - max;

  return clamp(100 - (distance / falloff) * 100);
};

// 습도 점수
const humidityScore = (value, range) => {
  if (!Number.isFinite(value)) return null;

  const { min, max, falloff } = range;

  if (value >= min && value <= max) return 100;

  const distance =
    value < min ? min - value : value - max;

  return clamp(100 - (distance / falloff) * 100);
};

// 풍속 점수
const windScore = (value, range) => {
  if (!Number.isFinite(value)) return null;

  const { idealMax, badAt } = range;

  if (value <= idealMax) return 100;

  return clamp(
    100 - ((value - idealMax) / (badAt - idealMax)) * 100
  );
};

// 강수 확률 점수
const precipitationScore = (pop) => {
  if (!Number.isFinite(pop)) return null;

  const probability = pop <= 1 ? pop * 100 : pop;

  if (probability <= 10) return 100;
  if (probability <= 30) return 85;
  if (probability <= 50) return 65;
  if (probability <= 70) return 40;

  return 15;
};

// 현재 강수 상태를 이용한 점수
const currentRainScore = (weather, rain) => {
  const rainAmount =
    rain?.['1h'] ??
    rain?.['3h'] ??
    0;

  const weatherId = weather?.id;

  if (
    Number.isFinite(weatherId) &&
    (weatherId >= 200 && weatherId < 700)
  ) {
    if (rainAmount >= 7.5) return 15;
    if (rainAmount >= 2.5) return 30;
    if (rainAmount > 0) return 50;

    return 40;
  }

  if (rainAmount >= 7.5) return 15;
  if (rainAmount >= 2.5) return 30;
  if (rainAmount > 0) return 65;

  return 100;
};

// 대기질 점수
const airQualityScore = (aqi) => {
  if (!Number.isFinite(aqi)) return null;

  const scores = {
    1: 100,
    2: 85,
    3: 60,
    4: 30,
    5: 10,
  };

  return scores[aqi] ?? null;
};

// 점수에 따른 등급
const getGrade = (score) => {
  if (score >= 90) return '매우 좋음';
  if (score >= 75) return '좋음';
  if (score >= 60) return '보통';
  if (score >= 40) return '나쁨';

  return '매우 나쁨';
};

// 위험 조건 확인
const getWarnings = (weather, airData) => {
  const warnings = [];

  const temp = weather?.main?.temp;
  const feelsLike = weather?.main?.feels_like;
  const wind = weather?.wind?.speed;
  const rain =
    weather?.rain?.['1h'] ??
    weather?.rain?.['3h'] ??
    0;

  const aqi = airData?.list?.[0]?.main?.aqi;

  if (Number.isFinite(temp) && temp >= 35) {
    warnings.push('폭염에 주의하세요.');
  }

  if (Number.isFinite(temp) && temp <= -10) {
    warnings.push('매우 낮은 기온에 주의하세요.');
  }

  if (Number.isFinite(feelsLike) && feelsLike >= 35) {
    warnings.push('높은 체감 온도에 주의하세요.');
  }

  if (Number.isFinite(wind) && wind >= 15) {
    warnings.push('강한 바람에 주의하세요.');
  }

  if (Number.isFinite(rain) && rain >= 7.5) {
    warnings.push('강한 강수에 주의하세요.');
  }

  if (aqi === 5) {
    warnings.push('대기질이 매우 나쁩니다.');
  }

  return warnings;
};

// 개별 날씨 데이터로 활동 지수 계산
const calculateOne = (
  weather,
  airData,
  activityKey,
  options = {}
) => {
  const config = activityConfig[activityKey];

  if (!config || !weather?.main) {
    return null;
  }

  const airDataAvailable =
    Number.isFinite(airData?.list?.[0]?.main?.aqi);

  const values = {
    temperature: rangeScore(
      weather.main.temp,
      config.temperature
    ),

    feelsLike: rangeScore(
      weather.main.feels_like,
      config.feelsLike
    ),

    humidity: humidityScore(
      weather.main.humidity,
      config.humidity
    ),

    wind: windScore(
      weather.wind?.speed,
      config.wind
    ),

    precipitation: Number.isFinite(options.pop)
      ? precipitationScore(options.pop)
      : currentRainScore(
          weather.weather?.[0],
          weather.rain
        ),

    airQuality: airQualityScore(
      airData?.list?.[0]?.main?.aqi
    ),
  };

  let weightedTotal = 0;
  let availableWeight = 0;

  Object.entries(config.weights).forEach(([key, weight]) => {
    const score = values[key];

    if (Number.isFinite(score)) {
      weightedTotal += score * weight;
      availableWeight += weight;
    }
  });

  // 사용할 수 있는 데이터가 너무 적으면 계산하지 않음
  if (availableWeight < 0.6) {
    return null;
  }

  let finalScore = Math.round(
    weightedTotal / availableWeight
  );

  const warnings = options.isCurrent
    ? getWarnings(weather, airData)
    : [];

  // 안전 관련 경고가 있으면 높은 점수가 그대로 표시되지 않도록 제한
  if (warnings.length > 0) {
    finalScore = Math.min(finalScore, 59);
  }

  return {
    key: activityKey,
    name: config.name,
    score: finalScore,
    grade: getGrade(finalScore),
    details: values,
    warnings,
    isEstimated: availableWeight < 0.99,
  };
};

// 현재 활동 지수 4종 계산
export const calculateCurrentActivityIndexes = (
  weatherData,
  airData
) => {
  if (!weatherData?.main) return null;

  const result = {};

  Object.keys(activityConfig).forEach((key) => {
    result[key] = calculateOne(
      weatherData,
      airData,
      key,
      { isCurrent: true }
    );
  });

  return result;
};

// 시간별 활동 지수 계산
export const calculateHourlyActivityIndexes = (
  forecastData,
  airData
) => {
  if (!Array.isArray(forecastData?.list)) {
    return null;
  }

  return forecastData.list.map((item) => {
    const weather = {
      main: item.main,
      wind: item.wind,
      rain: item.rain,
      weather: item.weather,
    };

    const indexes = {};

    Object.keys(activityConfig).forEach((key) => {
      indexes[key] = calculateOne(
        weather,
        airData,
        key,
        { pop: item.pop }
      );
    });

    return {
      dateTime: item.dt_txt,
      timestamp: item.dt,
      indexes,
    };
  });
};
