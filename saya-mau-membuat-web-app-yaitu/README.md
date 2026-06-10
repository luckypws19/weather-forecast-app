# Weather Forecast App

Aplikasi cuaca mobile-first dengan geolocation, pencarian kota, data real-time dari OpenWeather, dan cache offline untuk data terakhir.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Buat `.env.local` dari contoh:

   ```bash
   cp .env.example .env.local
   ```

3. Isi API key OpenWeather:

   ```env
   VITE_OPENWEATHER_API_KEY=your_openweather_api_key_here
   ```

4. Jalankan app:

   ```bash
   npm run dev
   ```

## Fitur

- Geolocation otomatis dengan fallback pencarian kota.
- Current weather dan 5 day / 3 hour forecast dari OpenWeather.
- Reverse geocoding untuk nama lokasi dari koordinat.
- Cache data terakhir di `localStorage` untuk kondisi offline.
- UI Bahasa Indonesia dengan satuan metric.
