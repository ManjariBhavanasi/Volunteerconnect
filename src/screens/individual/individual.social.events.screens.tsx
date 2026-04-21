import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useEffect, useState } from 'react';
import { SocialEventsData, IndividualHomeStackParamList } from '../../types';
import {
    StatusBar,
    Appearance,
    SafeAreaView,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Text,
    View,
    Image,
    Switch,
} from 'react-native';
import { supabase } from '../../services/supabase';
import moment from 'moment';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type IndividualSocialEventsProps = NativeStackScreenProps<IndividualHomeStackParamList, 'IndividualSocialEvents'>;

export const IndividualSocialEventsScreen: FC<IndividualSocialEventsProps> = ({ navigation: { navigate, goBack } }) => {
    const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');
    const [socialEventsData, setSocialEventsData] = useState<SocialEventsData[]>([]);

    useEffect(() => {
        const fetchEvents = async () => {
            const { data, error } = await supabase
                .from('social_events')
                .select('*')
                .order('created_at', { ascending: false });

            if (!error && data) {
                setSocialEventsData(data as any);
            }
        };

        fetchEvents();

        const subscription = supabase
            .channel('public:social_events')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'social_events' }, () => {
                fetchEvents();
            })
            .subscribe();

        const appearanceListener = Appearance.addChangeListener(({ colorScheme }) => {
            setIsDarkMode(colorScheme === 'dark');
        });

        return () => {
            supabase.removeChannel(subscription);
            appearanceListener.remove();
        };
    }, []);

    const formatDate = (time: any) => {
        if (!time) return moment();
        if (time.seconds) return moment(time.seconds * 1000);
        return moment(time);
    };

    const filteredEvents = socialEventsData; // No filtering needed for simplified view

    const EmptyState = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
                <MaterialCommunityIcons name="calendar-blank" size={60} color="#3A8B50" style={{ opacity: 0.5 }} />
            </View>
            <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>No Social Events</Text>
            <Text style={[styles.emptySubtitle, { color: isDarkMode ? '#AAA' : '#666' }]}>
                You haven't joined any social events yet. Explore new opportunities to connect!
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]}>
            <StatusBar
                backgroundColor={isDarkMode ? '#121212' : '#F8F9FA'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={isDarkMode ? '#fff' : '#333'} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#fff' : '#333' }]}>Social Events</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={[
                    styles.scrollContent,
                    filteredEvents.length === 0 && { flex: 1, justifyContent: 'center' },
                ]}
                showsVerticalScrollIndicator={false}>
                {filteredEvents.length === 0 ? (
                    <EmptyState />
                ) : (
                    filteredEvents.map(data => (
                        <View
                            key={data.eventsId}
                            style={[styles.card, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
                            {/* Card Header */}
                            <View style={styles.cardHeader}>
                                <Text style={[styles.dateText, { color: isDarkMode ? '#888' : '#666' }]}>
                                    {formatDate(data.timeOfEvent).format('MMM DD, YYYY - HH:mm_A')}
                                </Text>
                            </View>

                            <View style={styles.divider} />

                            {/* Card Body */}
                            <View style={styles.cardBody}>
                                <Image source={{ uri: data.photoURL }} style={styles.eventImage} />
                                <View style={styles.eventDetails}>
                                    <View style={styles.titleRow}>
                                        <Text
                                            style={[styles.eventTitle, { color: isDarkMode ? '#FFF' : '#333' }]}
                                            numberOfLines={1}>
                                            {data.eventTitle}
                                        </Text>
                                    </View>

                                    <View style={styles.infoRow}>
                                        <MaterialCommunityIcons name="clock-outline" size={14} color="#3A8B50" />
                                        <Text style={[styles.infoText, { color: isDarkMode ? '#AAA' : '#777' }]}>
                                            {formatDate(data.timeOfEvent).fromNow(true)}
                                        </Text>
                                        <View style={styles.dot} />
                                        <MaterialCommunityIcons name="tag-outline" size={14} color="#3A8B50" />
                                        <Text style={[styles.infoText, { color: isDarkMode ? '#AAA' : '#777' }]}>
                                            Social
                                        </Text>
                                    </View>

                                    <View style={styles.infoRow}>
                                        <MaterialCommunityIcons name="map-marker-outline" size={14} color="#3A8B50" />
                                        <Text
                                            style={[styles.infoText, { color: isDarkMode ? '#AAA' : '#777' }]}
                                            numberOfLines={1}>
                                            {data.district}, USA
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            {/* Card Footer */}
                            <View style={styles.cardFooter}>
                                <TouchableOpacity
                                    style={styles.detailsButton}
                                    onPress={() => navigate('IndividualSocialEventsDetailed', data)}>
                                    <Text style={styles.detailsButtonText}>View Details</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
                <View style={{ height: 40 }} />
            </ScrollView>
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
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
        marginBottom: 8,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomWidth: 2,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
    },
    activeTabText: {
        fontWeight: 'bold',
    },
    scrollContent: {
        padding: 16,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyIconCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#E8F5E9',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    card: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    dateText: {
        fontSize: 13,
        fontWeight: '600',
    },
    reminderContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    reminderText: {
        fontSize: 12,
        marginRight: 8,
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(0,0,0,0.05)',
        marginBottom: 16,
    },
    cardBody: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    eventImage: {
        width: 80,
        height: 80,
        borderRadius: 12,
    },
    eventDetails: {
        flex: 1,
        marginLeft: 16,
        justifyContent: 'center',
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    eventTitle: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    infoText: {
        fontSize: 12,
        marginLeft: 6,
    },
    dot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: '#CCC',
        marginHorizontal: 8,
    },
    cardFooter: {
        flexDirection: 'row',
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    cancelButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    detailsButton: {
        flex: 1,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#3A8B50',
    },
    detailsButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});
