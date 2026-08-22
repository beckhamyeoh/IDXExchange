// 24hr to 12hr
export function formatTime(t) {
  if (!t) return '';
  const [h, m] = t.split(':');
  const hour = Number(h);
  const hour12 = hour % 12 || 12;
  return `${hour12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
}

// ISO date → "Tue, Jun 16"
export function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}