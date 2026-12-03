// styles.js
// WhisperingSky - Clean Weather + Soft Glass

import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export function createStyles(theme) {
  const colors = theme.colors;

  const COLORS = {
    background: colors.background,
    backgroundSoft: colors.backgroundSecondary,
    card: colors.card,
    cardLight: colors.cardSecondary,
    cardElevated: colors.cardElevated,
    primary: colors.primary,
    primarySoft: colors.primaryText || colors.primarySoft,
    primaryStrong: colors.primaryStrong,
    text: colors.text,
    textSecondary: colors.textSecondary,
    textMuted: colors.textMuted,
    line: colors.line,
    white: colors.white,
    shadow: colors.shadow,
  };

  const CARD = {
    width: width - 32,
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.line,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 5,
  };

  const styles = StyleSheet.create({
    // Screen
    container: {
      flex: 1,
      backgroundColor: COLORS.background,
    },
    contentContainer: {
      paddingBottom: 36,
    },

    // Location header
    CityCurrentStyle: {
      textAlign: 'center',
      marginTop: 22,
      color: COLORS.textMuted,
      fontSize: 13,
      fontWeight: '600',
      letterSpacing: 1.1,
    },
    CityTextStyle: {
      textAlign: 'center',
      marginTop: 7,
      color: COLORS.text,
      fontSize: 27,
      fontWeight: '800',
      letterSpacing: -0.6,
    },

    // Current weather hero
    weatherMainDes: {
      textAlign: 'center',
      marginTop: 18,
      color: COLORS.primarySoft,
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: 0.2,
    },
    weatherIcon: {
      width: 190,
      height: 190,
      alignSelf: 'center',
      marginTop: -2,
    },
    tempText: {
      textAlign: 'center',
      marginTop: 0,
      color: COLORS.text,
      fontSize: 66,
      lineHeight: 76,
      fontWeight: '300',
      letterSpacing: -2.5,
    },
    tempHighless: {
      textAlign: 'center',
      marginTop: 8,
      color: COLORS.textSecondary,
      fontSize: 14,
      fontWeight: '500',
    },

    // Shared forecast cards
    forecastContainer: {
      alignItems: 'center',
      marginTop: 24,
    },
    forecastCard: {
      ...CARD,
    },
    forecastTitle: {
      color: COLORS.text,
      fontSize: 18,
      fontWeight: '800',
      letterSpacing: -0.3,
    },
    forecastSubtitle: {
      color: COLORS.textMuted,
      fontSize: 12,
      marginTop: 5,
      marginBottom: 15,
      lineHeight: 17,
    },
    forecastMessage: {
      color: COLORS.textSecondary,
      textAlign: 'center',
      paddingVertical: 22,
      fontSize: 13,
    },

    // Hourly forecast
    hourlyScroll: {
      paddingRight: 3,
    },
    hourlyItem: {
      width: 72,
      minHeight: 132,
      backgroundColor: COLORS.cardLight,
      borderRadius: 18,
      marginRight: 9,
      paddingVertical: 12,
      paddingHorizontal: 5,
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderColor: COLORS.line,
    },
    hourlyTime: {
      color: COLORS.textSecondary,
      fontSize: 12,
      fontWeight: '700',
    },
    hourlyIcon: {
      width: 48,
      height: 48,
    },
    hourlyIconPlaceholder: {
      width: 48,
      height: 48,
    },
    hourlyTemp: {
      color: COLORS.text,
      fontSize: 18,
      fontWeight: '800',
    },
    hourlyRainRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 3,
    },
    hourlyRain: {
      color: COLORS.primarySoft,
      fontSize: 10,
      marginLeft: 3,
      fontWeight: '600',
    },

    // Daily forecast
    dailyList: {
      marginTop: 3,
    },
    dailyItem: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 70,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.line,
      paddingVertical: 8,
    },
    dailyDateContainer: {
      width: 62,
    },
    dailyDate: {
      color: COLORS.text,
      fontSize: 13,
      fontWeight: '800',
    },
    dailyWeekday: {
      color: COLORS.textMuted,
      fontSize: 10,
      marginTop: 4,
    },
    dailyIcon: {
      width: 43,
      height: 43,
      marginHorizontal: 3,
    },
    dailyIconPlaceholder: {
      width: 43,
      height: 43,
      marginHorizontal: 3,
    },
    dailyWeatherContainer: {
      flex: 1,
      marginLeft: 3,
    },
    dailyDescription: {
      color: COLORS.textSecondary,
      fontSize: 11,
      fontWeight: '500',
    },
    dailyRainRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 5,
    },
    dailyRain: {
      color: COLORS.primarySoft,
      fontSize: 10,
      marginLeft: 3,
    },
    dailyTemperatureContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginLeft: 4,
    },
    dailyMinTemp: {
      color: COLORS.textMuted,
      fontSize: 12,
      fontWeight: '600',
    },
    temperatureBar: {
      width: 20,
      height: 4,
      borderRadius: 4,
      backgroundColor: COLORS.primary,
      marginHorizontal: 5,
    },
    dailyMaxTemp: {
      color: COLORS.text,
      fontSize: 12,
      fontWeight: '800',
    },

    // Activity weather indexes
    activityContainer: {
      alignItems: 'center',
      marginTop: 22,
    },
    activityCard: {
      ...CARD,
    },
    activityTitle: {
      color: COLORS.text,
      fontSize: 18,
      fontWeight: '800',
    },
    activitySubtitle: {
      color: COLORS.textMuted,
      fontSize: 11,
      marginTop: 6,
      lineHeight: 17,
    },
    activityList: {
      marginTop: 15,
    },
    activityItem: {
      backgroundColor: COLORS.cardLight,
      borderRadius: 17,
      padding: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: COLORS.line,
    },
    activityHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    activityIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 13,
      backgroundColor: COLORS.cardElevated,
      alignItems: 'center',
      justifyContent: 'center',
    },
    activityName: {
      color: COLORS.text,
      fontSize: 14,
      fontWeight: '800',
      marginLeft: 10,
      flex: 1,
    },
    activityScore: {
      fontSize: 23,
      fontWeight: '800',
    },
    activityGrade: {
      fontSize: 11,
      color: COLORS.textSecondary,
      marginTop: 3,
    },
    activityProgressBackground: {
      height: 7,
      backgroundColor: COLORS.cardElevated,
      borderRadius: 10,
      overflow: 'hidden',
      marginTop: 13,
    },
    activityProgressFill: {
      height: '100%',
      borderRadius: 10,
    },
    activityWarning: {
      color: colors.danger,
      fontSize: 11,
      lineHeight: 17,
      marginTop: 9,
    },
    activityEstimated: {
      color: COLORS.textMuted,
      fontSize: 10,
      marginTop: 8,
    },
    activityHourlySection: {
      marginTop: 20,
    },
    activityHourlyTitle: {
      color: COLORS.text,
      fontSize: 15,
      fontWeight: '800',
      marginBottom: 5,
    },
    activityHourlyScroll: {
      paddingVertical: 10,
      paddingRight: 3,
    },
    activityHourlyItem: {
      width: 105,
      backgroundColor: COLORS.cardLight,
      borderRadius: 16,
      padding: 11,
      marginRight: 9,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: COLORS.line,
    },
    activityHourlyTime: {
      color: COLORS.textSecondary,
      fontSize: 11,
      fontWeight: '700',
    },
    activityHourlyScore: {
      fontSize: 19,
      fontWeight: '800',
      marginTop: 9,
    },
    activityHourlyGrade: {
      color: COLORS.textMuted,
      fontSize: 10,
      marginTop: 3,
    },

    // Weather details
    weatherDetailContainer: {
      alignItems: 'center',
      marginTop: 22,
    },
    weatherDetailCard: {
      ...CARD,
    },
    weatherDetailTitle: {
      color: COLORS.text,
      fontSize: 18,
      fontWeight: '800',
      marginBottom: 15,
    },
    weatherDetailGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    weatherDetailItem: {
      width: '48.3%',
      backgroundColor: COLORS.cardLight,
      borderRadius: 17,
      padding: 13,
      marginBottom: 10,
      minHeight: 91,
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: COLORS.line,
    },
    weatherDetailHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    weatherDetailLabel: {
      color: COLORS.textSecondary,
      fontSize: 11,
      fontWeight: '700',
      marginLeft: 7,
    },
    weatherDetailValue: {
      color: COLORS.text,
      fontSize: 19,
      fontWeight: '800',
      marginTop: 10,
    },

    // Air quality
    airContainer: {
      alignItems: 'center',
      marginTop: 22,
      marginBottom: 12,
    },
    airCard: {
      ...CARD,
    },
    airTitle: {
      color: COLORS.text,
      fontSize: 18,
      fontWeight: '800',
    },
    airRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 16,
    },
    airItem: {
      width: '48.3%',
      backgroundColor: COLORS.cardLight,
      borderRadius: 18,
      padding: 13,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: COLORS.line,
    },
    airLabel: {
      color: COLORS.textSecondary,
      fontSize: 12,
      fontWeight: '700',
      marginTop: 8,
    },
    airValue: {
      color: COLORS.text,
      fontSize: 25,
      fontWeight: '800',
      marginTop: 9,
    },
    airUnit: {
      color: COLORS.textMuted,
      fontSize: 10,
    },
    airGrade: {
      color: COLORS.primarySoft,
      fontSize: 13,
      fontWeight: '800',
      marginTop: 8,
    },
    aqiContainer: {
      marginTop: 13,
      padding: 15,
      borderRadius: 17,
      backgroundColor: COLORS.cardLight,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: COLORS.line,
    },
    aqiTitle: {
      color: COLORS.textSecondary,
      fontSize: 12,
      fontWeight: '700',
    },
    aqiValue: {
      color: COLORS.text,
      fontSize: 25,
      fontWeight: '800',
      marginTop: 5,
    },
    aqiGrade: {
      color: COLORS.primarySoft,
      fontSize: 13,
      fontWeight: '700',
      marginTop: 3,
    },
    airDescription: {
      color: COLORS.textMuted,
      textAlign: 'center',
      fontSize: 10,
      marginTop: 13,
      lineHeight: 15,
    },
    airMessageContainer: {
      marginTop: 15,
      paddingVertical: 12,
    },
    airMessage: {
      color: COLORS.textSecondary,
      fontSize: 13,
      textAlign: 'center',
    },

    // Basic clothing recommendation
    clothingContainer: {
      alignItems: 'center',
      marginTop: 22,
    },
    clothingCard: {
      ...CARD,
    },
    clothingHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    clothingTitle: {
      color: COLORS.text,
      fontSize: 18,
      fontWeight: '800',
      marginLeft: 9,
    },
    clothingDescription: {
      color: COLORS.textSecondary,
      fontSize: 12,
      marginTop: 10,
      marginBottom: 15,
      lineHeight: 18,
    },
    feelsLikeContainer: {
      flexDirection: 'row',
      backgroundColor: COLORS.cardLight,
      borderRadius: 18,
      padding: 15,
      alignItems: 'center',
      justifyContent: 'space-around',
      marginBottom: 14,
    },
    feelsLikeLabel: {
      color: COLORS.textMuted,
      fontSize: 11,
      textAlign: 'center',
      fontWeight: '600',
    },
    feelsLikeValue: {
      color: COLORS.text,
      fontSize: 23,
      fontWeight: '800',
      marginTop: 5,
    },
    feelsLikeDivider: {
      width: 1,
      height: 43,
      backgroundColor: COLORS.line,
    },
    clothingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: COLORS.cardLight,
      borderRadius: 16,
      padding: 13,
      marginBottom: 9,
    },
    clothingTextContainer: {
      marginLeft: 13,
      flex: 1,
    },
    clothingLabel: {
      color: COLORS.textMuted,
      fontSize: 11,
      fontWeight: '600',
    },
    clothingValue: {
      color: COLORS.text,
      fontSize: 14,
      fontWeight: '700',
      marginTop: 4,
    },
    preparationContainer: {
      backgroundColor: COLORS.cardLight,
      borderRadius: 17,
      padding: 14,
      marginTop: 7,
    },
    preparationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
    },
    preparationTitle: {
      color: COLORS.text,
      fontSize: 14,
      fontWeight: '800',
      marginLeft: 8,
    },
    preparationItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 7,
    },
    preparationText: {
      color: COLORS.textSecondary,
      fontSize: 12,
      marginLeft: 7,
      flex: 1,
      lineHeight: 18,
    },
    clothingRainContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 13,
      justifyContent: 'center',
    },
    clothingRainText: {
      color: COLORS.primarySoft,
      fontSize: 11,
      marginLeft: 6,
    },

    // Style-based outfit recommendation
    styleRecommendationContainer: {
      alignItems: 'center',
      marginTop: 22,
    },
    styleRecommendationCard: {
      ...CARD,
    },
    styleSectionTitle: {
      color: COLORS.text,
      fontSize: 18,
      fontWeight: '800',
    },
    styleSectionSubtitle: {
      color: COLORS.textMuted,
      fontSize: 11,
      marginTop: 6,
      lineHeight: 17,
    },
    styleSelector: {
      paddingVertical: 15,
      paddingRight: 3,
    },
    styleOption: {
      minWidth: 88,
      minHeight: 82,
      backgroundColor: COLORS.cardLight,
      borderRadius: 17,
      marginRight: 9,
      padding: 10,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: COLORS.line,
    },
    styleOptionSelected: {
      backgroundColor: COLORS.primaryStrong,
      borderWidth: 1.5,
      borderColor: COLORS.primary,
    },
    styleOptionText: {
      color: COLORS.text,
      fontSize: 12,
      fontWeight: '800',
    },
    selectedStyleDescription: {
      marginBottom: 13,
    },
    selectedStyleName: {
      color: COLORS.text,
      fontSize: 16,
      fontWeight: '800',
    },
    selectedStyleText: {
      color: COLORS.textSecondary,
      fontSize: 11,
      marginTop: 4,
    },
    outfitImageContainer: {
      height: 230,
      borderRadius: 19,
      overflow: 'hidden',
      backgroundColor: COLORS.cardLight,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: COLORS.line,
    },
    outfitImage: {
      width: '100%',
      height: '100%',
    },
    outfitImageOverlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: 16,
      backgroundColor: colors.overlay,
    },
    outfitImageTitle: {
      color: COLORS.primarySoft,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 2,
    },
    outfitImageSubtitle: {
      color: COLORS.white,
      fontSize: 20,
      fontWeight: '800',
      marginTop: 4,
    },
    outfitDetailContainer: {
      backgroundColor: COLORS.cardLight,
      borderRadius: 18,
      padding: 14,
    },
    outfitDetailTitle: {
      color: COLORS.text,
      fontSize: 15,
      fontWeight: '800',
      marginBottom: 10,
    },
    outfitDetailItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.line,
    },
    outfitDetailTextContainer: {
      flex: 1,
      marginLeft: 12,
    },
    outfitDetailLabel: {
      color: COLORS.textMuted,
      fontSize: 11,
      fontWeight: '600',
    },
    outfitDetailValue: {
      color: COLORS.text,
      fontSize: 13,
      fontWeight: '700',
      marginTop: 3,
    },
    outfitAccessory: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 13,
    },
    outfitAccessoryText: {
      color: COLORS.textSecondary,
      fontSize: 12,
      marginLeft: 8,
      flex: 1,
    },

    // Time-of-day outfit recommendation
    timeOutfitSection: {
      marginTop: 20,
    },
    timeOutfitSubtitle: {
      color: COLORS.textMuted,
      fontSize: 11,
      marginTop: -5,
      marginBottom: 12,
    },
    timeOutfitCard: {
      backgroundColor: COLORS.cardLight,
      borderRadius: 18,
      padding: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: COLORS.line,
    },
    timeOutfitHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    timeOutfitPeriod: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    timeOutfitTitle: {
      color: COLORS.text,
      fontSize: 14,
      fontWeight: '800',
      marginLeft: 8,
    },
    timeOutfitTime: {
      color: COLORS.textMuted,
      fontSize: 11,
    },
    timeOutfitTemperature: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 12,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.line,
    },
    timeOutfitTemp: {
      color: COLORS.text,
      fontSize: 20,
      fontWeight: '800',
    },
    timeOutfitFeels: {
      color: COLORS.textSecondary,
      fontSize: 11,
      marginLeft: 9,
    },
    timeOutfitRain: {
      color: COLORS.primarySoft,
      fontSize: 11,
      marginLeft: 'auto',
    },
    timeOutfitDescription: {
      marginTop: 10,
    },
    timeOutfitClothing: {
      color: COLORS.textSecondary,
      fontSize: 12,
      marginTop: 5,
      lineHeight: 18,
    },
    timeOutfitAccessory: {
      color: COLORS.primarySoft,
      fontSize: 11,
      marginTop: 10,
      lineHeight: 17,
    },

    // Loading and error messages
    messageContainer: {
      alignItems: 'center',
      marginTop: 25,
      paddingHorizontal: 18,
    },
    errorText: {
      color: COLORS.textSecondary,
      textAlign: 'center',
      fontSize: 13,
      marginTop: 10,
      lineHeight: 19,
    },
  });

  return styles;
}