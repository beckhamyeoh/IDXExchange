// 8.41 PropertyImageGallery component for the detail page (main image,
// thumbnail strip, lightbox on click)
import { useState, useEffect } from 'react';

function parsePhotos(photosRaw){
    try{
        const photos = JSON.parse(photosRaw);
        if (Array.isArray(photos)) return photos;
    } catch {}
    return [];
}

function PropertyImageGallery({ photosRaw, alt }){
    const photos = parsePhotos(photosRaw);
    const [current, setCurrent] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);

    // keyboard controls: on doc so they always fire
    useEffect(() => {
        if (!lightboxOpen) return;

        const handleKey = (e) => {
            if (e.key === 'Escape') setLightboxOpen(false);
            if (e.key === 'ArrowLeft') setCurrent((i) =>(
                i === 0 ? photos.length - 1 : i - 1));
            if (e.key === 'ArrowRight') setCurrent((i) => (
                i === photos.length - 1 ? 0 : i + 1));
        };

        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [lightboxOpen, photos.length]);

    if (photos.length === 0) {
        return <div className="gallery-placeholder">No photos available</div>;
    }

    return (
        <div className="gallery">
            <img
                className="gallery-main"
                src={photos[current]}
                alt={alt}
                onClick={() => setLightboxOpen(true)}
            />

            <div className="gallery-thumbs">
                {photos.map((url, i) => (
                    <img   
                        key={i}
                        src={url}
                        alt={`${alt} thumbnail ${i + 1}`}
                        className={i === current ? 'thumb active' : 'thumb'}
                        onClick={() => setCurrent(i)}
                    />
                ))}
            </div>

            {lightboxOpen && (
                <div className="lightbox" onClick={() => setLightboxOpen(false)}>
                    <img
                        className="lightbox-img"
                        src={photos[current]}
                        alt={alt}
                        onClick={(e) => e.stopPropagation()}        // click on img doesnt close
                    />
                </div>
            )}
        </div>
    );
}

export default PropertyImageGallery;