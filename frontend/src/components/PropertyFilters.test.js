// 6.31 tests for propertyfilters component
import { render, screen, fireEvent } from '@testing-library/react';
import PropertyFilters from './PropertyFilters';

test('renders all the filter inputs', () => {
    render(<PropertyFilters onSearch={() => {}} />);

    expect(screen.getByPlaceholderText('City')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Zipcode')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Min Price')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Max Price')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument();

});

test('calls onSearch with the entered values when submitted', () => {
    const onSearch = jest.fn();
    render(<PropertyFilters onSearch={onSearch} />);

    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'Portland' } });
    fireEvent.click(screen.getByRole('button', { name: /search/i }));

    expect(onSearch).toHaveBeenCalledWith(expect.objectContaining({ city: 'Portland' }));
});

test('Clear resets the inputs and calls onSearch with empty filters', () => {
    const onSearch = jest.fn();
    render(<PropertyFilters onSearch={onSearch} />);

    const cityInput = screen.getByPlaceholderText('City');
    fireEvent.change(cityInput, { target: { value: 'Portland' } });
    fireEvent.click(screen.getByRole('button', { name: /clear/i }));

    expect(cityInput.value).toBe('');
    expect(onSearch).toHaveBeenCalledWith(expect.objectContaining({ city: '' }));
});