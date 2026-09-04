// 6.27 PropertyFilters component with inputs
import { useState } from 'react';

const EMPTY_FILTERS = { city: '', zipcode: '', minPrice: '', maxPrice: '', 
    beds: '', baths: '' };

function PropertyFilters({ onSearch, initialFilters }){
    const [filters, setFilters] = useState(initialFilters || EMPTY_FILTERS);

    // one handler for all inputs
    const handleChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();    // stop browser from reloading the page
        onSearch(filters);
    };

    const handleClear = () => {
        setFilters(EMPTY_FILTERS);
        onSearch(EMPTY_FILTERS);
    }

    return (
        <form className="property-filters" onSubmit={handleSubmit}>
            <input name="city" placeholder="City" value={filters.city} 
                onChange={handleChange} />
            <input name="zipcode" placeholder="Zipcode" value={filters.zipcode} 
                onChange={handleChange} />
            <input name="minPrice" placeholder="Min Price" value={filters.minPrice} 
                onChange={handleChange} />
            <input name="maxPrice" placeholder="Max Price" value={filters.maxPrice} 
                onChange={handleChange} />

            <select name="beds" value={filters.beds} onChange={handleChange}>
                <option value="">Beds</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
                <option value="5">5+</option>
            </select>

            <select name="baths" value={filters.baths} onChange={handleChange}>
                <option value="">Baths</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
                <option value="5">5+</option>
            </select>

            <button type="submit">Search</button>
            <button type="button" onClick={handleClear}>Clear</button>
        </form>
    );
}

export default PropertyFilters;