
import React, { useState } from 'react';

import {
  Text,
  View,
  ScrollView,
  Pressable,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

import useAppStyles from '../hooks/useAppStyles';

const ACTIVITY_LIST = [
  { id: 'running', name: '달리기', icon: 'run' },
  { id: 'cycling', name: '자전거', icon: 'bike' },
  { id: 'outing', name: '나들이', icon: 'walk' },
  { id: 'hiking', name: '등산', icon: 'hiking' },
];

const getActivityScoreColor = (score) => {
  if (score >= 90) return '#65D6A2';
  if (score >= 75) return '#A5D878';
  if (score >= 60) return '#F2CF70';
  if (score >= 40) return '#F29B68';

  return '#F07878';
};

export default function ActivityIndex({
  weatherData,
  currentActivityIndexes,
  hourlyActivityIndexes,
}) {
  const [selectedActivity, setSelectedActivity] = useState('running');

  const styles = useAppStyles();
  const { theme } = useTheme();

  const iconColor =
    theme.colors.primaryText ||
    theme.colors.primaryStrong ||
    theme.colors.primary;

  if (!weatherData) return null;

  return (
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
                      color={iconColor}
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
                    color={selected ? 'white' : iconColor}
                  />

                  <Text
                    style={[
                      styles.styleOptionText,
                      {
                        color: selected
                          ? 'white'
                          : theme.colors.text,
                      },
                    ]}
                  >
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
  );
}
