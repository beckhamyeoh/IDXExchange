//8.45 display open houses with date, start/end time, and remarks
import { useState, useEffect } from 'react';
import { fetchOpenHouses } from '../api/client';

// remarks live inside the all_data JSON blob
function getRemarks(allData) {
    try {
        return JSON.parse(allData).OpenHouseRemarks || '';
    } catch {
        return null;
    }
}

// 12h time formatting
function formatTime(t){
    if (!t) return '';
    const [h, m] = t.split(':');
    const hour = Number(h);
    const hour12 = hour % 12 || 12
    return `${hour12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
}

function formatDate(d){
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function PropertyOpenHouses({ listingId }) {
    const [openHouses, setOpenHouses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOpenHouses(listingId)
            .then((result) => setOpenHouses(result))
            .catch(() => setOpenHouses([]))
            .finally(() => setLoading(false));
    }, [listingId]);

    if (loading) return <p>Loading open houses...</p>;

    return (
        <div className="open-houses">
            <h3>Open Houses</h3>
            {openHouses.length === 0 ? (
                <p>No open houses scheduled.</p>
            ) : (
                <ul>
                    {openHouses.map((oh) => {
                        const remarks = getRemarks(oh.all_data);
                        return (
                            <li key={oh.id}>
                                <strong>{formatDate(oh.OpenHouseDate)}</strong> {formatTime(oh.OH_StartTime)} - {formatTime(oh.OH_EndTime)}                                {remarks && <p className="oh-remarks">{remarks}</p>}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

export default PropertyOpenHouses;