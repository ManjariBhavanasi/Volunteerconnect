import React, { FC, useState } from 'react';
import * as yup from 'yup';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
    Pressable,
    SafeAreaView,
    StatusBar,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Appearance,
    StyleSheet,
} from 'react-native';
import { AuthStackParamList } from '../../types';
import { Formik } from 'formik';
import { signInUsers } from '../../services';
import { ErrorMessage, PasswordInput } from '../../components';
import { ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const ValidationSchema = yup.object().shape({
    email: yup.string().required('Please enter the email').email().max(50),
    password: yup.string().required('Please enter the password').min(8),
});

type SignInInstitutionsScreenProps = NativeStackScreenProps<AuthStackParamList, 'SignInInstitutions'>;

export const SignInInstitutionsScreen: FC<SignInInstitutionsScreenProps> = ({ navigation: { navigate }, route }) => {
    const isDarkMode = Appearance.getColorScheme() === 'dark';
    const navigation = useNavigation();

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
            <StatusBar
                backgroundColor={isDarkMode ? '#121212' : '#fff'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />

            <View style={styles.contentContainer}>
                {/* Logo Area */}
                <View style={styles.logoContainer}>
                    <View style={styles.logoIcon}>
                        <MaterialCommunityIcons name="hand-heart" size={32} color="#3A8B50" />
                    </View>
                    <Text style={[styles.logoText, { color: isDarkMode ? '#fff' : '#000' }]}>
                        Volunteer <Text style={styles.logoSubText}>Connect</Text>
                    </Text>
                </View>

                {/* Header */}
                <Text style={[styles.title, { color: isDarkMode ? '#fff' : '#000' }]}>Institution Login</Text>
                <Text style={styles.subtitle}>
                    Log in to make a difference. New? Sign up.{'\n'}Forgot password? Reset it.
                </Text>

                <Formik
                    validationSchema={ValidationSchema}
                    initialValues={{ email: route.params?.email || '', password: '' }}
                    onSubmit={(values, actions) => {
                        signInUsers(values);
                        actions.setSubmitting(false);
                    }}>
                    {({
                        handleChange,
                        handleBlur,
                        handleSubmit,
                        values,
                        isValid,
                        touched,
                        errors,
                        dirty,
                        isSubmitting,
                    }) => (
                        <View style={styles.formContainer}>
                            {/* Email Input */}
                            <Text style={[styles.inputLabel, { color: isDarkMode ? '#ccc' : '#333' }]}>Email</Text>
                            <TextInput
                                placeholderTextColor={'#999'}
                                style={[
                                    styles.input,
                                    {
                                        color: isDarkMode ? '#fff' : '#000',
                                        borderColor: isDarkMode ? '#444' : '#E0E0E0',
                                    },
                                ]}
                                placeholder="Email"
                                onChangeText={handleChange('email')}
                                onBlur={handleBlur('email')}
                                value={values.email}
                            />
                            {touched.email && errors.email && <ErrorMessage message={errors.email} />}

                            {/* Password Input */}
                            <Text style={[styles.inputLabel, { color: isDarkMode ? '#ccc' : '#333', marginTop: 15 }]}>
                                Password
                            </Text>
                            <PasswordInput
                                touched={touched.password}
                                error={Boolean(errors.password)}
                                value={values.password}
                                placeholder="Enter password here"
                                onChangeText={handleChange('password')}
                                onBlur={handleBlur('password')}
                                hideLabel
                                style={[styles.input, { borderColor: isDarkMode ? '#444' : '#E0E0E0' }]}
                            />
                            {touched.password && errors.password && <ErrorMessage message={errors.password} />}

                            {/* Forgot Password */}
                            <View style={styles.rowEnd}>
                                <Pressable onPress={() => navigate('ForgotPasswordScreen' as any)}>
                                    <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                                </Pressable>
                            </View>

                            {/* Login Button */}
                            <TouchableOpacity
                                style={[
                                    styles.loginButton,
                                    { backgroundColor: !isValid || isSubmitting || !dirty ? '#A6CBAF' : '#3A8B50' },
                                ]}
                                onPress={handleSubmit}
                                disabled={!isValid || !dirty || isSubmitting}>
                                {isSubmitting ? (
                                    <ActivityIndicator color={'#fff'} />
                                ) : (
                                    <Text style={styles.loginButtonText}>Login</Text>
                                )}
                            </TouchableOpacity>

                            {/* Sign Up Link */}
                            <View style={styles.footerContainer}>
                                <Text style={styles.footerText}>Don't have an Account? </Text>
                                <Pressable onPress={() => navigate('SignUpInstitutions', { email: values.email })}>
                                    <Text style={styles.signUpText}>Sign up</Text>
                                </Pressable>
                            </View>
                        </View>
                    )}
                </Formik>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 60,
        alignItems: 'center',
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 40,
    },
    logoIcon: {
        marginRight: 8,
    },
    logoText: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    logoSubText: {
        fontSize: 16,
        fontWeight: 'normal',
        color: '#888',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        marginBottom: 30,
        lineHeight: 20,
    },
    formContainer: {
        width: '100%',
    },
    inputLabel: {
        fontSize: 14,
        marginBottom: 8,
        fontWeight: '600',
    },
    input: {
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 14,
        marginBottom: 5,
        backgroundColor: 'transparent',
        width: '100%',
    },
    rowEnd: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        marginTop: 15,
        marginBottom: 30,
    },
    forgotPasswordText: {
        fontSize: 14,
        color: '#3A8B50',
        fontWeight: '600',
    },
    loginButton: {
        width: '100%',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#3A8B50',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
    loginButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    footerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 40,
    },
    footerText: {
        fontSize: 14,
        color: '#666',
    },
    signUpText: {
        fontSize: 14,
        color: '#3A8B50',
        fontWeight: 'bold',
    },
});
