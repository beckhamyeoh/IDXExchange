// Shared inline SVG placeholder shown when a photo URL is dead/expired.
export const FALLBACK_IMG =
  'data:image/svg+xml,' +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'>" +
    "<rect width='100%' height='100%' fill='#e5e7eb'/>" +
    "<text x='50%' y='50%' fill='#9ca3af' font-family='sans-serif' font-size='18' text-anchor='middle' dominant-baseline='middle'>No photo available</text>" +
    "</svg>"
  );