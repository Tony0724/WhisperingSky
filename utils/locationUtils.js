const BASE_URL = 'https://nominatim.openstreetmap.org';

// 공개 서버 요청 간격 관리
let requestQueue = Promise.resolve();
let lastRequestTime = 0;

const requestNominatim = (url) => {
  const task = requestQueue.then(async () => {
    const elapsed = Date.now() - lastRequestTime;
    const waitTime = Math.max(0, 1100 - elapsed);

    if (waitTime > 0) {
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    lastRequestTime = Date.now();

    const response = await fetch(url, {
      headers: {
        'Accept-Language': 'ko',
        'User-Agent': 'WhisperingSky/1.0',
      },
    });

    if (!response.ok) {
      throw new Error(`지역 검색 실패 (${response.status})`);
    }

    return response.json();
  });

  requestQueue = task.catch(() => {});
  return task;
};


// 주소를 보기 좋은 한국어 지역명으로 변환
export const formatKoreanAddress = (address) => {
  if (!address) return '이름 없는 지역';

  // 시·도
  const region =
    address.state ||
    address.province ||
    address.region ||
    '';

  // 시·군·구
  const district =
    address.city_district ||
    address.borough ||
    address.county ||
    (
      address.city !== region
        ? address.city
        : ''
    ) ||
    '';

  // 읍·면·동
  const neighborhood =
    address.neighbourhood ||
    address.quarter ||
    address.suburb ||
    address.town ||
    address.village ||
    '';

  const result = [];

  // 서울특별시는 표시하지 않음
  if (
    region &&
    region !== '서울특별시'
  ) {
    result.push(region);
  }

  // 구·군·시
  if (
    district &&
    !result.includes(district)
  ) {
    result.push(district);
  }

  // 읍·면·동
  if (
    neighborhood &&
    !result.includes(neighborhood)
  ) {
    result.push(neighborhood);
  }

  return result.length > 0
    ? result.join(' ')
    : '이름 없는 지역';
};


// 지역명 검색
export const searchKoreanLocations = async (keyword) => {
  const query = keyword.trim();

  if (!query) {
    return [];
  }

  const url =
    `${BASE_URL}/search` +
    `?format=jsonv2` +
    `&addressdetails=1` +
    `&accept-language=ko` +
    `&countrycodes=kr` +
    `&limit=8` +
    `&q=${encodeURIComponent(query)}`;

  const data = await requestNominatim(url);

  return data
    .filter(item =>
      Number.isFinite(Number(item.lat)) &&
      Number.isFinite(Number(item.lon))
    )
    .map(item => ({
      id: `${Number(item.lat).toFixed(5)},${Number(item.lon).toFixed(5)}`,
      name: formatKoreanAddress(item.address),
      latitude: Number(item.lat),
      longitude: Number(item.lon),
      detail: item.display_name || '',
    }));
};


// 지도 좌표를 한국어 주소로 변환
export const reverseKoreanLocation = async (
  latitude,
  longitude
) => {
  const url =
    `${BASE_URL}/reverse` +
    `?format=jsonv2` +
    `&addressdetails=1` +
    `&accept-language=ko` +
    `&lat=${latitude}` +
    `&lon=${longitude}`;

  const data = await requestNominatim(url);

  if (!data?.address) {
    throw new Error('해당 위치의 주소를 찾을 수 없습니다.');
  }

  return {
    id: `${latitude.toFixed(5)},${longitude.toFixed(5)}`,
    name: formatKoreanAddress(data.address),
    latitude,
    longitude,
    detail: data.display_name || '',
  };
};