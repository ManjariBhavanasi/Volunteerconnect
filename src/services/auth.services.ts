import { supabase } from './supabase';
import { SignUpIndividualUsers, SignUpInstitutionUsers } from '../types';
import { defaultUserPhotoUrl } from '../res';
import { Alert } from 'react-native';
export const signUpIndividualUsers = async ({ email, password, phone, displayName }: SignUpIndividualUsers) => {
    try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    displayName,
                    phone,
                    photoURL: defaultUserPhotoUrl,
                    role: 'Individual',
                },
            },
        });

        if (error) {
            if (error.message.includes('already exists') || error.message.includes('already in use')) {
                Alert.alert('Error', 'Email-already-in-use', [
                    { text: 'OK', onPress: () => console.log('OK Pressed') },
                ]);
            } else if (error.message.includes('weak')) {
                Alert.alert('Error', 'Weak password', [{ text: 'OK', onPress: () => console.log('OK Pressed') }]);
            } else if (error.message.includes('invalid')) {
                Alert.alert('Error', 'Invalid email', [{ text: 'OK', onPress: () => console.log('OK Pressed') }]);
            } else {
                Alert.alert('Error', error.message);
            }
            console.error(error);
            return;
        }

        if (data?.user) {
            const { error: dbError } = await supabase.from('users').insert([
                {
                    uid: data.user.id,
                    profile: {
                        email,
                        displayName,
                        phone,
                        photoURL: defaultUserPhotoUrl,
                        address: '',
                        lastBloodDonationDate: new Date(),
                        points: {
                            SocialEventsJoinActivityPoint: 0,
                            ProfessionalRequestJoinActivityPoint: 0,
                            FinancialRequestJoinActivityPoint: 0,
                            SocialEventsJoined: 0,
                            ProfessionalRequestJoined: 0,
                            FinancialRequestJoined: 0,
                            TotalBloodDonations: 0,
                        },
                    },
                    isBloodDonation: false,
                    role: 'Individual',
                },
            ]);

            if (dbError) {
                console.warn(dbError);
            } else {
                console.log('User account created & signed in!');
                console.log('Document successfully written!');
            }
        }
    } catch (e) {
        console.error(e);
    }
};
export const signUpInstitutionUsers = async ({
    email,
    password,
    registrationNumber,
    displayName,
    phone,
}: SignUpInstitutionUsers) => {
    try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    displayName,
                    registrationNumber,
                    phone,
                    photoURL: defaultUserPhotoUrl,
                    role: 'Institution',
                },
            },
        });

        if (error) {
            if (error.message.includes('already exists') || error.message.includes('already in use')) {
                console.log('That email address is already in use!');
            } else if (error.message.includes('weak')) {
                console.log('auth/weak-password');
            } else if (error.message.includes('invalid')) {
                console.log('That email address is invalid!');
            }
            console.error(error);
            return;
        }

        if (data?.user) {
            const { error: dbError } = await supabase.from('users').insert([
                {
                    uid: data.user.id,
                    role: 'Institution',
                    profile: {
                        email,
                        displayName,
                        registrationNumber,
                        phone,
                        photoURL: defaultUserPhotoUrl,
                        address: '',
                    },
                },
            ]);

            if (dbError) {
                console.warn(dbError);
            } else {
                console.log('Document successfully written!');
            }
        }
    } catch (e) {
        console.error(e);
    }
};

export const signInUsers = async ({ email, password }: { email: string; password: string }) => {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            if (error.message.includes('Invalid login credentials')) {
                Alert.alert('Invalid Username or password');
            } else {
                Alert.alert('Error', error.message);
            }
            console.error(error);
            return;
        }

        if (data?.user) {
            console.log('User signed in!');
        }
    } catch (e) {
        console.error(e);
        Alert.alert('Error', 'An unexpected error occurred');
    }
};

export const signOutUsers = async () => {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.error(error);
        }
    } catch (e) {
        console.error(e);
    }
};

export const resetPassword = async (email: string) => {
    try {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) {
            throw error;
        }
        return { success: true };
    } catch (e) {
        console.error(e);
        throw e;
    }
};
