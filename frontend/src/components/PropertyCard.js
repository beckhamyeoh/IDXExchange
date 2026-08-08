// 5.24 listings page component with a grid of propertycard components
// pull the first photo url out of L_Photos
import { useNavigate } from "react-router-dom"; // 8.38 make property cards clickable 
import PropertyImageCarousel from "./PropertyImageCarousel";

function PropertyCard({ property }) {
    const navigate = useNavigate();                 // so each card can trigger nav

    const price = property.L_SystemPrice ? 
    `$${Number(property.L_SystemPrice).toLocaleString()}` : 'Price not available';

    const sqft = property.LM_Int2_3 ?
    `${Number(property.LM_Int2_3).toLocaleString()} sqft` : '— sqft';

    return (
        <div className="property-card" onClick={() =>
            navigate(`/property/${property.L_ListingID}`)}>

            <PropertyImageCarousel photosRaw={property.L_Photos} alt={property.L_Address} />
            <p className="price">{price}</p>
            <p className="address">{property.L_Address}</p>
            <p className="location">{property.L_City}, {property.L_State}</p>
            <p className="specs">
                {property.L_Keyword2 ?? '—'} bd · {property.LM_Dec_3 ?? '—'} ba · {sqft}
            </p>
        </div>
    );
}

export default PropertyCard;