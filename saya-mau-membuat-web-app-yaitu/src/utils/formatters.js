export function formatTime(value) {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatDay(value) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(value));
}

export function formatDateTime(value) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatWind(speed) {
  if (typeof speed !== "number") return "-";
  return `${Math.round(speed * 3.6)} km/jam`;
}

export function formatVisibility(meters) {
  if (typeof meters !== "number") return "-";
  return `${(meters / 1000).toFixed(1)} km`;
}
