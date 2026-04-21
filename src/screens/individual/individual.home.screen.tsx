/* eslint-disable react/no-unstable-nested-components */
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext } from 'react';
import {
    SafeAreaView,
    StatusBar,
    StyleSheet,
    View,
    Text,
    Image,
    TouchableOpacity,
    ScrollView,
    Appearance,
    TextInput,
} from 'react-native';
import { IndividualHomeStackParamList, IndividualsData } from '../../types';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { UsersContext } from '../../hooks';

type IndividualHomeProps = NativeStackScreenProps<IndividualHomeStackParamList, 'IndividualHome'>;

export const IndividualHomeScreen: FC<IndividualHomeProps> = ({ navigation: { navigate } }) => {
    const isDarkMode = Appearance.getColorScheme() === 'dark';
    const { value: usersData } = useContext(UsersContext) as { value: IndividualsData };

    const services = [
        { id: '1', title: 'Social Events', icon: 'account-group', color: '#4CAF50', route: 'IndividualSocialEvents' },
        { id: '2', title: 'Joined Events', icon: 'calendar-check', color: '#2196F3', route: 'IndividualEvents' },
        { id: '3', title: 'Financial', icon: 'bank', color: '#FF9800', route: 'IndividualFinancialRequest' },
        { id: '4', title: 'Professional', icon: 'briefcase', color: '#9C27B0', route: 'IndividualProfessionalRequest' },
        { id: '5', title: 'Blood Donation', icon: 'water', color: '#F44336', route: 'BloodDonorsList' },
        { id: '6', title: 'Messages', icon: 'chat', color: '#00BCD4', route: 'IndividualMessagesTab' as any },
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]}>
            <StatusBar
                backgroundColor={isDarkMode ? '#121212' : '#F8F9FA'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.userInfo}>
                        <Image
                            source={{ uri: usersData?.profile?.photoURL || 'https://via.placeholder.com/150' }}
                            style={styles.profilePic}
                        />
                        <View style={styles.userText}>
                            <Text style={[styles.greeting, { color: isDarkMode ? '#888' : '#666' }]}>
                                Hi {usersData?.profile?.displayName},
                            </Text>
                            <Text style={[styles.subGreeting, { color: isDarkMode ? '#fff' : '#333' }]}>
                                Welcome back
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.servicesGrid}>
                    {services.map(service => (
                        <TouchableOpacity
                            key={service.id}
                            style={[styles.serviceItem, { backgroundColor: isDarkMode ? '#1E1E1E' : '#fff' }]}
                            onPress={() => navigate(service.route as any)}>
                            <View style={[styles.iconContainer, { backgroundColor: service.color + '15' }]}>
                                <MaterialCommunityIcons name={service.icon} size={28} color={service.color} />
                            </View>
                            <Text style={[styles.serviceTitle, { color: isDarkMode ? '#ddd' : '#444' }]}>
                                {service.title}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Space for bottom tab bar */}
                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    profilePic: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    userText: {
        marginLeft: 12,
    },
    greeting: {
        fontSize: 14,
    },
    subGreeting: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    headerIcons: {
        flexDirection: 'row',
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    pointsCard: {
        backgroundColor: '#3A8B50',
        borderRadius: 16,
        padding: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
        elevation: 4,
        shadowColor: '#3A8B50',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    pointsInfo: {
        flex: 1,
    },
    pointsLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        marginBottom: 4,
    },
    pointsValue: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
    },
    viewDetailsButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    seeAllText: {
        color: '#3A8B50',
        fontSize: 14,
        fontWeight: '600',
    },
    servicesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    serviceItem: {
        width: '48%',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    serviceTitle: {
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    promoCard: {
        flexDirection: 'row',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    promoTextContainer: {
        flex: 1,
        marginRight: 12,
    },
    promoTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    promoSubtitle: {
        fontSize: 12,
        lineHeight: 18,
    },
});
