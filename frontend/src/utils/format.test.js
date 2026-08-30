// tests for format utils
import { formatTime, formatDate } from './format';

describe('formatTime (24h -> 12h)', () => {
    test('returns empty string for missing input', () => {
        expect(formatTime('')).toBe('');
        expect(formatTime(undefined)).toBe('');
    });

    test('morning time -> AM', () => {
        expect(formatTime('08:30')).toBe('8:30 AM');
    });

    test('afternoon time -> PM', () => {
        expect(formatTime('15:45')).toBe('3:45 PM');
    });

    test('midnight -> 12 AM', () => {
        expect(formatTime('00:00')).toBe('12:00 AM');
    });
    
    test('noon -> 12 PM', () => {
        expect(formatTime('12:00')).toBe('12:00 PM');
    });
});

describe('formatDate(ISO -> "Tue, Jun 15")', () => {
    test('returns empty string for missing input', () => {
        expect(formatDate('')).toBe('');
    });
    
    test('formats a date with weekday, month, and day', () => {
        expect(formatDate('2026-06-15T12:00:00')).toBe('Mon, Jun 15');
    });
});