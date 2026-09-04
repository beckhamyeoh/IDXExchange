// 8.40 Build a PropertyImageCarousel component for listing cards
import { useState } from 'react';
import { FALLBACK_IMG } from '../utils/imageFallback';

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
    const [failed, setFailed] = useState([]);   // indices whose photo URL is dead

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

    // if the shown image's URL is dead, remember it and jump to the first working photo
    const handleImgError = () => {
        setFailed((prev) => {
            const next = prev.includes(index) ? prev : [...prev, index];
            const firstWorking = photos.findIndex((_, i) => !next.includes(i));
            if (firstWorking !== -1) setIndex(firstWorking);
            return next;
        });
    };
    const allPhotosFailed = failed.length >= photos.length;

    return (
        <div className="carousel">
            <img
                className="property-photo"
                src={allPhotosFailed ? FALLBACK_IMG : photos[index]}
                alt={alt}
                onError={handleImgError}
            />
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