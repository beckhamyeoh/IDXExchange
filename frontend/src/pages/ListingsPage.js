// 5.26 fetches data and handles loading/error/count states
// 6.28 filters integrated; 6.29 clear button
// 12 filters + page live in the URL query string, so they survive navigating
// into a listing and back — and make the search shareable/bookmarkable
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { fetchProperties } from '../api/client';
import PropertyCard from '../components/PropertyCard';
import PropertyFilters from '../components/PropertyFilters';
import Pagination from '../components/Pagination';
import { useFavorites } from '../hooks/useFavorites';

const ITEMS_PER_PAGE = 20;
const FILTER_KEYS = ['city', 'zipcode', 'minPrice', 'maxPrice', 'beds', 'baths'];

function ListingsPage(){
    const [ data, setData ] = useState(null);
    const [ loading, setLoading ] = useState(true);
    const [ error, setError ] = useState(null);
    const [ searchParams, setSearchParams ] = useSearchParams();
    const requestIdRef = useRef(0);
    const { favorites } = useFavorites();

    // read current filters + page straight from the URL
    const currentPage = Number(searchParams.get('page')) || 1;
    const filters = FILTER_KEYS.reduce((acc, key) => {
        acc[key] = searchParams.get(key) || '';
        return acc;
    }, {});

    // re-fetch whenever the URL (filters or page) changes
    useEffect(() => {
        setLoading(true);
        setError(null);
        const requestId = ++requestIdRef.current;

        const active = {};
        FILTER_KEYS.forEach((key) => {
            const val = searchParams.get(key);
            if (val) active[key] = val;
        });
        const page = Number(searchParams.get('page')) || 1;
        const offset = (page - 1) * ITEMS_PER_PAGE;

        fetchProperties({ ...active, limit: ITEMS_PER_PAGE, offset })
            .then((result) => { if (requestId === requestIdRef.current) setData(result); })
            .catch((err) => { if (requestId === requestIdRef.current) setError(err.message); })
            .finally(() => { if (requestId === requestIdRef.current) setLoading(false); });
    }, [searchParams]);

    // searching writes filters into the URL and resets to page 1
    const handleSearch = (newFilters) => {
        const params = new URLSearchParams();
        FILTER_KEYS.forEach((key) => {
            if (newFilters[key] !== '') params.set(key, newFilters[key]);
        });
        setSearchParams(params);   // no page param => page 1
    };

    // paging keeps the current filters and just changes the page
    const handlePageChange = (page) => {
        const params = new URLSearchParams(searchParams);
        params.set('page', page);
        setSearchParams(params);
        window.scrollTo(0, 0);
    };

    const totalPages = data ? Math.ceil(data.total / ITEMS_PER_PAGE) : 0;
    const startItem = (currentPage - 1) * ITEMS_PER_PAGE + 1;
    const endItem = data ? (currentPage - 1) * ITEMS_PER_PAGE + data.results.length : 0;

    return (
        <div>
            <header className="app-header">
                <h1 className="app-title">IDX Properties</h1>
                <Link className="favorites-link" to="/favorites">❤️ Favorites ({favorites.length})</Link>
            </header>
            <PropertyFilters onSearch={handleSearch} initialFilters={filters} />

            {loading && <p>Loading properties...</p>}
            {error && <p>Error loading properties: {error}</p>}

            {!loading && !error && data && (
                data.results.length === 0 ? (
                    <p>No properties found. Try adjusting your filters.</p>
                ) : (
                    <>
                        <p className="results-count">Showing {startItem}-{endItem} of {data.total.toLocaleString()} properties</p>
                        <div className="property-grid">
                            {data.results.map((property) => (
                                <PropertyCard key={property.id} property={property} />
                            ))}
                        </div>

                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                        />
                    </>
                )
            )}
        </div>
    );
}

export default ListingsPage;