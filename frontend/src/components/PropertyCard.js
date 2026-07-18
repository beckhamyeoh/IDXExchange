// 5.24 listings page component with a grid of propertycard components
// pull the first photo url out of L_Photos
function getFirstPhoto(photosRaw){
    try{
        const photos = JSON.parse(photosRaw);
        if (Array.isArray(photos) && photos.length > 0){
            return photos[0];
        }
    } catch {}
    return null;
}

function PropertyCard({ property }) {
    const photo = getFirstPhoto(property.L_Photos);
    const price = property.L_SystemPrice ? 
    `${Number(property.L_SystemPrice).toLocaleString()}` : 'Price not available';

    const sqft = property.LM_Int2_3 ?
    `${Number(property.LM_Int2_3).toLocaleString()} sqft` : '— sqft';

    return (
        <div className="property-card">
            {photo ? <img className="property-photo"
                src={photo} alt={property.L_Address} />
                : <div className="property-photo placeholder">No photo available</div>}
            <p className="price">{price}</p>
            <p className="address">{property.L_Address}</p>
            <p className="location">{property.L_City}, {property.L_State}</p>
            <p className="specs">{property.L_Keyword2 ?? '—'} 
                bd · {property.LM_Dec_3 ?? '—'} ba · {sqft}
            </p>
        </div>
    );
}

export default PropertyCard;