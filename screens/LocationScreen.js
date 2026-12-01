
import React, { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { WebView } from 'react-native-webview';

import styles from '../styles';

import { useWeatherContext } from '../context/WeatherContext';

import useSavedLocations from '../hooks/useSavedLocations';

import {
  searchKoreanLocations,
  reverseKoreanLocation,
} from '../utils/locationUtils';


// 기본 지도 위치: 서울 시청
const DEFAULT_MAP_REGION = {
  latitude: 37.5665,
  longitude: 126.9780,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};


// OpenStreetMap + Leaflet 지도
const createMapHTML = (latitude, longitude) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
  />

  <link
    rel="stylesheet"
    href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
  />

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

  <style>
    html, body, #map {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      background: #0B2038;
    }

    .leaflet-control-attribution {
      font-size: 9px !important;
    }

    .leaflet-container {
      font-family: sans-serif;
    }
  </style>
</head>

<body>
  <div id="map"></div>

  <script>
    const map = L.map('map', {
      zoomControl: true,
      attributionControl: true
    }).setView([${latitude}, ${longitude}], 13);

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }
    ).addTo(map);

    let messageTimer = null;

    function sendCenter() {
      const center = map.getCenter();

      const message = JSON.stringify({
        latitude: center.lat,
        longitude: center.lng
      });

      window.ReactNativeWebView.postMessage(message);
    }

    map.on('moveend', () => {
      clearTimeout(messageTimer);

      messageTimer = setTimeout(() => {
        sendCenter();
      }, 100);
    });

    setTimeout(() => {
      map.invalidateSize();
      sendCenter();
    }, 500);
  </script>
</body>
</html>
`;


export default function LocationScreen() {
  const {
    city,
    weatherData: currentWeather,
    locationError,
    weatherError,
    refreshing: currentRefreshing,
    loadData,
  } = useWeatherContext();

  const {
    locations,
    weatherData: savedWeather,
    loading,
    refreshing,
    addLocation,
    removeLocation,
    refreshWeather,
    maxLocations,
  } = useSavedLocations();


  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  const [searching, setSearching] = useState(false);
  const [mapVisible, setMapVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [mapSearching, setMapSearching] = useState(false);

  const [mapRegion, setMapRegion] = useState(
    DEFAULT_MAP_REGION
  );


  const currentTemperature = currentWeather?.main?.temp;

  const currentDescription =
    currentWeather?.weather?.[0]?.description;


  // 지역 검색
  const handleSearch = async () => {
    if (!searchText.trim()) {
      Alert.alert(
        '지역 검색',
        '검색할 지역명을 입력해 주세요.'
      );

      return;
    }

    setSearching(true);
    setSearchResults([]);

    try {
      const results = await searchKoreanLocations(searchText);

      setSearchResults(results);

      if (results.length === 0) {
        Alert.alert(
          '검색 결과',
          '검색된 지역이 없습니다. 다른 지역명을 입력해 주세요.'
        );
      }
    } catch (error) {
      Alert.alert(
        '검색 실패',
        error.message || '지역 검색에 실패했습니다.'
      );
    } finally {
      setSearching(false);
    }
  };


 // 지역 저장 공통 함수
const handleAddLocation = async (location) => {
  const result = await addLocation(location);

  if (result.success) {
    Alert.alert('지역 저장', result.message);

    setSearchResults([]);
    setSearchText('');
    setSelectedLocation(null);
    setMapVisible(false);
  } else {
    Alert.alert('지역 저장', result.message);
  }
};


  // 지도에서 전달된 중심 좌표 처리
  const handleMapMessage = (event) => {
    try {
      const coordinates = JSON.parse(
        event.nativeEvent.data
      );

      const latitude = Number(coordinates.latitude);
      const longitude = Number(coordinates.longitude);

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude)
      ) {
        return;
      }

      setMapRegion(previous => {
        if (
          Math.abs(previous.latitude - latitude) < 0.000001 &&
          Math.abs(previous.longitude - longitude) < 0.000001
        ) {
          return previous;
        }

        return {
          ...previous,
          latitude,
          longitude,
        };
      });

    } catch (error) {
      console.log('지도 좌표 처리 오류:', error);
    }
  };


  // 지도 중심 위치 저장
  const handleMapSearch = async () => {
    setMapSearching(true);

    try {
      const location = await reverseKoreanLocation(
        mapRegion.latitude,
        mapRegion.longitude
      );

      await handleAddLocation(location);

    } catch (error) {
      Alert.alert(
        '주소 확인 실패',
        error.message || '선택한 위치의 주소를 확인하지 못했습니다.'
      );
    } finally {
      setMapSearching(false);
    }
  };


  // 지역 삭제 확인
  const handleRemoveLocation = (location) => {
    Alert.alert(
      '지역 삭제',
      `${location.name} 지역을 삭제할까요?`,
      [
        {
          text: '취소',
          style: 'cancel',
        },
        {
          text: '삭제',
          style: 'destructive',

          onPress: async () => {
            const success = await removeLocation(
              location.id
            );

            if (!success) {
              Alert.alert(
                '삭제 실패',
                '지역을 삭제하지 못했습니다.'
              );
            }
          },
        },
      ]
    );
  };


  // 공통 버튼 스타일
  const buttonStyle = {
    backgroundColor: '#204A73',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  };


  return (
    <>

      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          paddingBottom: 36,
          paddingHorizontal: 16,
        }}
        keyboardShouldPersistTaps="handled"
      >

        <Text style={styles.CityCurrentStyle}>
          WEATHER LOCATION
        </Text>

        <Text style={styles.CityTextStyle}>
          지역
        </Text>


        {/* 현재 위치 카드 */}
        <View
          style={{
            marginTop: 25,
            padding: 20,
            borderRadius: 24,
            backgroundColor: '#112E50',
            borderWidth: 1,
            borderColor: 'rgba(185, 220, 250, 0.09)',
          }}
        >

          <Text
            style={{
              color: '#89A8C6',
              textAlign: 'center',
              fontSize: 12,
              fontWeight: '700',
            }}
          >
            CURRENT LOCATION
          </Text>


          <Text
            style={{
              color: '#F5FAFF',
              textAlign: 'center',
              fontSize: 25,
              fontWeight: '800',
              marginTop: 12,
            }}
          >
            {city || '위치 확인 중'}
          </Text>


          {currentWeather ? (
            <>

              <Text
                style={{
                  color: '#63B8FF',
                  textAlign: 'center',
                  fontSize: 38,
                  fontWeight: '700',
                  marginTop: 15,
                }}
              >
                {typeof currentTemperature === 'number'
                  ? `${Math.round(currentTemperature)}°`
                  : '--'}
              </Text>


              <Text
                style={{
                  color: '#B8CEE3',
                  textAlign: 'center',
                  fontSize: 14,
                  marginTop: 5,
                }}
              >
                {currentDescription || '날씨 정보 없음'}
              </Text>

            </>
          ) : (

            <Text style={styles.errorText}>
              {weatherError || '날씨 정보를 불러오는 중입니다.'}
            </Text>

          )}


          {locationError ? (
            <Text
              style={{
                color: '#FFB4A8',
                fontSize: 12,
                marginTop: 12,
                lineHeight: 18,
              }}
            >
              {locationError}
            </Text>
          ) : null}


          <Pressable
            onPress={() => loadData(true)}
            disabled={currentRefreshing}
            style={{
              marginTop: 22,
              paddingVertical: 14,
              borderRadius: 15,
              backgroundColor: '#204A73',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
            }}
          >

            {currentRefreshing ? (

              <ActivityIndicator
                color="#A9D9FF"
                size="small"
              />

            ) : (

              <Text
                style={{
                  color: '#F5FAFF',
                  fontSize: 14,
                  fontWeight: '800',
                }}
              >
                현재 위치 새로고침
              </Text>

            )}

          </Pressable>


          <Text
            style={{
              color: '#89A8C6',
              fontSize: 11,
              textAlign: 'center',
              marginTop: 12,
            }}
          >
            지역 정보 제공: © OpenStreetMap contributors
          </Text>

        </View>



        {/* 저장한 지역 */}
        <View
          style={{
            marginTop: 22,
            padding: 20,
            borderRadius: 24,
            backgroundColor: '#112E50',
            borderWidth: 1,
            borderColor: 'rgba(185, 220, 250, 0.09)',
          }}
        >

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >

            <Text
              style={{
                color: '#F5FAFF',
                fontSize: 18,
                fontWeight: '800',
              }}
            >
              저장한 지역
            </Text>


            <Text
              style={{
                color: '#89A8C6',
                fontSize: 12,
                fontWeight: '700',
              }}
            >
              {locations.length} / {maxLocations}
            </Text>

          </View>



          {/* 지역 검색 */}
          <View
            style={{
              flexDirection: 'row',
              marginTop: 18,
              gap: 8,
            }}
          >

            <TextInput
              value={searchText}
              onChangeText={(text) => {
  setSearchText(text);
  setSelectedLocation(null);
}}
              placeholder="지역명 검색 (예: 부산 해운대구)"
              placeholderTextColor="#7895B0"
              returnKeyType="search"
              onSubmitEditing={handleSearch}
              style={{
                flex: 1,
                backgroundColor: '#193D61',
                color: '#F5FAFF',
                paddingHorizontal: 14,
                paddingVertical: 12,
                borderRadius: 12,
                fontSize: 13,
              }}
            />


            <Pressable
              onPress={handleSearch}
              disabled={searching}
              style={{
                ...buttonStyle,
                minWidth: 65,
              }}
            >

              {searching ? (

                <ActivityIndicator
                  color="#FFFFFF"
                  size="small"
                />

              ) : (

                <Text
                  style={{
                    color: '#FFFFFF',
                    fontWeight: '800',
                    fontSize: 13,
                  }}
                >
                  검색
                </Text>

              )}

            </Pressable>

          </View>



         {/* 검색 결과 */}
{searchResults.length > 0 && (
  <View
    style={{
      marginTop: 12,
      backgroundColor: '#193D61',
      borderRadius: 14,
      padding: 8,
    }}
  >
    <Text
      style={{
        color: '#89A8C6',
        fontSize: 11,
        margin: 8,
        fontWeight: '700',
      }}
    >
      검색 결과
    </Text>

    {searchResults.map((item, index) => {
      const isSelected = selectedLocation?.id === item.id;

      return (
        <Pressable
          key={item.id}
          onPress={() => setSelectedLocation(item)}
          style={{
            paddingVertical: 13,
            paddingHorizontal: 10,
            borderTopWidth: index === 0 ? 0 : 1,
            borderTopColor: 'rgba(185,220,250,0.12)',
            backgroundColor: isSelected
              ? 'rgba(99,184,255,0.12)'
              : 'transparent',
            borderRadius: 9,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: '#F5FAFF',
                  fontSize: 14,
                  fontWeight: '700',
                }}
              >
                {item.name}
              </Text>

              <Text
                numberOfLines={2}
                style={{
                  color: '#89A8C6',
                  fontSize: 10,
                  marginTop: 4,
                }}
              >
                {item.detail}
              </Text>
            </View>

            <Text
              style={{
                color: isSelected ? '#63B8FF' : '#89A8C6',
                fontSize: 17,
                fontWeight: '800',
                marginLeft: 10,
              }}
            >
              {isSelected ? '✓' : '›'}
            </Text>
          </View>
        </Pressable>
      );
    })}

    {/* 선택된 지역 */}
    {selectedLocation && (
      <View
        style={{
          marginTop: 10,
          padding: 13,
          borderRadius: 12,
          backgroundColor: '#112E50',
          borderWidth: 1,
          borderColor: 'rgba(99,184,255,0.35)',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: '#89A8C6',
                fontSize: 10,
                fontWeight: '700',
              }}
            >
              선택한 지역
            </Text>

            <Text
              style={{
                color: '#F5FAFF',
                fontSize: 14,
                fontWeight: '800',
                marginTop: 5,
              }}
            >
              {selectedLocation.name}
            </Text>
          </View>

          {/* 선택 취소 */}
          <Pressable
            onPress={() => setSelectedLocation(null)}
            hitSlop={10}
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              backgroundColor: '#204A73',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                color: '#FFB4A8',
                fontSize: 19,
                fontWeight: '700',
              }}
            >
              ×
            </Text>
          </Pressable>
        </View>

        {/* 저장 버튼 */}
        <Pressable
          onPress={() => handleAddLocation(selectedLocation)}
          style={{
            marginTop: 13,
            paddingVertical: 13,
            borderRadius: 11,
            backgroundColor: '#2877B8',
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 13,
              fontWeight: '800',
            }}
          >
            이 지역 저장
          </Text>
        </Pressable>
      </View>
    )}
  </View>
)}


          {/* 지도에서 추가 */}
          <Pressable
            onPress={() => {
              setMapRegion(DEFAULT_MAP_REGION);
              setMapVisible(true);
            }}
            style={{
              marginTop: 12,
              paddingVertical: 14,
              borderRadius: 13,
              borderWidth: 1,
              borderColor: '#477BA8',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 8,
            }}
          >

            <Text
              style={{
                color: '#A9D9FF',
                fontSize: 14,
                fontWeight: '800',
              }}
            >
              지도에서 지역 선택
            </Text>

          </Pressable>



          {/* 저장 지역 목록 */}
          <View style={{ marginTop: 20 }}>

            {loading ? (

              <ActivityIndicator
                color="#A9D9FF"
                size="large"
              />

            ) : locations.length === 0 ? (

              <View
                style={{
                  paddingVertical: 30,
                  alignItems: 'center',
                }}
              >

                <Text
                  style={{
                    color: '#89A8C6',
                    fontSize: 13,
                    textAlign: 'center',
                    lineHeight: 22,
                  }}
                >
                  아직 저장한 지역이 없습니다.
                  {'\n'}
                  검색하거나 지도에서 지역을 추가해 보세요.
                </Text>

              </View>

            ) : (

              locations.map(location => {

                const saved = savedWeather[location.id];
                const data = saved?.data;

                const temperature = data?.main?.temp;

                const description =
                  data?.weather?.[0]?.description;


                return (

                  <View
                    key={location.id}
                    style={{
                      backgroundColor: '#193D61',
                      borderRadius: 16,
                      padding: 15,
                      marginBottom: 11,
                    }}
                  >

                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >

                      <View style={{ flex: 1 }}>

                        <Text
                          style={{
                            color: '#F5FAFF',
                            fontSize: 15,
                            fontWeight: '800',
                          }}
                        >
                          {location.name}
                        </Text>


                        <Text
                          style={{
                            color: '#89A8C6',
                            fontSize: 11,
                            marginTop: 5,
                          }}
                        >
                          {description ||
                            (saved?.error
                              ? '날씨 조회 실패'
                              : '날씨 정보를 불러오는 중')}
                        </Text>

                      </View>


                      <Text
                        style={{
                          color: '#63B8FF',
                          fontSize: 27,
                          fontWeight: '800',
                          marginHorizontal: 10,
                        }}
                      >
                        {typeof temperature === 'number'
                          ? `${Math.round(temperature)}°`
                          : '--'}
                      </Text>


                      <Pressable
                        onPress={() =>
                          handleRemoveLocation(location)
                        }
                        hitSlop={10}
                        style={{
                          padding: 5,
                        }}
                      >

                        <Text
                          style={{
                            color: '#FFB4A8',
                            fontSize: 18,
                            fontWeight: '700',
                          }}
                        >
                          ×
                        </Text>

                      </Pressable>

                    </View>


                    {saved?.error ? (

                      <Text
                        style={{
                          color: '#FFB4A8',
                          fontSize: 11,
                          marginTop: 8,
                        }}
                      >
                        {saved.error}
                      </Text>

                    ) : null}

                  </View>

                );

              })

            )}

          </View>



          {/* 저장 지역 날씨 새로고침 */}
          {locations.length > 0 && (

            <Pressable
              onPress={refreshWeather}
              disabled={refreshing}
              style={{
                ...buttonStyle,
                marginTop: 5,
                flexDirection: 'row',
                gap: 8,
              }}
            >

              {refreshing ? (

                <ActivityIndicator
                  color="#A9D9FF"
                  size="small"
                />

              ) : (

                <Text
                  style={{
                    color: '#F5FAFF',
                    fontSize: 13,
                    fontWeight: '800',
                  }}
                >
                  저장 지역 날씨 새로고침
                </Text>

              )}

            </Pressable>

          )}

        </View>

      </ScrollView>



      {/* 지도 선택 모달 */}
      <Modal
        visible={mapVisible}
        animationType="slide"
        onRequestClose={() => setMapVisible(false)}
      >

        <KeyboardAvoidingView
          style={{
            flex: 1,
            backgroundColor: '#0B2038',
          }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >

          {/* 지도 상단 */}
          <View
            style={{
              paddingHorizontal: 18,
              paddingTop: 20,
              paddingBottom: 14,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >

            <View>

              <Text
                style={{
                  color: '#F5FAFF',
                  fontSize: 19,
                  fontWeight: '800',
                }}
              >
                지도에서 지역 선택
              </Text>


              <Text
                style={{
                  color: '#89A8C6',
                  fontSize: 11,
                  marginTop: 5,
                }}
              >
                지도를 움직여 원하는 위치를 가운데에 놓으세요.
              </Text>

            </View>


            <Pressable
              onPress={() => setMapVisible(false)}
              hitSlop={10}
            >

              <Text
                style={{
                  color: '#A9D9FF',
                  fontSize: 25,
                }}
              >
                ×
              </Text>

            </Pressable>

          </View>



          {/* OpenStreetMap 지도 */}
          <View style={{ flex: 1 }}>

            <WebView
              style={{
                flex: 1,
                backgroundColor: '#0B2038',
              }}
              originWhitelist={['*']}
              source={{
                html: createMapHTML(
                  mapRegion.latitude,
                  mapRegion.longitude
                ),
              }}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              onMessage={handleMapMessage}
              startInLoadingState={true}
              renderLoading={() => (

                <View
                  style={{
                    flex: 1,
                    backgroundColor: '#0B2038',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >

                  <ActivityIndicator
                    color="#63B8FF"
                    size="large"
                  />


                  <Text
                    style={{
                      color: '#A9D9FF',
                      marginTop: 12,
                      fontSize: 13,
                    }}
                  >
                    지도를 불러오는 중입니다.
                  </Text>

                </View>

              )}
            />


            {/* 지도 중심 표시 */}
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: 18,
                height: 18,
                borderRadius: 9,
                backgroundColor: '#63B8FF',
                borderWidth: 3,
                borderColor: '#FFFFFF',
                marginLeft: -9,
                marginTop: -9,
              }}
            />

          </View>



          {/* 지도 하단 */}
          <View
            style={{
              padding: 18,
              backgroundColor: '#112E50',
            }}
          >

            <Text
              style={{
                color: '#89A8C6',
                fontSize: 12,
                textAlign: 'center',
                marginBottom: 12,
              }}
            >
              선택 위치: {mapRegion.latitude.toFixed(5)}, {mapRegion.longitude.toFixed(5)}
            </Text>


            <Pressable
              onPress={handleMapSearch}
              disabled={mapSearching}
              style={{
                backgroundColor: '#2877B8',
                paddingVertical: 16,
                borderRadius: 14,
                alignItems: 'center',
              }}
            >

              {mapSearching ? (

                <ActivityIndicator color="#FFFFFF" />

              ) : (

                <Text
                  style={{
                    color: '#FFFFFF',
                    fontSize: 15,
                    fontWeight: '800',
                  }}
                >
                  이 위치의 지역 확인 및 저장
                </Text>

              )}

            </Pressable>

          </View>

        </KeyboardAvoidingView>

      </Modal>

    </>
  );
}
