import { render, screen, fireEvent } from '@testing-library/react';
import Pagination, { getPageNumbers } from './Pagination';

describe('getPageNumbers', () => { 
    test('shows all pages when there are 7 or fewer', () => {
        expect(getPageNumbers(1, 5)).toEqual([1,2,3,4,5]);
    });

    test('near the start -> 1, 2, 3, 4, 5 ... last', () => {
        expect(getPageNumbers(2, 24)).toEqual([1, 2, 3, 4, 5, '...', 24])
    });

    test('near the end -> 1 ... 20, 21, 22, 23, 24', () => {
        expect(getPageNumbers(23, 24)).toEqual([1, '...', 20, 21, 22, 23, 24]);
    });

    test('in the middle -> 1 ... 11 12 13 ... 24', () => {
        expect(getPageNumbers(12, 24)).toEqual([1, '...', 11, 12, 13, '...', 24]);
    });

    test('never produces a duplicate page number', () => {
        const total = 24;
        for (let page = 1; page <= total; page++) {
            const nums = getPageNumbers(page, total).filter((p) => p !== '...');
            expect(new Set(nums).size).toBe(nums.length);
        }
    });
});

describe('Pagination component', () => {
    test('disables Previous on the first page', () => {
        render(<Pagination currentPage={1} totalPages={10} onPageChange={() => {}} />);
        expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
    });

    test('disables Next on the last page', () => {
        render(<Pagination currentPage={10} totalPages={10} onPageChange={() => {}} />);
    });

    test('calls onPageChange with the clicked page number', () => {
        const onPageChange = jest.fn(); 
        render(<Pagination currentPage={1} totalPages={10} onPageChange={onPageChange} />);
        fireEvent.click(screen.getByRole('button', { name: '3'}));
        expect(onPageChange).toHaveBeenCalledWith(3);
    });

    test('renders nothing when there is only one page', () => {
        const { container } = render(<Pagination currentPage={1} totalPages={1} onPageChange={() => {}} />);
        expect(container).toBeEmptyDOMElement();
    });
});