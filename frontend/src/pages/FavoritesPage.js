// 9.2 favorites. store IDs of favorited properties in localStorage, and provide a hook to access them
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../hooks/useFavorites';
import { fetchPropertyDetail } from '../api/client';
import PropertyCard from '../components/PropertyCard';

function FavoritesPage() {
  const { favorites } = useFavorites();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    // fetch each favorited property (ignore any that no longer exist)
    Promise.all(favorites.map((id) => fetchPropertyDetail(id).catch(() => null)))
      .then((results) => setProperties(results.filter((p) => p !== null)))
      .finally(() => setLoading(false));
  }, [favorites]);

  return (
    <div>
      <Link to="/">← Back to listings</Link>
      <h1>Favorites ({favorites.length})</h1>
      {loading ? (
        <p>Loading favorites...</p>
      ) : properties.length === 0 ? (
        <p>No favorites yet. Click the heart on a property to save it.</p>
      ) : (
        <div className="property-grid">
          {properties.map((property) => (
            <PropertyCard key={property.L_ListingID} property={property} />
          ))}
        </div>
      )}
    </div>
  );
}

export default FavoritesPage;