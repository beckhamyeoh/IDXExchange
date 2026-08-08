// 5.23 api client module with functions for fetching properties
// all backend API calls should be made through this client to ensure that the correct headers are set and that the correct base URL is used
const BASE_URL = '/api';

// fetch a page of properties
export async function fetchProperties(params = {}){
    const query = new URLSearchParams(params).toString();
    const url = query ? `${BASE_URL}/properties?${query}` : `${BASE_URL}/properties`;
    
    const response = await fetch(url);
    if (!response.ok){
        throw new Error(`Failed to fetch properties (status ${response.status})`);
    }
    return response.json();
}

// fetch a single property by listing ID
export async function fetchPropertyDetail(id){
    const response = await fetch(`${BASE_URL}/properties/${id}`);
    if (!response.ok){
        throw new Error(`Failed to fetch property ${id} (status ${response.status})`);
    }
    return response.json();
}

// 8.45 Display open houses with date, start/end time, and remarks 
export async function fetchOpenHouses(id){
        const response = await fetch(`${BASE_URL}/properties/${id}/openhouses`);
    if (!response.ok){
        throw new Error(`Failed to fetch open houses (status ${response.status})`);
    }
    return response.json();
}