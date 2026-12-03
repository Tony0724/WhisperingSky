import React from 'react';

import {
  Text,
  View,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import useAppStyles from '../hooks/useAppStyles';

import { formatNumber } from '../utils/weatherUtils';
import { useTheme } from '../context/ThemeContext';

export default function ClothingRecommendation({
  clothingRecommendation,
}) {

const styles = useAppStyles();
const { theme } = useTheme();
const iconColor =
  theme.colors.primaryText ||
  theme.colors.primaryStrong ||
  theme.colors.primary;

  if (!clothingRecommendation) return null;

  return (
    <View style={styles.clothingContainer}>
      <View style={styles.clothingCard}>
        <View style={styles.clothingHeader}>
          <MaterialCommunityIcons
            name="hanger"
            size={27}
            color={iconColor}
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
            color={iconColor}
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
            color={iconColor}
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
            color={iconColor}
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
              color={iconColor}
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
            color={iconColor}
          />

          <Text style={styles.clothingRainText}>
            향후 약 9시간 강수 확률 최대 {clothingRecommendation.rainProbability}%
          </Text>
        </View>
      </View>
    </View>
  );
}