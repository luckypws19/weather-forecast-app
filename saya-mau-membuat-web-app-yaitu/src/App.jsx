import { useEffect, useMemo, useState } from "react";
import ForecastList from "./components/ForecastList";
import SearchPanel from "./components/SearchPanel";
import WeatherCard from "./components/WeatherCard";
import { getWeatherByCoords, hasApiKey } from "./api/openWeather";
import { readWeatherCache, writeWeatherCache } from "./utils/cache";

const GEOLOCATION_OPTIONS = {
  enableHighAccuracy: false,
  timeout: 10000,
  maximumAge: 300000,
};

export default function App() {
  const [weatherData, setWeatherData] = useState(() => readWeatherCache());
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [usingCache, setUsingCache] = useState(() => Boolean(readWeatherCache()));

  const appTone = useMemo(
    () => getWeatherTone(weatherData?.current?.main, weatherData?.current?.icon),
    [weatherData],
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (navigator.onLine) {
      loadCurrentLocation();
      return;
    }

    if (!weatherData) {
      setMessage("Anda sedang offline dan belum ada data cuaca tersimpan.");
    }
    // The first load should only run on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadForecast(coords) {
    setStatus("loading");
    setMessage("");

    try {
      const nextData = await getWeatherByCoords(coords);
      setWeatherData(nextData);
      setUsingCache(false);
      writeWeatherCache(nextData);
      setStatus("idle");
    } catch (error) {
      const cached = readWeatherCache();

      if (cached) {
        setWeatherData(cached);
        setUsingCache(true);
        setStatus("idle");
        setMessage(`${error.message} Menampilkan data terakhir yang tersimpan.`);
        return;
      }

      setStatus("error");
      setMessage(error.message);
    }
  }

  function loadCurrentLocation() {
    if (!hasApiKey()) {
      const cached = readWeatherCache();
      if (cached) {
        setWeatherData(cached);
        setUsingCache(true);
      }
      setStatus("error");
      setMessage("API key OpenWeather belum diatur di .env.local.");
      return;
    }

    if (!navigator.geolocation) {
      setStatus("error");
      setMessage("Browser ini tidak mendukung geolocation. Cari kota secara manual.");
      return;
    }

    setStatus("loading");
    setMessage("Mengambil lokasi saat ini...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        loadForecast({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      () => {
        setStatus("error");
        setMessage("Izin lokasi ditolak atau lokasi gagal dibaca. Cari kota secara manual.");
      },
      GEOLOCATION_OPTIONS,
    );
  }

  function handleSelectLocation(location) {
    loadForecast({
      lat: location.lat,
      lon: location.lon,
    });
  }

  return (
    <main className={`app-shell ${appTone}`}>
      <div className="app-content">
        <header className="app-header">
          <div>
            <p className="eyebrow">Weather Forecast</p>
            <h2>Cuaca hari ini, siap dibawa ke mana saja.</h2>
          </div>
          <div className={`network-pill ${isOnline ? "online" : "offline"}`}>
            {isOnline ? "Online" : "Offline"}
          </div>
        </header>

        <SearchPanel
          onSelectLocation={handleSelectLocation}
          onUseCurrentLocation={loadCurrentLocation}
        />

        {message && (
          <div className={`status-banner ${status === "error" ? "error" : ""}`}>
            {message}
          </div>
        )}

        {status === "loading" && (
          <section className="loading-card" aria-live="polite">
            <div className="spinner" />
            <p>Memuat prakiraan cuaca...</p>
          </section>
        )}

        {weatherData ? (
          <>
            <WeatherCard data={weatherData} isCached={usingCache || !isOnline} />
            <ForecastList hourly={weatherData.hourly} daily={weatherData.daily} />
          </>
        ) : (
          status !== "loading" && (
            <section className="empty-state">
              <p className="eyebrow">Mulai dari lokasi</p>
              <h1>Cari kota atau gunakan lokasi saat ini.</h1>
              <p>
                Setelah data berhasil dimuat, app akan menyimpan prakiraan terakhir
                agar tetap bisa dibaca saat offline.
              </p>
            </section>
          )
        )}
      </div>
    </main>
  );
}

function getWeatherTone(main, icon = "01d") {
  const isNight = icon.endsWith("n");

  if (isNight) return "tone-night";
  if (["Rain", "Drizzle", "Thunderstorm"].includes(main)) return "tone-rain";
  if (["Clouds", "Mist", "Fog", "Haze"].includes(main)) return "tone-cloud";
  return "tone-clear";
}
