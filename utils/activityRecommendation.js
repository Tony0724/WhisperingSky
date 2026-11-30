
const ACTIVITY_INFO = {
  running: {
    name: '달리기',
    icon: 'run',
  },
  cycling: {
    name: '자전거',
    icon: 'bike',
  },
  outing: {
    name: '나들이',
    icon: 'walk',
  },
  hiking: {
    name: '등산',
    icon: 'hiking',
  },
};

const DAYTIME_ACTIVITIES = ['outing', 'hiking'];

const getLocalDateKey = (timestamp, timezoneOffset = 0) => {
  const date = new Date(
    (timestamp + timezoneOffset) * 1000
  );

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0'),
  ].join('-');
};

const getLocalHour = (timestamp, timezoneOffset = 0) => {
  const date = new Date(
    (timestamp + timezoneOffset) * 1000
  );

  return date.getUTCHours();
};

const formatHour = (hour) => {
  if (hour === 0) return '오전 12시';
  if (hour < 12) return `오전 ${hour}시`;
  if (hour === 12) return '오후 12시';

  return `오후 ${hour - 12}시`;
};

const getGrade = (score) => {
  if (score >= 90) return '매우 적합';
  if (score >= 80) return '적합';
  if (score >= 70) return '무난';
  if (score >= 60) return '주의';

  return '추천하지 않음';
};

// 특정 날짜의 시간별 예보 가져오기
const getActivityForecastsForDate = (
  hourlyIndexes,
  weatherData,
  dayOffset = 0
) => {
  if (!Array.isArray(hourlyIndexes) || !weatherData?.dt) {
    return [];
  }

  const timezoneOffset = weatherData.timezone || 0;

  const targetKey = getLocalDateKey(
    weatherData.dt + dayOffset * 86400,
    timezoneOffset
  );

  return hourlyIndexes.filter((item) => {
    if (!Number.isFinite(item.timestamp)) {
      return false;
    }

    return (
      getLocalDateKey(
        item.timestamp,
        timezoneOffset
      ) === targetKey
    );
  });
};

// 오늘의 시간별 예보
export const getTodayActivityForecasts = (
  hourlyIndexes,
  weatherData
) => {
  return getActivityForecastsForDate(
    hourlyIndexes,
    weatherData,
    0
  );
};

// 내일의 시간별 예보
export const getTomorrowActivityForecasts = (
  hourlyIndexes,
  weatherData
) => {
  return getActivityForecastsForDate(
    hourlyIndexes,
    weatherData,
    1
  );
};

// 특정 날짜의 활동별 최적 시간 계산
const getBestActivityTimesForDate = (
  hourlyIndexes,
  weatherData,
  dayOffset = 0
) => {
  const forecasts = getActivityForecastsForDate(
    hourlyIndexes,
    weatherData,
    dayOffset
  );

  if (forecasts.length === 0) {
    return [];
  }

  const timezoneOffset = weatherData.timezone || 0;

  return Object.keys(ACTIVITY_INFO)
    .map((activityKey) => {
      const candidates = forecasts
        .map((item) => {
          const result = item.indexes?.[activityKey];

          if (!result || !Number.isFinite(result.score)) {
            return null;
          }

          const hour = getLocalHour(
            item.timestamp,
            timezoneOffset
          );

          // 등산과 나들이는 오전 6시~오후 6시만 허용
          if (
            DAYTIME_ACTIVITIES.includes(activityKey) &&
            (hour < 6 || hour >= 18)
          ) {
            return null;
          }

          return {
            timestamp: item.timestamp,
            score: result.score,
            grade: result.grade,
            hour,
          };
        })
        .filter(Boolean);

      if (candidates.length === 0) {
        return null;
      }

      const best = candidates.reduce((highest, current) =>
        current.score > highest.score
          ? current
          : highest
      );

      return {
        key: activityKey,
        name: ACTIVITY_INFO[activityKey].name,
        icon: ACTIVITY_INFO[activityKey].icon,
        score: best.score,
        grade: getGrade(best.score),
        timestamp: best.timestamp,
        hour: best.hour,
        timeLabel: formatHour(best.hour),
      };
    })
    .filter(Boolean);
};

// 오늘의 활동별 추천 시간
export const getBestActivityTimes = (
  hourlyIndexes,
  weatherData
) => {
  return getBestActivityTimesForDate(
    hourlyIndexes,
    weatherData,
    0
  );
};

// 내일의 활동별 추천 시간
export const getTomorrowBestActivityTimes = (
  hourlyIndexes,
  weatherData
) => {
  return getBestActivityTimesForDate(
    hourlyIndexes,
    weatherData,
    1
  );
};

// 날짜별 최적 활동 선정
const getBestActivityForDate = (
  recommendations,
  emptyMessage
) => {
  if (recommendations.length === 0) {
    return {
      isRecommended: false,
      message: emptyMessage,
    };
  }

  const best = recommendations.reduce((highest, current) =>
    current.score > highest.score
      ? current
      : highest
  );

  if (best.score < 60) {
    return {
      ...best,
      isRecommended: false,
      message: '야외 활동에 적합한 시간이 부족해요.',
    };
  }

  return {
    ...best,
    isRecommended: true,
    message: `${best.timeLabel}에 ${best.name}하기 좋아요.`,
  };
};

// 오늘의 최적 활동
export const getTodayBestActivity = (
  hourlyIndexes,
  weatherData
) => {
  const recommendations = getBestActivityTimes(
    hourlyIndexes,
    weatherData
  );

  return getBestActivityForDate(
    recommendations,
    '오늘은 더 이상 추천할 시간별 예보가 없어요.'
  );
};

// 내일의 최적 활동
export const getTomorrowBestActivity = (
  hourlyIndexes,
  weatherData
) => {
  const recommendations = getTomorrowBestActivityTimes(
    hourlyIndexes,
    weatherData
  );

  return getBestActivityForDate(
    recommendations,
    '내일의 시간별 예보를 확인할 수 없어요.'
  );
};
