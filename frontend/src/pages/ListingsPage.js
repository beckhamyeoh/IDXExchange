import { useState, useEffect } from 'react';
import { fetchProperties } from '../api/client';
import PropertyCard from '../components/PropertyCard';
import PropertyFilters from '../components/PropertyFilters';

function ListingsPage(){
    const [ data, setData ] = useState( null ); // the api response
    const [ loading, setLoading ] = useState(true); // whether the api call is in progress
    const [ error, setError ] = useState(null); // any error that occurred during the api call

    // reusable loader strips empty filters then fetches
    const loadProperties = (filters) => {
        setLoading(true);
        setError(null);

        // dont send empty filters to the api
        const active = {};
        Object.keys(filters).forEach((key) => {
            if (filters[key] !== '') active[key] = filters[key];
        });

        fetchProperties({ ...active, limit: 20, offset: 0 })
            .then((result) => setData(result))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadProperties({}); // load all properties on first render
    }, []);

    if (loading) return <p>Loading properties...</p>;
    if (error) return <p>Error loading properties: {error}</p>;

    return (
        <div>
            <h1>Properties</h1>
            <PropertyFilters onSearch={loadProperties} />

            {loading && <p>Loading properties...</p>}
            {error && <p>Error loading properties: {error}</p>}

            {!loading && !error && data && (
                <>
                    <p>Showing {data.results.length} of {data.total.toLocaleString()} properties</p>
                    {data.results.length === 0 ? (
                        <p>No properties found. Try adjusting your filters.</p>
                    ) : (
                        <div className="property-grid">
                            {data.results.map((property) => (
                                <PropertyCard key={property.id} property={property} />
                            ))}
                        </div>
                    ) }
                </>
            )}
        </div>

    );
}

export default ListingsPage;