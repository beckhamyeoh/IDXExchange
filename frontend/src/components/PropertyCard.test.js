// tests for PropertyCard component
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FavoritesProvider }   from '../hooks/useFavorites';
import PropertyCard from './PropertyCard';

// sample property with every field filled in
const property = {
    L_ListingID: '1000291026',
    L_SystemPrice: 450000,
    L_Address: '123 Main St',
    L_City: 'Oroville',
    L_State: 'CA',
    L_Keyword2: 3,
    LM_Dec_3: '2',
    LM_Int2_3: 1800,
    L_Photos: [],
};

// PropertyCard needs a router (useNavigate) and the Favorites context
// wrap it in both for every test
function renderCard(props = property) {
    return render(
        <MemoryRouter>
            <FavoritesProvider>
                <PropertyCard property={props} />
            </FavoritesProvider>
        </MemoryRouter>
    );
}

beforeEach(() => {
    localStorage.clear(); // favorites persist to localStorage
});

describe('PropertyCard', () => {
    test('renders the formatted price, address, location, and specs', () => {
        renderCard();
        expect(screen.getByText('$450,000')).toBeInTheDocument();
        expect(screen.getByText('123 Main St')).toBeInTheDocument();
        expect(screen.getByText('Oroville, CA')).toBeInTheDocument();
        expect(screen.getByText(/3 bd/)).toBeInTheDocument();
        expect(screen.getByText(/2 ba/)).toBeInTheDocument();
        expect(screen.getByText(/1,800 sqft/)).toBeInTheDocument();
    });

    test('shows a price fallback when L_SystemPrice is missing', () => {
        renderCard({ ...property, L_SystemPrice: undefined });
        expect(screen.getByText('Price not available')).toBeInTheDocument();
    });

    test('starts unfavorited and toggles the heart when clicked', () => {
        renderCard();

        //starts as "Add to favorites" (unfilled heart)
        const addBtn = screen.getByRole('button', { name: /add to favorites/i });
        expect(addBtn).toBeInTheDocument();
        fireEvent.click(addBtn);

        //clicking flips it to "Remove from favorites" (filled heart)
        expect(
            screen.getByRole('button', { name: /remove from favorites/i })
        ).toBeInTheDocument();
    });
});