// 5.26 fetches data and handles the loading/error/count states
// 6.28  Integrate filters into the ListingsPage — searching updates the property list
// 6.29 "Clear Filters" button resets the form and reloads all properties
import { useState, useEffect, useRef } from 'react';
import { fetchProperties } from '../api/client';
import PropertyCard from '../components/PropertyCard';
import PropertyFilters from '../components/PropertyFilters'; // 6
import Pagination from '../components/Pagination'
import { Link } from 'react-router-dom';
import { useFavorites } from '../hooks/useFavorites';

const ITEMS_PER_PAGE = 20;

function ListingsPage(){
    const [ data, setData ] = useState( null ); // the api response
    const [ loading, setLoading ] = useState(true); // whether the api call is in progress
    const [ error, setError ] = useState(null); // any error that occurred during the api call
    const [ filters, setFilters ] = useState({});   // applied filters
    const [ currentPage, setCurrentPage ] = useState(1);
    const requestIdRef = useRef(0);             // track latest request
    const { favorites } = useFavorites();
    
    // re-fetch whenever the filters or the page changes
    useEffect(() => {
        setLoading(true);
        setError(null);
        const requestId = ++requestIdRef.current;

        const active = {};
        Object.keys(filters).forEach((key) => {
            if (filters[key] !== '') active[key] = filters[key];
        });

        const offset = (currentPage - 1) * ITEMS_PER_PAGE;

        fetchProperties({ ...active, limit: ITEMS_PER_PAGE, offset })
            .then((result) => { if (requestId === requestIdRef.current) setData(result); })
            .catch((err) => { if (requestId === requestIdRef.current) setError(err.message); })
            .finally(() => { if (requestId === requestIdRef.current) setLoading(false); });
    }, [filters, currentPage]);

    const handleSearch = (newFilters) => {
        setFilters(newFilters);
        setCurrentPage(1);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo(0, 0);
    };

    const totalPages = data ? Math.ceil(data.total / ITEMS_PER_PAGE) : 0;
    const startItem = (currentPage - 1) * ITEMS_PER_PAGE + 1;
    const endItem = data ? (currentPage - 1) * ITEMS_PER_PAGE + data.results.length : 0;

    return (
        <div>
            <h1>Properties</h1>
            <Link to="/favorites">❤️ Favorites ({favorites.length})</Link>
            <PropertyFilters onSearch={handleSearch} />

            {loading && <p>Loading properties...</p>}
            {error && <p>Error loading properties: {error}</p>}

            {!loading && !error && data && (
                data.results.length === 0 ? (
                    <p>No properties found. Try adjusting your filters.</p>
                ) : (
                    <>
                        <p>Showing {startItem}-{endItem} of {data.total.toLocaleString()} properties</p>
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