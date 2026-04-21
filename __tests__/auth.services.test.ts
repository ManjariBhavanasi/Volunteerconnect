import { signUpIndividualUsers, signUpInstitutionUsers, signInUsers, resetPassword } from '../src/services/auth.services';

// Mock Supabase so tests never hit the network
jest.mock('../src/services/supabase', () => ({
    supabase: {
        auth: {
            signUp: jest.fn(),
            signInWithPassword: jest.fn(),
            resetPasswordForEmail: jest.fn(),
        },
        from: jest.fn(() => ({
            insert: jest.fn().mockResolvedValue({ error: null }),
        })),
    },
}));

// Suppress Alert in tests
jest.mock('react-native', () => ({
    Alert: { alert: jest.fn() },
}));

import { supabase } from '../src/services/supabase';
import { Alert } from 'react-native';

const mockSignUp = supabase.auth.signUp as jest.Mock;
const mockSignIn = supabase.auth.signInWithPassword as jest.Mock;
const mockReset = supabase.auth.resetPasswordForEmail as jest.Mock;
const mockAlert = Alert.alert as jest.Mock;

beforeEach(() => {
    jest.clearAllMocks();
});

// ─── signUpIndividualUsers ───────────────────────────────────────────────────

describe('signUpIndividualUsers', () => {
    const validPayload = {
        email: 'test@example.com',
        password: 'Password123!',
        displayName: 'Test User',
        phone: '1234567890',
    };

    it('calls supabase.auth.signUp with correct arguments', async () => {
        mockSignUp.mockResolvedValue({ data: { user: { id: 'uid-1' } }, error: null });

        await signUpIndividualUsers(validPayload);

        expect(mockSignUp).toHaveBeenCalledWith(
            expect.objectContaining({
                email: 'test@example.com',
                password: 'Password123!',
            }),
        );
    });

    it('inserts a user row into the database after successful signup', async () => {
        const mockInsert = jest.fn().mockResolvedValue({ error: null });
        (supabase.from as jest.Mock).mockReturnValue({ insert: mockInsert });
        mockSignUp.mockResolvedValue({ data: { user: { id: 'uid-1' } }, error: null });

        await signUpIndividualUsers(validPayload);

        expect(supabase.from).toHaveBeenCalledWith('users');
        expect(mockInsert).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({ role: 'Individual', uid: 'uid-1' }),
            ]),
        );
    });

    it('shows an alert when the email is already in use', async () => {
        mockSignUp.mockResolvedValue({
            data: {},
            error: { message: 'User already exists' },
        });

        await signUpIndividualUsers(validPayload);

        expect(mockAlert).toHaveBeenCalledWith('Error', 'Email-already-in-use', expect.any(Array));
    });

    it('shows an alert for invalid email', async () => {
        mockSignUp.mockResolvedValue({
            data: {},
            error: { message: 'invalid email address' },
        });

        await signUpIndividualUsers(validPayload);

        expect(mockAlert).toHaveBeenCalledWith('Error', 'Invalid email', expect.any(Array));
    });
});

// ─── signUpInstitutionUsers ──────────────────────────────────────────────────

describe('signUpInstitutionUsers', () => {
    const validPayload = {
        email: 'org@example.com',
        password: 'Password123!',
        displayName: 'Test Org',
        phone: '9876543210',
        registrationNumber: 'REG-001',
    };

    it('calls supabase.auth.signUp with Institution role', async () => {
        mockSignUp.mockResolvedValue({ data: { user: { id: 'uid-2' } }, error: null });

        await signUpInstitutionUsers(validPayload);

        expect(mockSignUp).toHaveBeenCalledWith(
            expect.objectContaining({
                options: expect.objectContaining({
                    data: expect.objectContaining({ role: 'Institution' }),
                }),
            }),
        );
    });

    it('inserts an institution row with registrationNumber', async () => {
        const mockInsert = jest.fn().mockResolvedValue({ error: null });
        (supabase.from as jest.Mock).mockReturnValue({ insert: mockInsert });
        mockSignUp.mockResolvedValue({ data: { user: { id: 'uid-2' } }, error: null });

        await signUpInstitutionUsers(validPayload);

        expect(mockInsert).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({
                    role: 'Institution',
                    profile: expect.objectContaining({ registrationNumber: 'REG-001' }),
                }),
            ]),
        );
    });
});

// ─── signInUsers ─────────────────────────────────────────────────────────────

describe('signInUsers', () => {
    it('calls signInWithPassword with provided credentials', async () => {
        mockSignIn.mockResolvedValue({ data: { user: { id: 'uid-3' } }, error: null });

        await signInUsers({ email: 'user@example.com', password: 'pass123' });

        expect(mockSignIn).toHaveBeenCalledWith({ email: 'user@example.com', password: 'pass123' });
    });

    it('shows an alert on invalid credentials', async () => {
        mockSignIn.mockResolvedValue({
            data: {},
            error: { message: 'Invalid login credentials' },
        });

        await signInUsers({ email: 'user@example.com', password: 'wrongpass' });

        expect(mockAlert).toHaveBeenCalledWith('Invalid Username or password');
    });
});

// ─── resetPassword ────────────────────────────────────────────────────────────

describe('resetPassword', () => {
    it('calls resetPasswordForEmail with the provided email', async () => {
        mockReset.mockResolvedValue({ error: null });

        const result = await resetPassword('user@example.com');

        expect(mockReset).toHaveBeenCalledWith('user@example.com');
        expect(result).toEqual({ success: true });
    });

    it('throws when Supabase returns an error', async () => {
        const err = new Error('Email not found');
        mockReset.mockResolvedValue({ error: err });

        await expect(resetPassword('bad@example.com')).rejects.toThrow('Email not found');
    });
});
