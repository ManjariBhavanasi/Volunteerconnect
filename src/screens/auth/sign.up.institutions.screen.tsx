import React, { FC } from 'react';
import * as yup from 'yup';
import {
    SafeAreaView,
    StatusBar,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Appearance,
    StyleSheet,
    ScrollView,
    Pressable,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types';
import { Formik } from 'formik';
import { ErrorMessage, PasswordInput } from '../../components';
import { formatUSPhoneNumber, signUpInstitutionUsers, usPhonePlaceholder, usPhoneRegex } from '../../services';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type SignUpInstitutionsScreenProps = NativeStackScreenProps<AuthStackParamList, 'SignUpInstitutions'>;

const ValidationSchema = yup.object().shape({
    displayName: yup.string().required('Please enter the Institution Name').min(3, 'Name must have 3 letters').max(50),
    phone: yup
        .string()
        .trim()
        .required('Please enter the phone number')
        .matches(usPhoneRegex, 'Enter a valid U.S. phone number, e.g. (212) 555-1234'),
    email: yup.string().required('Please enter the email ').email().max(50).lowercase(),
    password: yup.string().required(' Please enter the password ').min(8),
    registrationNumber: yup.string().required(' Please enter the registration number ').min(5).max(15),
    conform: yup
        .string()
        .required(' Please enter the conform password ')
        .min(8)
        .oneOf([yup.ref('password')], 'Passwords must match'),
});

export const SignUpInstitutionsScreen: FC<SignUpInstitutionsScreenProps> = ({ navigation: { navigate }, route }) => {
    const isDarkMode = Appearance.getColorScheme() === 'dark';

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
            <StatusBar
                backgroundColor={isDarkMode ? '#121212' : '#fff'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />
            <ScrollView contentContainerStyle={styles.scrollContent}>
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
                    <Text style={[styles.title, { color: isDarkMode ? '#fff' : '#000' }]}>Institution Sign Up</Text>
                    <Text style={styles.subtitle}>
                        Register your institution to start offering volunteer opportunities.
                    </Text>

                    {/* Tab Switcher */}
                    <View style={styles.tabContainer}>
                        <TouchableOpacity
                            style={styles.tab}
                            onPress={() => navigate('SignUpIndividuals', { email: '' })}>
                            <Text style={styles.tabText}>Individual</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.tab, styles.activeTab]}>
                            <Text style={styles.activeTabText}>Institution</Text>
                        </TouchableOpacity>
                    </View>

                    <Formik
                        validationSchema={ValidationSchema}
                        initialValues={{
                            displayName: '',
                            phone: '',
                            email: route.params?.email || '',
                            password: '',
                            conform: '',
                            registrationNumber: '',
                        }}
                        onSubmit={({ displayName, email, password, phone, registrationNumber }) =>
                            signUpInstitutionUsers({ displayName, email, password, phone, registrationNumber })
                        }>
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
                            setFieldValue,
                        }) => (
                            <View style={styles.formContainer}>
                                {/* Institution Name Input */}
                                <Text style={[styles.inputLabel, { color: isDarkMode ? '#ccc' : '#333' }]}>
                                    Institution Name
                                </Text>
                                <TextInput
                                    placeholderTextColor={'#999'}
                                    style={[
                                        styles.input,
                                        {
                                            color: isDarkMode ? '#fff' : '#000',
                                            borderColor: isDarkMode ? '#444' : '#E0E0E0',
                                        },
                                    ]}
                                    placeholder="Enter Institution Name"
                                    onChangeText={handleChange('displayName')}
                                    onBlur={handleBlur('displayName')}
                                    value={values.displayName}
                                />
                                {touched.displayName && errors.displayName && (
                                    <ErrorMessage message={errors.displayName} />
                                )}

                                {/* Registration Number Input */}
                                <Text
                                    style={[styles.inputLabel, { color: isDarkMode ? '#ccc' : '#333', marginTop: 15 }]}>
                                    Registration Number
                                </Text>
                                <TextInput
                                    placeholderTextColor={'#999'}
                                    style={[
                                        styles.input,
                                        {
                                            color: isDarkMode ? '#fff' : '#000',
                                            borderColor: isDarkMode ? '#444' : '#E0E0E0',
                                        },
                                    ]}
                                    placeholder="Enter Registration Number"
                                    onChangeText={handleChange('registrationNumber')}
                                    onBlur={handleBlur('registrationNumber')}
                                    value={values.registrationNumber}
                                />
                                {touched.registrationNumber && errors.registrationNumber && (
                                    <ErrorMessage message={errors.registrationNumber} />
                                )}

                                {/* Email Input */}
                                <Text
                                    style={[styles.inputLabel, { color: isDarkMode ? '#ccc' : '#333', marginTop: 15 }]}>
                                    Email
                                </Text>
                                <TextInput
                                    placeholderTextColor={'#999'}
                                    keyboardType="email-address"
                                    style={[
                                        styles.input,
                                        {
                                            color: isDarkMode ? '#fff' : '#000',
                                            borderColor: isDarkMode ? '#444' : '#E0E0E0',
                                        },
                                    ]}
                                    placeholder="Email Address"
                                    onChangeText={handleChange('email')}
                                    onBlur={handleBlur('email')}
                                    value={values.email}
                                />
                                {touched.email && errors.email && <ErrorMessage message={errors.email} />}

                                {/* Phone Input */}
                                <Text
                                    style={[styles.inputLabel, { color: isDarkMode ? '#ccc' : '#333', marginTop: 15 }]}>
                                    Phone
                                </Text>
                                <TextInput
                                    placeholderTextColor={'#999'}
                                    keyboardType="phone-pad"
                                    autoComplete="tel"
                                    textContentType="telephoneNumber"
                                    maxLength={17}
                                    style={[
                                        styles.input,
                                        {
                                            color: isDarkMode ? '#fff' : '#000',
                                            borderColor: isDarkMode ? '#444' : '#E0E0E0',
                                        },
                                    ]}
                                    placeholder={usPhonePlaceholder}
                                    onChangeText={text => setFieldValue('phone', formatUSPhoneNumber(text))}
                                    onBlur={handleBlur('phone')}
                                    value={values.phone}
                                />
                                {touched.phone && errors.phone && <ErrorMessage message={errors.phone} />}

                                {/* Password Input */}
                                <Text
                                    style={[styles.inputLabel, { color: isDarkMode ? '#ccc' : '#333', marginTop: 15 }]}>
                                    Password
                                </Text>
                                <PasswordInput
                                    touched={touched.password}
                                    error={Boolean(errors.password)}
                                    value={values.password}
                                    placeholder="Password"
                                    onChangeText={handleChange('password')}
                                    onBlur={handleBlur('password')}
                                    hideLabel
                                    style={[styles.input, { borderColor: isDarkMode ? '#444' : '#E0E0E0' }]}
                                />
                                {touched.password && errors.password && <ErrorMessage message={errors.password} />}

                                {/* Confirm Password Input */}
                                <Text
                                    style={[styles.inputLabel, { color: isDarkMode ? '#ccc' : '#333', marginTop: 15 }]}>
                                    Confirm Password
                                </Text>
                                <PasswordInput
                                    touched={touched.conform}
                                    error={Boolean(errors.conform)}
                                    value={values.conform}
                                    placeholder="Confirm Password"
                                    onChangeText={handleChange('conform')}
                                    onBlur={handleBlur('conform')}
                                    hideLabel
                                    style={[styles.input, { borderColor: isDarkMode ? '#444' : '#E0E0E0' }]}
                                />
                                {touched.conform && errors.conform && <ErrorMessage message={errors.conform} />}

                                {/* Sign Up Button */}
                                <TouchableOpacity
                                    style={[
                                        styles.signUpButton,
                                        {
                                            backgroundColor: !isValid || !dirty || isSubmitting ? '#A6CBAF' : '#3A8B50',
                                            marginTop: 30,
                                        },
                                    ]}
                                    onPress={handleSubmit}
                                    disabled={!isValid || !dirty || isSubmitting}>
                                    <Text style={styles.signUpButtonText}>Sign Up</Text>
                                </TouchableOpacity>

                                {/* Sign In Link */}
                                <View style={styles.footerContainer}>
                                    <Text style={styles.footerText}>Already have an Account? </Text>
                                    <Pressable onPress={() => navigate('SignInIndividuals', { email: values.email })}>
                                        <Text style={styles.signInText}>Sign in</Text>
                                    </Pressable>
                                </View>
                            </View>
                        )}
                    </Formik>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    contentContainer: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 40,
        paddingBottom: 40,
        alignItems: 'center',
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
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
        fontSize: 26,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
    },
    tabContainer: {
        flexDirection: 'row',
        width: '100%',
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        padding: 4,
        marginBottom: 24,
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 6,
    },
    activeTab: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    tabText: {
        fontSize: 14,
        color: '#888',
        fontWeight: '600',
    },
    activeTabText: {
        fontSize: 14,
        color: '#3A8B50',
        fontWeight: 'bold',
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
    signUpButton: {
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
    signUpButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    footerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 30,
    },
    footerText: {
        fontSize: 14,
        color: '#666',
    },
    signInText: {
        fontSize: 14,
        color: '#3A8B50',
        fontWeight: 'bold',
    },
});
