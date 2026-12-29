// Rating weighted by the number of reviews (a 5.0 from 1 review must not beat a 4.6 from 800)
export function ratingScore(p) {
  if (!p.rating) return 0;
  const reviews = p.userRatingCount || 0;
  const weight = 10; // how many reviews are needed before the place's own rating counts fully
  return (reviews / (reviews + weight)) * p.rating + (weight / (reviews + weight)) * 4.0;
}

// Text key of a short suggestion based on the current weather
export function weatherTipKey(w) {
  if (!w || typeof w === 'string') return '';
  const c = w.condition;
  if (c >= 200 && c < 600) return 'tipRain';
  if (c >= 600 && c < 700) return 'tipSnow';
  if (w.temp >= 30) return 'tipHot';
  if (w.temp <= 8) return 'tipCold';
  if (c === 800) return 'tipClear';
  return 'tipWalk';
}
