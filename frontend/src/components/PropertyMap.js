// 8.43 propertymap using embed api
function PropertyMap({ lat, lng, address }) {
  const latNum = Number(lat);
  const lngNum = Number(lng);

  // only render with real, non-zero coordinates
  if (!latNum || !lngNum) return null;

  const apiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
  const embedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${latNum},${lngNum}&zoom=15`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latNum},${lngNum}`;

  return (
    <div className="property-map">
      <iframe
        title={`Map of ${address}`}
        src={embedUrl}
        width="100%"
        height="400"
        style={{ border: 0 }}
        loading="lazy"
        allowFullScreen
      />
      <a href={directionsUrl} target="_blank" rel="noopener noreferrer">Get Directions →</a>
    </div>
  );
}

export default PropertyMap;