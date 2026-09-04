// 8.41 PropertyImageGallery component for the detail page (main image,
// thumbnail strip, lightbox on click)
import { useState, useEffect } from 'react';
import { FALLBACK_IMG } from '../utils/imageFallback';

const handleImgError = (e) => {
  e.currentTarget.onerror = null;   // avoid a loop if the fallback itself fails
  e.currentTarget.src = FALLBACK_IMG;
};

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
    const [failed, setFailed] = useState([]);   // indices whose photo URL is dead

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

    // when the main image fails, remember that index and jump to the first working photo
    const handleMainError = () => {
        setFailed((prev) => {
            const next = prev.includes(current) ? prev : [...prev, current];
            const firstWorking = photos.findIndex((_, i) => !next.includes(i));
            if (firstWorking !== -1) setCurrent(firstWorking);
            return next;
        });
    };
    const allPhotosFailed = failed.length >= photos.length;
    
    if (photos.length === 0) {
        return <div className="gallery-placeholder">No photos available</div>;
    }

    return (
        <div className="gallery">
            <img
                className="gallery-main"
                src={allPhotosFailed ? FALLBACK_IMG : photos[current]}
                alt={alt}
                onError={handleMainError}
                onClick={() => setLightboxOpen(true)}
            />

            <div className="gallery-thumbs">
                {photos.map((url, i) => (
                    <img   
                        key={i}
                        src={url}
                        alt={`${alt} thumbnail ${i + 1}`}
                        className={i === current ? 'thumb active' : 'thumb'}
                        onError={handleImgError}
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
                        onError={handleImgError}
                        onClick={(e) => e.stopPropagation()}        // click on img doesnt close
                    />
                </div>
            )}
        </div>
    );
}

export default PropertyImageGallery;