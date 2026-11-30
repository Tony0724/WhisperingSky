import {
  getForecastDate,
  getDateKey,
  getForecastTime,
  getWeekday,
  getDateLabel,
} from './weatherUtils';

// 일별 예보 데이터 정리
export const getDailyForecast = (forecastData) => {
  if (!forecastData?.list) return [];

  const timezoneOffset = forecastData.city?.timezone || 0;
  const grouped = {};

  forecastData.list.forEach((item) => {
    const date = getForecastDate(item.dt, timezoneOffset);
    const key = getDateKey(date);

    if (!grouped[key]) {
      grouped[key] = {
        key,
        date,
        items: [],
        min: item.main.temp_min,
        max: item.main.temp_max,
        pop: item.pop || 0,
      };
    }

    grouped[key].items.push(item);

    grouped[key].min = Math.min(
      grouped[key].min,
      item.main.temp_min
    );

    grouped[key].max = Math.max(
      grouped[key].max,
      item.main.temp_max
    );

    grouped[key].pop = Math.max(
      grouped[key].pop,
      item.pop || 0
    );
  });

  return Object.values(grouped).map((day) => {
    // 정오에 가장 가까운 예보를 대표 날씨로 선정
    const representative = day.items.reduce((closest, item) => {
      const hour = getForecastDate(
        item.dt,
        timezoneOffset
      ).getUTCHours();

      const closestHour = getForecastDate(
        closest.dt,
        timezoneOffset
      ).getUTCHours();

      return Math.abs(hour - 12) < Math.abs(closestHour - 12)
        ? item
        : closest;
    });

    return {
      ...day,
      weather: representative?.weather?.[0],
    };
  });
};

// 시간대별 예보 정리
export const getTimePeriodForecasts = (forecastData) => {
  if (!forecastData?.list) return [];

  const timezoneOffset = forecastData.city?.timezone || 0;

  const now = new Date(Date.now() + timezoneOffset * 1000);

  const todayKey = getDateKey(now);

  const tomorrow = new Date(now);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

  const tomorrowKey = getDateKey(tomorrow);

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

  return periods.map((period) => {
    const candidates = forecastData.list.filter((item) => {
      const forecastDate = getForecastDate(
        item.dt,
        timezoneOffset
      );

      const forecastHour = forecastDate.getUTCHours();

      return (
        item.dt >= Date.now() / 1000 &&
        forecastHour >= period.startHour &&
        forecastHour < period.endHour
      );
    });

    const selectedForecast = candidates.reduce(
      (closest, item) => {
        if (!closest || item.dt < closest.dt) {
          return item;
        }

        return closest;
      },
      null
    );

    if (!selectedForecast) {
      return {
        ...period,
        forecast: null,
        time: null,
        date: null,
        dateLabel: null,
        dateKey: null,
      };
    }

    const date = getForecastDate(
      selectedForecast.dt,
      timezoneOffset
    );

    const dateKey = getDateKey(date);

    return {
      ...period,
      forecast: selectedForecast,
      time: getForecastTime(
        selectedForecast.dt,
        timezoneOffset
      ),
      date,
      dateLabel: getDateLabel(
        date,
        todayKey,
        tomorrowKey
      ),
      dateKey,
    };
  });
};