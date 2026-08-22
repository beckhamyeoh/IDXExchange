// 5.24 listings page component with a grid of propertycard components
// pull the first photo url out of L_Photos
import { useNavigate } from "react-router-dom"; // 8.38 make property cards clickable 
import PropertyImageCarousel from "./PropertyImageCarousel";
import { useFavorites } from "../hooks/useFavorites"; // 9.2 use favorites hook
import PropTypes from 'prop-types';

function PropertyCard({ property }) {
    const navigate = useNavigate();                 // so each card can trigger nav
    const { isFavorite, toggleFavorite } = useFavorites(); // 9.2 use favorites hook
    const favorited = isFavorite(property.L_ListingID); // 9.2 check if this property is favorited

    const handleFavoriteClick = (e) => {
        e.stopPropagation(); //dont navigate to the detail page
        toggleFavorite(property.L_ListingID);
    };

    const price = property.L_SystemPrice ? 
    `$${Number(property.L_SystemPrice).toLocaleString()}` : 'Price not available';

    const sqft = property.LM_Int2_3 ?
    `${Number(property.LM_Int2_3).toLocaleString()} sqft` : '— sqft';

    return (
        <div className="property-card" onClick={() =>
            navigate(`/property/${property.L_ListingID}`)}>
            <div className="card-image-wrap">
                <PropertyImageCarousel photosRaw={property.L_Photos} alt={
                property.L_Address} />
                <button
                    className="favorite-button"
                    onClick={handleFavoriteClick}
                    aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
                >
                    {favorited ? '❤️' : '🤍'}
                </button>
            </div>

            <p className="price">{price}</p>
            <p className="address">{property.L_Address}</p>
            <p className="location">{property.L_City}, {property.L_State}</p>
            <p className="specs">
                {property.L_Keyword2 ?? '—'} bd · {property.LM_Dec_3 ?? '—'} ba · {sqft}
            </p>
        </div>
    );
}

PropertyCard.propTypes = {
    property: PropTypes.shape({
        L_ListingID: PropTypes.string.isRequired,
        L_SystemPrice: PropTypes.number,
        L_Address: PropTypes.string,
        L_City: PropTypes.string,
        L_State: PropTypes.string,
        L_Keyword2: PropTypes.number,
        LM_Dec_3: PropTypes.string,
        LM_Int2_3: PropTypes.number,
        L_Photos: PropTypes.arrayOf(PropTypes.string),
    }).isRequired
};

export default PropertyCard;