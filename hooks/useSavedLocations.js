import { useCallback, useEffect, useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { getWeatherData } from '../api';

const STORAGE_KEY = '@WhisperingSky/savedLocations';
const MAX_LOCATIONS = 10;

export default function useSavedLocations() {
  const [locations, setLocations] = useState([]);
  const [weatherData, setWeatherData] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [storageReady, setStorageReady] = useState(false);

  // 저장된 지역 불러오기
  useEffect(() => {
    const loadLocations = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsed = JSON.parse(saved);

          if (Array.isArray(parsed)) {
            setLocations(parsed.slice(0, MAX_LOCATIONS));
          }
        }
      } catch (error) {
        console.error('저장 지역 불러오기 실패:', error);
      } finally {
        setLoading(false);
        setStorageReady(true);
      }
    };

    loadLocations();
  }, []);

  // 지역 정보 저장
  const persistLocations = async (nextLocations) => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(nextLocations)
    );
  };

  // 지역 추가
  const addLocation = useCallback(async (location) => {
    if (
      !location ||
      !Number.isFinite(location.latitude) ||
      !Number.isFinite(location.longitude)
    ) {
      return {
        success: false,
        message: '올바른 지역 정보가 아닙니다.',
      };
    }

    const isDuplicate = locations.some(item => {
      const latitudeDifference =
        Math.abs(item.latitude - location.latitude);

      const longitudeDifference =
        Math.abs(item.longitude - location.longitude);

      return (
        latitudeDifference < 0.0005 &&
        longitudeDifference < 0.0005
      );
    });

    if (isDuplicate) {
      return {
        success: false,
        message: '이미 저장한 지역입니다.',
      };
    }

    if (locations.length >= MAX_LOCATIONS) {
      return {
        success: false,
        message: '지역은 최대 10개까지 저장할 수 있습니다.',
      };
    }

    const nextLocations = [
      ...locations,
      {
        ...location,
        id: `${location.latitude.toFixed(5)},${location.longitude.toFixed(5)}`,
      },
    ];

    try {
      await persistLocations(nextLocations);
      setLocations(nextLocations);

      return {
        success: true,
        message: '지역을 저장했습니다.',
      };
    } catch (error) {
      console.error('지역 저장 실패:', error);

      return {
        success: false,
        message: '지역을 저장하지 못했습니다.',
      };
    }
  }, [locations]);

  // 지역 삭제
  const removeLocation = useCallback(async (id) => {
    const nextLocations = locations.filter(
      item => item.id !== id
    );

    try {
      await persistLocations(nextLocations);
      setLocations(nextLocations);

      setWeatherData(previous => {
        const next = { ...previous };
        delete next[id];
        return next;
      });

      return true;
    } catch (error) {
      console.error('지역 삭제 실패:', error);
      return false;
    }
  }, [locations]);

  // 저장 지역 날씨 새로고침
  const refreshWeather = useCallback(async () => {
    if (locations.length === 0) {
      setWeatherData({});
      return;
    }

    setRefreshing(true);

    try {
      const results = await Promise.all(
        locations.map(async location => {
          try {
            const data = await getWeatherData(
              location.latitude,
              location.longitude
            );

            return {
              id: location.id,
              data,
            };
          } catch (error) {
            console.warn(
              `${location.name} 날씨 조회 실패:`,
              error
            );

            return {
              id: location.id,
              error: error.message || '날씨 조회 실패',
            };
          }
        })
      );

      setWeatherData(previous => {
        const next = { ...previous };

        results.forEach(result => {
          if (result.data) {
            next[result.id] = {
              data: result.data,
              error: null,
            };
          } else {
            next[result.id] = {
              ...next[result.id],
              error: result.error,
            };
          }
        });

        return next;
      });
    } finally {
      setRefreshing(false);
    }
  }, [locations]);

  // 저장 목록을 불러온 뒤 날씨 조회
  useEffect(() => {
    if (!storageReady) return;

    refreshWeather();
  }, [storageReady, locations, refreshWeather]);

  return {
    locations,
    weatherData,
    loading,
    refreshing,
    addLocation,
    removeLocation,
    refreshWeather,
    maxLocations: MAX_LOCATIONS,
  };
}