/**
 * Role detection logic test — verifies the three user states the app handles.
 */

type Role = 'Individual' | 'Institution' | 'NotSat';

const detectRole = (data: { role?: string } | null): Role => {
    if (!data || data.role === undefined || data.role === null) return 'NotSat';
    if (data.role === 'Individual') return 'Individual';
    if (data.role === 'Institution') return 'Institution';
    return 'NotSat';
};

describe('User role detection', () => {
    it('returns Individual for individual users', () => {
        expect(detectRole({ role: 'Individual' })).toBe('Individual');
    });

    it('returns Institution for institution users', () => {
        expect(detectRole({ role: 'Institution' })).toBe('Institution');
    });

    it('returns NotSat when role is null', () => {
        expect(detectRole({ role: null as any })).toBe('NotSat');
    });

    it('returns NotSat when data is null (user not yet in DB)', () => {
        expect(detectRole(null)).toBe('NotSat');
    });

    it('returns NotSat for unknown role values', () => {
        expect(detectRole({ role: 'Admin' })).toBe('NotSat');
    });
});
