const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const WEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5";
const GEO_BASE_URL = "https://api.openweathermap.org/geo/1.0";

const DEFAULT_PARAMS = {
  units: "metric",
  lang: "id",
};

export function hasApiKey() {
  return Boolean(API_KEY && API_KEY !== "your_openweather_api_key_here");
}

async function requestJson(url) {
  if (!hasApiKey()) {
    throw new Error("API key OpenWeather belum diatur di .env.local.");
  }

  const response = await fetch(url);
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message
      ? `OpenWeather: ${data.message}`
      : "Gagal mengambil data cuaca.";
    throw new Error(message);
  }

  return data;
}

function withParams(baseUrl, params, includeWeatherDefaults = true) {
  const url = new URL(baseUrl);
  const baseParams = includeWeatherDefaults ? DEFAULT_PARAMS : {};

  Object.entries({ ...baseParams, ...params, appid: API_KEY }).forEach(([key, value]) =>
    url.searchParams.set(key, value),
  );
  return url;
}

export async function getWeatherByCoords({ lat, lon }) {
  const currentUrl = withParams(`${WEATHER_BASE_URL}/weather`, { lat, lon });
  const forecastUrl = withParams(`${WEATHER_BASE_URL}/forecast`, { lat, lon });

  const [current, forecast, reverseLocation] = await Promise.all([
    requestJson(currentUrl),
    requestJson(forecastUrl),
    reverseGeocode({ lat, lon }).catch(() => []),
  ]);

  return normalizeWeatherBundle({
    current,
    forecast,
    location:
      reverseLocation[0]?.local_names?.id ||
      reverseLocation[0]?.name ||
      current.name ||
      "Lokasi saat ini",
    source: "live",
  });
}

export async function searchLocations(query) {
  const url = withParams(`${GEO_BASE_URL}/direct`, {
    q: query,
    limit: "5",
  }, false);

  const results = await requestJson(url);
  return results.map((item) => ({
    id: `${item.lat}-${item.lon}-${item.name}`,
    name: item.local_names?.id || item.name,
    state: item.state,
    country: item.country,
    lat: item.lat,
    lon: item.lon,
  }));
}

async function reverseGeocode({ lat, lon }) {
  const url = withParams(`${GEO_BASE_URL}/reverse`, {
    lat,
    lon,
    limit: "1",
  }, false);
  return requestJson(url);
}

function normalizeWeatherBundle({ current, forecast, location, source }) {
  const now = new Date();

  return {
    source,
    fetchedAt: now.toISOString(),
    location: {
      name: location,
      country: current.sys?.country || forecast.city?.country,
      lat: current.coord?.lat,
      lon: current.coord?.lon,
    },
    current: {
      temp: Math.round(current.main?.temp),
      feelsLike: Math.round(current.main?.feels_like),
      humidity: current.main?.humidity,
      pressure: current.main?.pressure,
      windSpeed: current.wind?.speed,
      visibility: current.visibility,
      condition: current.weather?.[0]?.description || "Tidak tersedia",
      main: current.weather?.[0]?.main || "Clear",
      icon: current.weather?.[0]?.icon || "01d",
      sunrise: current.sys?.sunrise,
      sunset: current.sys?.sunset,
    },
    hourly: forecast.list.slice(0, 8).map((item) => ({
      time: item.dt_txt,
      temp: Math.round(item.main.temp),
      condition: item.weather?.[0]?.description || "Tidak tersedia",
      icon: item.weather?.[0]?.icon || "01d",
      pop: Math.round((item.pop || 0) * 100),
      windSpeed: item.wind?.speed,
    })),
    daily: summarizeDailyForecast(forecast.list),
  };
}

function summarizeDailyForecast(items) {
  const days = new Map();

  items.forEach((item) => {
    const date = item.dt_txt.split(" ")[0];
    const existing = days.get(date) || {
      date,
      temps: [],
      pops: [],
      icons: [],
      conditions: [],
    };

    existing.temps.push(item.main.temp);
    existing.pops.push(item.pop || 0);
    existing.icons.push(item.weather?.[0]?.icon || "01d");
    existing.conditions.push(item.weather?.[0]?.description || "Tidak tersedia");
    days.set(date, existing);
  });

  return Array.from(days.values())
    .slice(0, 5)
    .map((day) => ({
      date: day.date,
      min: Math.round(Math.min(...day.temps)),
      max: Math.round(Math.max(...day.temps)),
      pop: Math.round(Math.max(...day.pops) * 100),
      icon: mostCommon(day.icons),
      condition: mostCommon(day.conditions),
    }));
}

function mostCommon(values) {
  return values
    .filter(Boolean)
    .sort(
      (a, b) =>
        values.filter((value) => value === b).length -
        values.filter((value) => value === a).length,
    )[0];
}
