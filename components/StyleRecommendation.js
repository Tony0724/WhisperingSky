
import React from 'react';

import {
  ScrollView,
  Text,
  Image,
  View,
  Pressable,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import useAppStyles from '../hooks/useAppStyles';
import { useTheme } from '../context/ThemeContext';

import { formatNumber } from '../utils/weatherUtils';

import { CLOTHING_STYLES } from '../utils/clothingUtils';

export default function StyleRecommendation({
  selectedStyle,
  setSelectedStyle,
  currentStyle,
  styledOutfit,
  timePeriodOutfits,
}) {

  const styles = useAppStyles();
  const { theme } = useTheme();

  const iconColor =
    theme.colors.primaryText ||
    theme.colors.primaryStrong ||
    theme.colors.primary;

  return (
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
                  color={iconColor}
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
                  color={iconColor}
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
                    color={iconColor}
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
  );
}
