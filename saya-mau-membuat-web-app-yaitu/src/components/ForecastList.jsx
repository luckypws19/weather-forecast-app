import { formatDay, formatTime, formatWind } from "../utils/formatters";

export default function ForecastList({ hourly, daily }) {
  return (
    <div className="forecast-layout">
      <section className="forecast-section" aria-label="Prakiraan per jam">
        <div className="section-heading">
          <h2>Beberapa jam ke depan</h2>
          <span>3 jam</span>
        </div>
        <div className="hourly-list">
          {hourly.map((item) => (
            <article className="hour-card" key={item.time}>
              <time>{formatTime(item.time)}</time>
              <img
                src={`https://openweathermap.org/img/wn/${item.icon}@2x.png`}
                alt={item.condition}
              />
              <strong>{item.temp}&deg;</strong>
              <small>{item.pop}% hujan</small>
              <small>{formatWind(item.windSpeed)}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="forecast-section" aria-label="Prakiraan harian">
        <div className="section-heading">
          <h2>Prakiraan 5 hari</h2>
          <span>Ringkas</span>
        </div>
        <div className="daily-list">
          {daily.map((item) => (
            <article className="day-row" key={item.date}>
              <time>{formatDay(`${item.date}T12:00:00`)}</time>
              <img
                src={`https://openweathermap.org/img/wn/${item.icon}@2x.png`}
                alt={item.condition}
              />
              <span>{item.condition}</span>
              <strong>
                {item.max}&deg; / {item.min}&deg;
              </strong>
              <small>{item.pop}%</small>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
