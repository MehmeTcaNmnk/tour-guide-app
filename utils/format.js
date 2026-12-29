export function formatMeters(meters) {
  if (meters < 10) return '<10 m';
  return meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`;
}

export const formatDistance = (meters, t) => t('away', { d: formatMeters(meters) });

export function formatDuration(seconds, t) {
  const min = Math.max(1, Math.round(seconds / 60));
  return min < 60 ? `${min} ${t('min')}` : `${Math.floor(min / 60)} ${t('hour')} ${min % 60} ${t('min')}`;
}
