import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Alert,
    StyleSheet,
    Pressable,
    SafeAreaView,
    StatusBar,
    TouchableOpacity,
    Appearance,
    ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { resetPassword } from '../../services';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const ForgotPasswordScreen = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const navigation = useNavigation();
    const isDarkMode = Appearance.getColorScheme() === 'dark';

    const handleResetPassword = async () => {
        if (!email) {
            Alert.alert('Please enter your email address');
            return;
        }

        setLoading(true);
        try {
            await resetPassword(email);
            Alert.alert('Success', 'Password reset email sent!');
            navigation.goBack();
        } catch (error: any) {
            console.error(error);
            Alert.alert('Error', error.message || 'Something went wrong. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
            <StatusBar
                backgroundColor={isDarkMode ? '#121212' : '#fff'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={isDarkMode ? '#fff' : '#000'} />
                </TouchableOpacity>
            </View>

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
                <Text style={[styles.title, { color: isDarkMode ? '#fff' : '#000' }]}>Forgot Password</Text>
                <Text style={styles.subtitle}>
                    Enter your email address below and we'll send you a link to reset your password.
                </Text>

                <View style={styles.formContainer}>
                    {/* Email Input */}
                    <Text style={[styles.inputLabel, { color: isDarkMode ? '#ccc' : '#333' }]}>Email Address</Text>
                    <TextInput
                        placeholderTextColor={'#999'}
                        style={[
                            styles.input,
                            {
                                color: isDarkMode ? '#fff' : '#000',
                                borderColor: isDarkMode ? '#444' : '#E0E0E0',
                            },
                        ]}
                        placeholder="Enter your email"
                        onChangeText={setEmail}
                        value={email}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    {/* Submit Button */}
                    <TouchableOpacity
                        style={[
                            styles.submitButton,
                            {
                                backgroundColor: loading || !email ? '#A6CBAF' : '#3A8B50',
                                marginTop: 30,
                            },
                        ]}
                        onPress={handleResetPassword}
                        disabled={loading || !email}>
                        {loading ? (
                            <ActivityIndicator color={'#fff'} />
                        ) : (
                            <Text style={styles.submitButtonText}>Send Reset Link</Text>
                        )}
                    </TouchableOpacity>

                    {/* Resend/Help Text */}
                    <TouchableOpacity style={styles.helpTextContainer} onPress={() => navigation.goBack()}>
                        <Text style={styles.helpText}>
                            Remember your password? <Text style={styles.signInText}>Sign in</Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 16,
        paddingTop: 10,
    },
    backButton: {
        padding: 8,
    },
    contentContainer: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 40,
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
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        marginBottom: 40,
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
    submitButton: {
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
    submitButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    helpTextContainer: {
        marginTop: 30,
        alignItems: 'center',
    },
    helpText: {
        fontSize: 14,
        color: '#888',
    },
    signInText: {
        color: '#3A8B50',
        fontWeight: 'bold',
    },
});

export default ForgotPasswordScreen;
