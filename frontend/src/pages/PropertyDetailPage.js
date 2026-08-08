// 8.38  Make property cards clickable — clicking navigates to the detail page

import PropertyImageGallery from '../components/PropertyImageGallery';
import PropertyMap from '../components/PropertyMap';
import PropertyOpenHouses from '../components/PropertyOpenHouses';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchPropertyDetail } from '../api/client';


function PropertyDetailPage() {
    const { id } = useParams();     //reads :id from url
    const [property, setProperty] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchPropertyDetail(id)
            .then((result) => setProperty(result))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <p>Loading property...</p>;
    if (error) {
        return (
            <div className="property-detail">
                <Link to="/">Back to listings</Link>
                <p>Could not load this property: {error}</p>
            </div>
        );
    }

    const price = property.L_SystemPrice
        ? `$${Number(property.L_SystemPrice).toLocaleString()}`
        : 'Price N/A';

    return (
        <div className="property-detail">
            <Link to="/">Back to listings</Link>
            <PropertyImageGallery photosRaw={property.L_Photos} alt={property.L_Address} />
            <h1>{price}</h1>
            <h2>{property.L_Address}</h2>
            <p>{property.L_City} · {property.L_State} · {property.L_Zip}</p>
            <p>
                {property.L_Keyword2 ?? '-'} beds · {property.LM_Dec_3 ?? '—'} baths · {' '}
                {property.LM_Int2_3 ? Number(property.LM_Int2_3).toLocaleString() : '—'} sqft · {' '}
                Built {property.YearBuilt ?? '-'}
            </p>
            <h3>Description</h3>
            <p>{property.L_Remarks || 'No description available.'}</p>
            <PropertyMap lat={property.LMD_MP_Latitude} lng={property.LMD_MP_Longitude} address={property.L_Address} />
            <PropertyOpenHouses listingId={property.L_ListingID} />
        </div>
    );
}

export default PropertyDetailPage;