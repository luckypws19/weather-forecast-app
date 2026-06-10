import { useState } from "react";
import { searchLocations } from "../api/openWeather";

export default function SearchPanel({ onSelectLocation, onUseCurrentLocation }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedQuery = query.trim();

    if (!trimmedQuery) return;

    setStatus("loading");
    setMessage("");

    try {
      const locations = await searchLocations(trimmedQuery);
      setResults(locations);
      setStatus("idle");
      setMessage(
        locations.length ? "" : "Kota tidak ditemukan. Coba nama lain.",
      );
    } catch (error) {
      setStatus("error");
      setResults([]);
      setMessage(error.message);
    }
  }

  return (
    <section className="search-panel" aria-label="Cari lokasi">
      <form className="search-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="city-search">
          Cari kota
        </label>
        <input
          id="city-search"
          type="search"
          placeholder="Cari kota..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Mencari" : "Cari"}
        </button>
      </form>

      <button className="location-button" type="button" onClick={onUseCurrentLocation}>
        Gunakan lokasi saya
      </button>

      {message && <p className="panel-message">{message}</p>}

      {results.length > 0 && (
        <div className="search-results">
          {results.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectLocation(item)}
            >
              <span>{item.name}</span>
              <small>
                {[item.state, item.country].filter(Boolean).join(", ")}
              </small>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
