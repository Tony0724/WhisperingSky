// 현재 날씨에 맞는 기본 옷차림 추천
export const getClothingRecommendation = (weatherData, forecastData) => {

  if (!weatherData?.main) {
    return null;
  }

  const temperature = weatherData.main.temp;

  const feelsLike =
    weatherData.main.feels_like ?? temperature;

  const windSpeed = weatherData.wind?.speed ?? 0;

  const weather = weatherData.weather?.[0]?.main || '';

  // 현재 날씨의 강수량
  const currentRain = weatherData.rain?.['1h'] ?? 0;
  const currentSnow = weatherData.snow?.['1h'] ?? 0;

  // 향후 약 9시간 예보
  const upcomingForecast =
    forecastData?.list?.slice(0, 3) || [];

  const rainProbability = Math.max(
    0,
    ...upcomingForecast.map(item => item.pop || 0)
  );

  const forecastRain = upcomingForecast.reduce(
    (sum, item) => sum + (item.rain?.['3h'] || 0),
    0
  );

  const forecastSnow = upcomingForecast.reduce(
    (sum, item) => sum + (item.snow?.['3h'] || 0),
    0
  );

  const hasRain =
    currentRain > 0 ||
    forecastRain > 0 ||
    rainProbability >= 0.4 ||
    weather === 'Rain' ||
    weather === 'Drizzle';

  const hasSnow =
    currentSnow > 0 ||
    forecastSnow > 0 ||
    weather === 'Snow';


  // 체감온도를 기준으로 기본 옷차림 결정
  let top = '';
  let bottom = '';
  let outer = '';
  let description = '';

  if (feelsLike <= 0) {

    top = '두꺼운 니트 또는 기모 상의';
    bottom = '기모 바지';
    outer = '패딩 또는 두꺼운 겨울 외투';
    description = '추위에 대비해 보온성이 높은 옷을 추천해요.';

  } else if (feelsLike <= 7) {

    top = '니트 또는 맨투맨';
    bottom = '두꺼운 긴바지';
    outer = '패딩 또는 두꺼운 코트';
    description = '쌀쌀한 날씨이므로 따뜻하게 입는 것이 좋아요.';

  } else if (feelsLike <= 12) {

    top = '맨투맨 또는 두꺼운 긴팔';
    bottom = '청바지 또는 면바지';
    outer = '코트 또는 두꺼운 재킷';
    description = '외투를 챙겨 체온을 유지하는 것이 좋아요.';

  } else if (feelsLike <= 17) {

    top = '긴팔 티셔츠 또는 얇은 니트';
    bottom = '청바지 또는 면바지';
    outer = '가디건 또는 가벼운 재킷';
    description = '일교차와 바람에 대비해 겉옷을 준비해 주세요.';

  } else if (feelsLike <= 22) {

    top = '긴팔 티셔츠 또는 얇은 셔츠';
    bottom = '면바지 또는 청바지';
    outer = '얇은 가디건 또는 가벼운 겉옷';
    description = '비교적 온화한 날씨예요. 필요에 따라 겉옷을 챙겨 주세요.';

  } else if (feelsLike <= 27) {

    top = '반팔 티셔츠 또는 얇은 셔츠';
    bottom = '면바지 또는 얇은 긴바지';
    outer = '필요할 때 걸칠 얇은 겉옷';
    description = '가볍고 통기성이 좋은 옷을 추천해요.';

  } else {

    top = '얇고 통기성이 좋은 반팔';
    bottom = '반바지 또는 얇은 바지';
    outer = '외투 없이 가볍게 입기';
    description = '더운 날씨이므로 시원하고 통풍이 잘되는 옷을 추천해요.';

  }


  // 강한 바람에 대한 보정
  if (windSpeed >= 7) {

    outer = outer === '외투 없이 가볍게 입기'
      ? '얇은 바람막이'
      : outer + ' 또는 바람막이';

  }


  // 준비물 안내
  const items = [];

  if (hasRain) {
    items.push(
      rainProbability >= 0.7
        ? '우산을 꼭 챙겨 주세요.'
        : '비가 올 가능성이 있으니 작은 우산을 준비해 주세요.'
    );
  }

  if (hasSnow) {
    items.push('미끄럼에 주의하고 방수 기능이 있는 신발을 고려해 주세요.');
  }

  if (feelsLike <= 7) {
    items.push('목도리와 장갑을 준비하면 좋아요.');
  }

  if (feelsLike >= 27) {
    items.push('햇빛이 강하다면 모자와 선크림을 준비해 주세요.');
  }

  if (windSpeed >= 7) {
    items.push('바람이 강하므로 바람막이를 챙겨 주세요.');
  }

  if (items.length === 0) {
    items.push('특별히 필요한 준비물은 없어요.');
  }


  return {
    temperature,
    feelsLike,
    windSpeed,
    top,
    bottom,
    outer,
    description,
    items,
    rainProbability: Math.round(rainProbability * 100),
    hasRain,
    hasSnow,
  };

};


// 지원하는 패션 스타일
export const CLOTHING_STYLES = [
  {
    id: 'casual',
    name: '캐주얼',
    icon: 'tshirt-crew',
    description: '편안하고 자연스러운 일상 코디',
    image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700',
  },
  {
    id: 'street',
    name: '스트릿',
    icon: 'shoe-sneaker',
    description: '오버핏과 개성 있는 포인트',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=700',
  },
  {
    id: 'minimal',
    name: '미니멀',
    icon: 'hanger',
    description: '깔끔하고 단정한 색상 조합',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=700',
  },
  {
    id: 'sports',
    name: '스포츠',
    icon: 'run',
    description: '활동하기 편한 스포티한 코디',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700',
  },
];


// 스타일별 코디 조합
export const getStyledOutfit = (
  styleId,
  feelsLike,
  windSpeed = 0,
  hasRain = false,
  hasSnow = false
) => {

  let outfit;

  // 기온에 따른 기본 의류 구성
  const cold = feelsLike <= 7;
  const cool = feelsLike <= 15;
  const warm = feelsLike <= 23;
  const hot = feelsLike > 27;

  const base = {
    top: '',
    bottom: '',
    outer: '',
    shoes: '',
    accessory: '',
  };


  if (styleId === 'casual') {

    if (cold) {
      outfit = {
        ...base,
        top: '기모 맨투맨 또는 두꺼운 니트',
        bottom: '기모 청바지',
        outer: '패딩 또는 두꺼운 코트',
        shoes: '캐주얼 스니커즈',
      };
    } else if (cool) {
      outfit = {
        ...base,
        top: '맨투맨 또는 긴팔 티셔츠',
        bottom: '일반 청바지',
        outer: '가벼운 재킷 또는 가디건',
        shoes: '기본 스니커즈',
      };
    } else if (warm) {
      outfit = {
        ...base,
        top: '긴팔 티셔츠 또는 얇은 셔츠',
        bottom: '면바지 또는 청바지',
        outer: '얇은 가디건',
        shoes: '캔버스화',
      };
    } else {
      outfit = {
        ...base,
        top: '기본 반팔 티셔츠',
        bottom: '얇은 면바지 또는 반바지',
        outer: '필요하면 얇은 셔츠',
        shoes: '통기성 좋은 스니커즈',
      };
    }

  } else if (styleId === 'street') {

    if (cold) {
      outfit = {
        ...base,
        top: '오버핏 후드티',
        bottom: '기모 카고 팬츠',
        outer: '숏패딩 또는 오버핏 패딩',
        shoes: '하이탑 스니커즈',
      };
    } else if (cool) {
      outfit = {
        ...base,
        top: '오버핏 맨투맨',
        bottom: '와이드 데님 팬츠',
        outer: '바람막이 또는 봄버 재킷',
        shoes: '청키 스니커즈',
      };
    } else if (warm) {
      outfit = {
        ...base,
        top: '그래픽 반팔 또는 긴팔 티셔츠',
        bottom: '와이드 팬츠',
        outer: '얇은 셔츠',
        shoes: '볼륨감 있는 스니커즈',
      };
    } else {
      outfit = {
        ...base,
        top: '루즈핏 반팔 티셔츠',
        bottom: '얇은 카고 반바지',
        outer: '외투 없이 가볍게',
        shoes: '통기성 좋은 스니커즈',
      };
    }

  } else if (styleId === 'minimal') {

    if (cold) {
      outfit = {
        ...base,
        top: '목폴라 또는 두꺼운 니트',
        bottom: '슬랙스 또는 두꺼운 면바지',
        outer: '롱코트 또는 깔끔한 패딩',
        shoes: '심플한 가죽 스니커즈',
      };
    } else if (cool) {
      outfit = {
        ...base,
        top: '무지 니트 또는 셔츠',
        bottom: '스트레이트 슬랙스',
        outer: '싱글 재킷 또는 코트',
        shoes: '미니멀 스니커즈',
      };
    } else if (warm) {
      outfit = {
        ...base,
        top: '무지 긴팔 또는 셔츠',
        bottom: '일자 면바지',
        outer: '얇은 가디건',
        shoes: '단정한 스니커즈',
      };
    } else {
      outfit = {
        ...base,
        top: '무지 반팔 티셔츠',
        bottom: '얇은 슬랙스',
        outer: '외투 없이 가볍게',
        shoes: '심플한 스니커즈',
      };
    }

  } else {

    if (cold) {
      outfit = {
        ...base,
        top: '기모 기능성 긴팔',
        bottom: '기모 트레이닝 팬츠',
        outer: '보온성 있는 트레이닝 재킷',
        shoes: '운동화',
      };
    } else if (cool) {
      outfit = {
        ...base,
        top: '기능성 긴팔 또는 맨투맨',
        bottom: '조거 팬츠',
        outer: '스포츠 바람막이',
        shoes: '러닝화',
      };
    } else if (warm) {
      outfit = {
        ...base,
        top: '기능성 반팔 또는 얇은 긴팔',
        bottom: '가벼운 조거 팬츠',
        outer: '얇은 트레이닝 재킷',
        shoes: '가벼운 운동화',
      };
    } else {
      outfit = {
        ...base,
        top: '통기성 좋은 기능성 반팔',
        bottom: '얇은 반바지',
        outer: '외투 없이 가볍게',
        shoes: '통풍이 잘되는 운동화',
      };
    }

  }


  // 강풍에 대비
  if (windSpeed >= 7) {
    outfit.outer = outfit.outer === '외투 없이 가볍게'
      ? '가벼운 바람막이'
      : outfit.outer + ' (바람막이도 고려)';
  }

  // 강수에 대비
  if (hasRain) {
    outfit.accessory = '우산';
  }

  if (hasSnow) {
    outfit.accessory = '방수 신발과 미끄럼 주의';
  }

  if (!outfit.accessory && feelsLike <= 7) {
    outfit.accessory = '목도리 또는 장갑';
  }

  if (!outfit.accessory && hot) {
    outfit.accessory = '모자와 선크림';
  }

  return outfit;

};