const CACHE_KEY = "weather-forecast:last-data";

export function readWeatherCache() {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
}

export function writeWeatherCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Cache is a nice-to-have; the live forecast should still work.
  }
}
