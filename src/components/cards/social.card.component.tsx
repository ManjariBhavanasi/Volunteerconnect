import { Image, StyleSheet, Text, TouchableOpacity, View, Appearance } from 'react-native';
import React, { FC, useState, useEffect } from 'react';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { IndividualHomeStackParamList, SocialEventsData } from '../../types';
import moment from 'moment';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface SocialEventsDataProps extends SocialEventsData {
    navigation:
        | NativeStackNavigationProp<IndividualHomeStackParamList, 'IndividualSocialEvents', undefined>
        | NativeStackNavigationProp<IndividualHomeStackParamList, 'IndividualJoinedSocialEvents', undefined>;
}

export const SocialCardComponent: FC<SocialEventsDataProps> = ({ navigation: { navigate }, ...data }) => {
    const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');
    const { photoURL, eventTitle, displayName, timeOfEvent, district } = data;

    useEffect(() => {
        const appearanceListener = Appearance.addChangeListener(({ colorScheme }) => {
            setIsDarkMode(colorScheme === 'dark');
        });
        return () => appearanceListener.remove();
    }, []);

    const formatDate = (time: any) => {
        if (!time) return moment();
        if (time.seconds) return moment(time.seconds * 1000);
        return moment(time);
    };

    return (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}
            onPress={() => navigate('IndividualSocialEventsDetailed', data)}
            activeOpacity={0.8}>
            <Image source={{ uri: photoURL }} style={styles.cardImage} />
            <View style={styles.cardInfo}>
                <Text style={[styles.cardTitle, { color: isDarkMode ? '#FFF' : '#333' }]} numberOfLines={1}>
                    {eventTitle}
                </Text>

                <View style={styles.cardDetailRow}>
                    <MaterialCommunityIcons name="office-building" size={14} color="#3A8B50" />
                    <Text style={[styles.cardDetailText, { color: isDarkMode ? '#AAA' : '#666' }]} numberOfLines={1}>
                        {displayName}
                    </Text>
                </View>

                <View style={styles.cardDetailRow}>
                    <MaterialCommunityIcons name="map-marker" size={14} color="#3A8B50" />
                    <Text style={[styles.cardDetailText, { color: isDarkMode ? '#AAA' : '#666' }]} numberOfLines={1}>
                        {district}
                    </Text>
                </View>

                <View style={styles.cardFooter}>
                    <Text style={[styles.timeText, { color: isDarkMode ? '#888' : '#999' }]}>
                        Starts {formatDate(timeOfEvent).fromNow()}
                    </Text>
                    <View style={styles.viewBadge}>
                        <Text style={styles.viewBadgeText}>Joined</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        marginBottom: 16,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        flexDirection: 'row',
        height: 130,
        width: '100%',
    },
    cardImage: {
        width: 110,
        height: '100%',
    },
    cardInfo: {
        flex: 1,
        padding: 12,
        justifyContent: 'space-between',
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    cardDetailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    cardDetailText: {
        fontSize: 13,
        marginLeft: 6,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    timeText: {
        fontSize: 11,
        fontStyle: 'italic',
    },
    viewBadge: {
        backgroundColor: 'rgba(58, 139, 80, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: '#3A8B50',
    },
    viewBadgeText: {
        color: '#3A8B50',
        fontSize: 10,
        fontWeight: 'bold',
    },
});
