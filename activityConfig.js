
const activityConfig = {
  running: {
    name: '달리기',
    weights: {
      temperature: 0.25,
      feelsLike: 0.15,
      humidity: 0.15,
      wind: 0.10,
      precipitation: 0.15,
      airQuality: 0.20,
    },
    temperature: { min: 12, max: 20, falloff: 18 },
    feelsLike: { min: 10, max: 20, falloff: 18 },
    humidity: { min: 40, max: 60, falloff: 40 },
    wind: { idealMax: 2, badAt: 10 },
  },

  cycling: {
    name: '자전거',
    weights: {
      temperature: 0.20,
      feelsLike: 0.15,
      humidity: 0.05,
      wind: 0.20,
      precipitation: 0.20,
      airQuality: 0.20,
    },
    temperature: { min: 15, max: 24, falloff: 18 },
    feelsLike: { min: 13, max: 24, falloff: 18 },
    humidity: { min: 40, max: 65, falloff: 40 },
    wind: { idealMax: 2, badAt: 9 },
  },

  outing: {
    name: '나들이',
    weights: {
      temperature: 0.25,
      feelsLike: 0.15,
      humidity: 0.05,
      wind: 0.10,
      precipitation: 0.25,
      airQuality: 0.20,
    },
    temperature: { min: 18, max: 26, falloff: 18 },
    feelsLike: { min: 16, max: 27, falloff: 18 },
    humidity: { min: 35, max: 70, falloff: 40 },
    wind: { idealMax: 3, badAt: 12 },
  },

  hiking: {
    name: '등산',
    weights: {
      temperature: 0.20,
      feelsLike: 0.15,
      humidity: 0.10,
      wind: 0.15,
      precipitation: 0.25,
      airQuality: 0.15,
    },
    temperature: { min: 10, max: 20, falloff: 18 },
    feelsLike: { min: 8, max: 20, falloff: 18 },
    humidity: { min: 40, max: 65, falloff: 40 },
    wind: { idealMax: 2, badAt: 9 },
  },
};

export default activityConfig;
