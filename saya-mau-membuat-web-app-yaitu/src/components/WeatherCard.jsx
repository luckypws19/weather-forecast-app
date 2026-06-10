import { formatDateTime, formatVisibility, formatWind } from "../utils/formatters";

export default function WeatherCard({ data, isCached }) {
  const { current, location, fetchedAt } = data;
  const iconUrl = `https://openweathermap.org/img/wn/${current.icon}@4x.png`;

  return (
    <section className="weather-card" aria-label="Cuaca saat ini">
      <div className="weather-card__top">
        <div>
          <p className="eyebrow">{isCached ? "Data tersimpan" : "Live weather"}</p>
          <h1>
            {location.name}
            {location.country ? `, ${location.country}` : ""}
          </h1>
          <p className="updated">Diperbarui {formatDateTime(fetchedAt)}</p>
        </div>
        <img src={iconUrl} alt={current.condition} className="weather-icon" />
      </div>

      <div className="temperature-row">
        <span className="temperature">{current.temp}&deg;</span>
        <div>
          <p className="condition">{current.condition}</p>
          <p className="feels">Terasa seperti {current.feelsLike}&deg;C</p>
        </div>
      </div>

      <div className="metric-grid">
        <Metric label="Kelembapan" value={`${current.humidity ?? "-"}%`} />
        <Metric label="Angin" value={formatWind(current.windSpeed)} />
        <Metric label="Tekanan" value={`${current.pressure ?? "-"} hPa`} />
        <Metric label="Visibilitas" value={formatVisibility(current.visibility)} />
      </div>
    </section>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
