
import React, {
  useEffect,
  useRef,
  useMemo,
} from 'react';

import {
  Animated,
  Easing,
  PanResponder,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import {
  useIsFocused,
  useNavigationState,
  useRoute,
  useNavigation,
} from '@react-navigation/native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import ActivityScreen from '../screens/ActivityScreen';
import StyleScreen from '../screens/StyleScreen';
import LocationScreen from '../screens/LocationScreen';

const Tab = createBottomTabNavigator();


const TAB_ICONS = {
  홈: 'weather-partly-cloudy',
  활동: 'run',
  코디: 'tshirt-crew-outline',
  지역: 'map-marker-outline',
};

const TAB_ORDER = ['홈', '활동', '코디', '지역'];

let previousTabIndex = null;


function SlideScreen({ children }) {
  const isFocused = useIsFocused();
  const route = useRoute();
  const navigation = useNavigation();
  const { theme } = useTheme();
const colors = theme.colors;

  const translateX = useRef(
    new Animated.Value(0)
  ).current;

  const routeIndex = TAB_ORDER.indexOf(route.name);

  const currentIndexRef = useRef(routeIndex);
  currentIndexRef.current = routeIndex;

  useEffect(() => {
    if (!isFocused) return;

    const index = routeIndex;

    if (previousTabIndex === null) {
      previousTabIndex = index;
      translateX.setValue(0);
      return;
    }

    const startPosition =
      index > previousTabIndex ? -20 : 20;

    previousTabIndex = index;

    translateX.stopAnimation();
    translateX.setValue(startPosition);

    Animated.timing(translateX, {
      toValue: 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

  }, [isFocused, routeIndex, translateX]);

  const panResponder = useMemo(() => {
    return PanResponder.create({

      onMoveShouldSetPanResponder: (
        evt,
        gestureState
      ) => {
        const { dx, dy } = gestureState;

        return (
          Math.abs(dx) > 12 &&
          Math.abs(dx) > Math.abs(dy) * 1.5
        );
      },

      onPanResponderRelease: (
        evt,
        gestureState
      ) => {
        const { dx, vx } = gestureState;

        const index = currentIndexRef.current;

        let nextIndex = index;

        // 오른쪽으로 밀기 → 왼쪽 탭
        if (dx > 35 || vx > 0.45) {
          nextIndex = index - 1;
        }

        // 왼쪽으로 밀기 → 오른쪽 탭
        else if (dx < -35 || vx < -0.45) {
          nextIndex = index + 1;
        }

        // 탭 범위 확인
        if (
          nextIndex >= 0 &&
          nextIndex < TAB_ORDER.length &&
          nextIndex !== index
        ) {
          navigation.navigate(TAB_ORDER[nextIndex]);
        }
      },

      onPanResponderTerminate: () => {},

      onPanResponderTerminationRequest: () => true,

    });
  }, [navigation]);

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={{
        flex: 1,
        backgroundColor: colors.background,
        transform: [
          { translateX },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}


function withSlide(Screen) {
  return function SlideWrapper(props) {
    return (
      <SlideScreen>
        <Screen {...props} />
      </SlideScreen>
    );
  };
}

const HomeScreenWithSlide = withSlide(HomeScreen);
const ActivityScreenWithSlide = withSlide(ActivityScreen);
const StyleScreenWithSlide = withSlide(StyleScreen);
const LocationScreenWithSlide = withSlide(LocationScreen);

export default function BottomTabNavigator() {
   const { theme } = useTheme();
  const colors = theme.colors;

  const activeTintColor =
    theme.mode === 'light'
      ? colors.primaryStrong
      : colors.primary;

  return (
    <Tab.Navigator
      initialRouteName="홈"

      sceneContainerStyle={{
  backgroundColor: colors.background,
}}

      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarHideOnKeyboard: true,

       tabBarActiveTintColor: activeTintColor,
tabBarInactiveTintColor: colors.textSecondary,

tabBarStyle: {
  height: 50,
  paddingTop: 8,
  paddingBottom: 8,
  backgroundColor: colors.card,
  borderTopColor: colors.line,
  borderTopWidth: 1,
  elevation: 0,
},

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 2,
        },

        tabBarIcon: ({ color, focused }) => (
          <MaterialCommunityIcons
            name={TAB_ICONS[route.name]}
            size={focused ? 25 : 23}
            color={color}
          />
        ),
      })}
    >
      <Tab.Screen
        name="홈"
        component={HomeScreenWithSlide}
      />

      <Tab.Screen
        name="활동"
        component={ActivityScreenWithSlide}
      />

      <Tab.Screen
        name="코디"
        component={StyleScreenWithSlide}
      />

      <Tab.Screen
        name="지역"
        component={LocationScreenWithSlide}
      />
    </Tab.Navigator>
  );
}
