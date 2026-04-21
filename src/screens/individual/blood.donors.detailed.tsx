import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useLayoutEffect } from 'react';
import {
    Image,
    Linking,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    View,
    useColorScheme,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { IndividualHomeStackParamList } from '../../types';
import moment from 'moment';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Fontisto from 'react-native-vector-icons/Fontisto';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type BloodDonorsDetailedScreenProps = NativeStackScreenProps<IndividualHomeStackParamList, 'BloodDonorsDetailed'>;

export const BloodDonorsDetailedScreenScreen: FC<BloodDonorsDetailedScreenProps> = ({
    navigation,
    route: {
        params: {
            uid,
            address,
            bloodGroup,
            displayName,
            district,
            email,
            phone,
            photoURL,
            pinCode,
            lastBloodDonationDate,
        },
    },
}) => {
    const { goBack } = navigation;
    const isDarkMode = useColorScheme() === 'dark';
    const insets = useSafeAreaInsets();

    useLayoutEffect(() => {
        const parent = navigation.getParent();
        if (parent) {
            parent.setOptions({
                tabBarStyle: { display: 'none' },
            });
        }
        return () => {
            if (parent) {
                parent.setOptions({
                    tabBarStyle: {
                        position: 'absolute',
                        bottom: 20,
                        left: 20,
                        right: 20,
                        elevation: 5,
                        backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF',
                        borderRadius: 30,
                        height: 70,
                        paddingBottom: 0,
                        borderTopWidth: 0,
                    },
                });
            }
        };
    }, [navigation, isDarkMode]);

    const handleCall = () => {
        Linking.openURL(`tel:${phone}`);
    };

    const handleMessage = () => {
        // Navigate to the chat screen in the messages tab
        navigation.getParent()?.navigate('IndividualMessagesTab', {
            screen: 'IndividualChat',
            params: {
                _id: uid,
                name: displayName,
                avatar: photoURL || '',
            },
        } as any);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]}>
            <StatusBar
                backgroundColor={isDarkMode ? '#121212' : '#FFFFFF'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />

            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top || 15 }]}>
                <TouchableOpacity onPress={() => goBack()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color={isDarkMode ? '#FFF' : '#333'} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>Donor Profile</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Profile Section */}
                <View style={[styles.profileCard, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
                    <View style={styles.imageContainer}>
                        <Image
                            source={{ uri: photoURL || 'https://via.placeholder.com/150' }}
                            style={styles.profileImage}
                        />
                        <View style={styles.bloodBadge}>
                            <Fontisto name="blood-drop" size={16} color="#FFF" />
                            <Text style={styles.bloodBadgeText}>{bloodGroup}</Text>
                        </View>
                    </View>
                    <Text style={[styles.userName, { color: isDarkMode ? '#FFF' : '#333' }]}>{displayName}</Text>
                    <Text style={styles.userRole}>Verified Blood Donor</Text>
                </View>

                {/* Donation Stats Section */}
                <View style={[styles.infoSection, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
                    <View style={styles.sectionHeader}>
                        <MaterialCommunityIcons name="history" size={20} color="#3A8B50" />
                        <Text style={[styles.sectionTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>
                            Donation Info
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={[styles.infoLabel, { color: isDarkMode ? '#AAA' : '#666' }]}>Last Donation</Text>
                        <Text style={[styles.infoValue, { color: isDarkMode ? '#3A8B50' : '#2E7D32' }]}>
                            {lastBloodDonationDate ? moment(lastBloodDonationDate).fromNow() : 'No record'}
                        </Text>
                    </View>
                </View>

                {/* Contact Section */}
                <View style={[styles.infoSection, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
                    <View style={styles.sectionHeader}>
                        <MaterialIcons name="contacts" size={20} color="#3A8B50" />
                        <Text style={[styles.sectionTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>
                            Contact Details
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.contactRow} onPress={handleCall}>
                        <View style={[styles.iconCircle, { backgroundColor: isDarkMode ? '#2C2C2C' : '#E8F5E9' }]}>
                            <MaterialIcons name="phone" size={18} color="#3A8B50" />
                        </View>
                        <View>
                            <Text style={[styles.contactLabel, { color: isDarkMode ? '#AAA' : '#666' }]}>Phone</Text>
                            <Text style={[styles.contactValue, { color: isDarkMode ? '#FFF' : '#333' }]}>{phone}</Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.contactRow} onPress={handleMessage}>
                        <View style={[styles.iconCircle, { backgroundColor: isDarkMode ? '#2C2C2C' : '#E8F5E9' }]}>
                            <MaterialCommunityIcons name="message-text" size={18} color="#3A8B50" />
                        </View>
                        <View>
                            <Text style={[styles.contactLabel, { color: isDarkMode ? '#AAA' : '#666' }]}>Message</Text>
                            <Text style={[styles.contactValue, { color: isDarkMode ? '#FFF' : '#333' }]}>
                                Chat with donor
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Location Section */}
                <View style={[styles.infoSection, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
                    <View style={styles.sectionHeader}>
                        <MaterialIcons name="location-pin" size={20} color="#3A8B50" />
                        <Text style={[styles.sectionTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>Location</Text>
                    </View>
                    <View style={styles.locationRow}>
                        <Text style={[styles.locationLabel, { color: isDarkMode ? '#AAA' : '#666' }]}>State</Text>
                        <Text style={[styles.locationValue, { color: isDarkMode ? '#FFF' : '#333' }]}>{district}</Text>
                    </View>
                    <View style={styles.locationRow}>
                        <Text style={[styles.locationLabel, { color: isDarkMode ? '#AAA' : '#666' }]}>Address</Text>
                        <Text style={[styles.locationValue, { color: isDarkMode ? '#FFF' : '#333' }]}>
                            {address || 'Not provided'}
                        </Text>
                    </View>
                    <View style={styles.locationRow}>
                        <Text style={[styles.locationLabel, { color: isDarkMode ? '#AAA' : '#666' }]}>Pin Code</Text>
                        <Text style={[styles.locationValue, { color: isDarkMode ? '#FFF' : '#333' }]}>
                            {pinCode || 'Not provided'}
                        </Text>
                    </View>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Fixed Action Buttons */}
            <View
                style={[
                    styles.actionContainer,
                    { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF', paddingBottom: insets.bottom || 20 },
                ]}>
                <TouchableOpacity style={[styles.actionButton, styles.emailButton]} onPress={handleMessage}>
                    <MaterialCommunityIcons name="message-text" size={20} color="#3A8B50" />
                    <Text style={styles.emailButtonText}>Message</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionButton, styles.callButton]} onPress={handleCall}>
                    <MaterialIcons name="phone" size={20} color="#FFF" />
                    <Text style={styles.callButtonText}>Call Now</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 15,
    },
    backButton: {
        padding: 8,
        borderRadius: 12,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 10,
    },
    profileCard: {
        alignItems: 'center',
        padding: 25,
        borderRadius: 24,
        marginBottom: 20,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    imageContainer: {
        position: 'relative',
        marginBottom: 15,
    },
    profileImage: {
        width: 110,
        height: 110,
        borderRadius: 55,
        borderWidth: 3,
        borderColor: '#E8F5E9',
    },
    bloodBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#F44336',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFF',
    },
    bloodBadgeText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
        marginLeft: 4,
    },
    userName: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    userRole: {
        fontSize: 14,
        color: '#3A8B50',
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    infoSection: {
        padding: 20,
        borderRadius: 20,
        marginBottom: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    infoLabel: {
        fontSize: 14,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '600',
    },
    contactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    contactLabel: {
        fontSize: 12,
        marginBottom: 2,
    },
    contactValue: {
        fontSize: 15,
        fontWeight: '500',
    },
    locationRow: {
        marginBottom: 12,
    },
    locationLabel: {
        fontSize: 12,
        marginBottom: 4,
    },
    locationValue: {
        fontSize: 14,
        fontWeight: '500',
        lineHeight: 20,
    },
    actionContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 15,
        borderTopWidth: 0,
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    actionButton: {
        flex: 1,
        height: 54,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    emailButton: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: '#3A8B50',
        marginRight: 12,
    },
    emailButtonText: {
        color: '#3A8B50',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,
    },
    callButton: {
        backgroundColor: '#3A8B50',
    },
    callButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,
    },
});
