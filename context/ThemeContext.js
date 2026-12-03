
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Appearance,
  View,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  lightTheme,
  darkTheme,
} from '../theme';

const ThemeContext = createContext(null);

const THEME_STORAGE_KEY = '@whisperingsky_theme';

export function ThemeProvider({ children }) {
  const [themePreference, setThemePreference] = useState('system');

  const [systemTheme, setSystemTheme] = useState(
    Appearance.getColorScheme() || 'light'
  );

  const [initialized, setInitialized] = useState(false);

  // 저장된 테마 설정 불러오기
  useEffect(() => {
    const loadThemePreference = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(
          THEME_STORAGE_KEY
        );

        if (
          savedTheme === 'light' ||
          savedTheme === 'dark' ||
          savedTheme === 'system'
        ) {
          setThemePreference(savedTheme);
        }
      } catch (error) {
        console.log('테마 설정 불러오기 실패:', error);
      } finally {
        setInitialized(true);
      }
    };

    loadThemePreference();
  }, []);

  // 기기 테마 변경 감지
  useEffect(() => {
    const subscription = Appearance.addChangeListener(
      ({ colorScheme }) => {
        setSystemTheme(colorScheme || 'light');
      }
    );

    return () => subscription.remove();
  }, []);

  // 테마 설정 저장 및 변경
  const changeTheme = async (mode) => {
    if (
      mode !== 'system' &&
      mode !== 'light' &&
      mode !== 'dark'
    ) {
      return;
    }

    setThemePreference(mode);

    try {
      await AsyncStorage.setItem(
        THEME_STORAGE_KEY,
        mode
      );
    } catch (error) {
      console.log('테마 설정 저장 실패:', error);
    }
  };

  // 실제 적용할 테마 결정
  const activeMode =
    themePreference === 'system'
      ? systemTheme
      : themePreference;

  const theme = useMemo(() => {
    return activeMode === 'dark'
      ? darkTheme
      : lightTheme;
  }, [activeMode]);

  const value = {
    theme,
    themePreference,
    activeMode,
    changeTheme,
    initialized,
  };

  // 저장된 테마를 확인하기 전까지 앱 화면 표시 대기
  if (!initialized) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
        }}
      />
    );
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useTheme must be used inside ThemeProvider.'
    );
  }

  return context;
}
