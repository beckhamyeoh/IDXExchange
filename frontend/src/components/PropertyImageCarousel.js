// 8.40 Build a PropertyImageCarousel component for listing cards
import { useState } from 'react';

// parse all photo urls from L_Photos defensively
function parsePhotos(photosRaw) {
    try {
        const photos = JSON.parse(photosRaw);
        if (Array.isArray(photos)) return photos;
    } catch{}
    return [];
}

function PropertyImageCarousel({ photosRaw, alt }) {
    const photos = parsePhotos(photosRaw);
    const [index, setIndex] = useState(0);

    if (photos.length === 0){
        return <div className="property-photo placeholder">No photo available</div>;
    }

    const showPrev = (e) => {
        e.stopPropagation();
        setIndex((i) => (i === 0 ? photos.length - 1 : i - 1));
    };

    const showNext = (e) => {
        e.stopPropagation();
        setIndex((i) => (i === photos.length - 1 ? 0 : i + 1));
    };

    return (
        <div className="carousel">
            <img className="property-photo" src={photos[index]} alt={alt} />
            {photos.length > 1 && (
                <>
                    <button className="carousel-arrow left" onClick={showPrev}>{"<"}</button>
                    <button className="carousel-arrow right" onClick={showNext}>{">"}</button>
                    <span className="carousel-counter">{index + 1} / {photos.length}</span>
                </>
            )}
        </div>
    );
}

export default PropertyImageCarousel;