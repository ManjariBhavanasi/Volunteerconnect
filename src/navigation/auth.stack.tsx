import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
    SignInIndividualsScreen,
    SignInInstitutionsScreen,
    SignUpIndividualsScreen,
    SignUpInstitutionsScreen,
} from '../screens';
import { AuthStackParamList } from '../types';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
export function AuthStacks() {
    return (
        <AuthStack.Navigator
            initialRouteName="SignInIndividuals"
            screenOptions={{
                headerTitleAlign: 'center',
                headerShown: false,
            }}>
            <AuthStack.Screen
                name="SignInIndividuals"
                component={SignInIndividualsScreen}
                options={{
                    headerTitle: 'Sign In',
                }}
            />
            <AuthStack.Screen
                name="SignUpIndividuals"
                component={SignUpIndividualsScreen}
                options={{
                    headerTitle: 'Sign Up',
                }}
            />
            <AuthStack.Screen
                name="SignInInstitutions"
                component={SignInInstitutionsScreen}
                options={{
                    headerTitle: 'Sign In',
                }}
            />
            <AuthStack.Screen
                name="SignUpInstitutions"
                component={SignUpInstitutionsScreen}
                options={{
                    headerTitle: 'Sign Up',
                }}
            />
            <AuthStack.Screen
                name="ForgotPasswordScreen"
                component={ForgotPasswordScreen}
                options={{
                    headerTitle: 'Forgot password',
                }}
            />

        </AuthStack.Navigator>
    );
}
