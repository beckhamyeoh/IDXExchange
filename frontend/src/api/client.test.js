// 6.30 tests for api client module
import { fetchProperties } from './client';

describe('fetchProperties', () => {
    afterEach(() => {
        jest.restoreAllMocks(); //clean slate after each test
    });

    test('returns the parsed data on a successful response', async () => {
        const mockData = { total: 2, results: [{ id:1 }, { id:2 }] };
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => mockData,
        });

        const result = await fetchProperties({ city: 'Portland' });

        expect(result).toEqual(mockData);
        expect(global.fetch).toHaveBeenCalledWith('/api/properties?city=Portland');
    });

    test('throws an error on failed response', async () => {
        global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });

        await expect(fetchProperties()).rejects.toThrow('Failed to fetch properties');
    });

    test('builds the query string from multiple parameters', async () => {
        global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) });

        await fetchProperties({ beds: 3, city: 'Portland' });
        
        expect(global.fetch).toHaveBeenCalledWith('/api/properties?beds=3&city=Portland');
    });
});