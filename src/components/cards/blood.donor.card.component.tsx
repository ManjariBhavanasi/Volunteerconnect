import React, { FC, useState, useEffect } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, Appearance } from 'react-native';
import { IndividualBloodDonorsData, IndividualHomeStackParamList } from '../../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Fontisto from 'react-native-vector-icons/Fontisto';

interface BloodDonorsCardProps extends IndividualBloodDonorsData {
    navigation: NativeStackNavigationProp<IndividualHomeStackParamList, 'BloodDonorsList', undefined>;
}

export const BloodDonorsCard: FC<BloodDonorsCardProps> = ({ navigation: { navigate }, ...data }) => {
    const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');
    const { bloodGroup, displayName, district, phone, photoURL } = data;

    useEffect(() => {
        const appearanceListener = Appearance.addChangeListener(({ colorScheme }) => {
            setIsDarkMode(colorScheme === 'dark');
        });
        return () => appearanceListener.remove();
    }, []);

    return (
        <TouchableOpacity
            onPress={() => navigate('BloodDonorsDetailed', data)}
            style={[styles.card, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}
            activeOpacity={0.8}>
            {/* Donor Image */}
            <View style={styles.imageContainer}>
                <Image source={{ uri: photoURL || 'https://via.placeholder.com/100' }} style={styles.donorImage} />
            </View>

            {/* Donor Details */}
            <View style={styles.detailsContainer}>
                <View style={styles.topRow}>
                    <Text style={[styles.nameText, { color: isDarkMode ? '#FFF' : '#333' }]} numberOfLines={1}>
                        {displayName}
                    </Text>
                    <View style={styles.bloodBadge}>
                        <Fontisto name="blood-drop" size={10} color="#F44336" />
                        <Text style={styles.bloodBadgeText}>{bloodGroup}</Text>
                    </View>
                </View>

                <View style={styles.infoRow}>
                    <MaterialIcons name="location-on" size={14} color="#3A8B50" />
                    <Text style={[styles.infoText, { color: isDarkMode ? '#AAA' : '#666' }]} numberOfLines={1}>
                        {district}
                    </Text>
                </View>

                <View style={styles.infoRow}>
                    <MaterialIcons name="phone" size={14} color="#3A8B50" />
                    <Text style={[styles.infoText, { color: isDarkMode ? '#AAA' : '#666' }]} numberOfLines={1}>
                        {phone}
                    </Text>
                </View>

                <View style={styles.footerRow}>
                    <Text style={styles.moreDetailsText}>View Profile</Text>
                    <MaterialIcons name="chevron-right" size={18} color="#3A8B50" />
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        marginBottom: 16,
        flexDirection: 'row',
        padding: 12,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        alignItems: 'center',
    },
    imageContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: '#E8F5E9',
    },
    donorImage: {
        width: '100%',
        height: '100%',
    },
    detailsContainer: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'center',
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    nameText: {
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
        marginRight: 10,
    },
    bloodBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFEBEE',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FFCDD2',
    },
    bloodBadgeText: {
        color: '#F44336',
        fontSize: 12,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    infoText: {
        fontSize: 13,
        marginLeft: 6,
    },
    footerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: 4,
    },
    moreDetailsText: {
        fontSize: 12,
        color: '#3A8B50',
        fontWeight: '600',
    },
});
