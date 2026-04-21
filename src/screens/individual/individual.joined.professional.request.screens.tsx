import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useState, useEffect } from 'react';
import { IndividualHomeStackParamList, IndividualsData } from '../../types';
import {
    StatusBar,
    Appearance,
    SafeAreaView,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    View,
    Text,
} from 'react-native';
import { UsersContext } from '../../hooks';
import moment from 'moment';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { supabase } from '../../services/supabase';

type IndividualJoinedProfessionalRequestProps = NativeStackScreenProps<
    IndividualHomeStackParamList,
    'IndividualJoinedProfessionalRequest'
>;

export const IndividualJoinedProfessionalRequestScreen: FC<IndividualJoinedProfessionalRequestProps> = ({
    navigation: { navigate, goBack },
}) => {
    const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');
    const { value: usersData } = useContext(UsersContext) as { value: IndividualsData };
    const [professionalRequestData, setProfessionalRequestData] = useState<any[]>([]);

    useEffect(() => {
        const fetchJoinedEvents = async () => {
            if (!usersData?.uid) return;

            // 1. Get joined event IDs
            const { data: participants } = await supabase
                .from('event_participants')
                .select('event_id')
                .eq('user_id', usersData.uid)
                .eq('event_type', 'professional');

            if (!participants || participants.length === 0) {
                setProfessionalRequestData([]);
                return;
            }

            const eventIds = participants.map(p => p.event_id);

            // 2. Fetch full event details
            const { data: events } = await supabase.from('professional_requests').select('*').in('id', eventIds);

            if (events) {
                setProfessionalRequestData(events);
            }
        };

        fetchJoinedEvents();

        const subscription = supabase
            .channel('joined_professional_events_changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'event_participants', filter: `user_id=eq.${usersData?.uid}` },
                () => {
                    fetchJoinedEvents();
                },
            )
            .subscribe();

        const appearanceListener = Appearance.addChangeListener(({ colorScheme }) => {
            setIsDarkMode(colorScheme === 'dark');
        });

        return () => {
            supabase.removeChannel(subscription);
            appearanceListener.remove();
        };
    }, [usersData?.uid]);

    const EmptyState = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
                <MaterialCommunityIcons name="briefcase-check" size={60} color="#3A8B50" style={{ opacity: 0.5 }} />
            </View>
            <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>No Joined Requests</Text>
            <Text style={[styles.emptySubtitle, { color: isDarkMode ? '#AAA' : '#666' }]}>
                You haven't joined any professional tasks yet. Apply your skills to help others!
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]}>
            <StatusBar
                backgroundColor={isDarkMode ? '#121212' : '#FFFFFF'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />

            {/* Custom Header */}
            <View style={[styles.header, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
                <TouchableOpacity onPress={() => goBack()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color={isDarkMode ? '#FFF' : '#333'} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>Joined Prof. Requests</Text>
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={[
                    styles.scrollContent,
                    professionalRequestData.length === 0 && { flex: 1, justifyContent: 'center' },
                ]}
                showsVerticalScrollIndicator={false}>
                {professionalRequestData.length === 0 ? (
                    <EmptyState />
                ) : (
                    professionalRequestData.map(data => (
                        <TouchableOpacity
                            key={data.eventsId}
                            style={[styles.card, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}
                            onPress={() => navigate('IndividualProfessionalRequestDetailed', data)}
                            activeOpacity={0.8}>
                            <Image source={{ uri: data.photoURL }} style={styles.cardImage} />
                            <View style={styles.cardInfo}>
                                <Text
                                    style={[styles.cardTitle, { color: isDarkMode ? '#FFF' : '#333' }]}
                                    numberOfLines={1}>
                                    {data.jobTitle}
                                </Text>

                                <View style={styles.cardDetailRow}>
                                    <MaterialCommunityIcons name="office-building" size={14} color="#3A8B50" />
                                    <Text
                                        style={[styles.cardDetailText, { color: isDarkMode ? '#AAA' : '#666' }]}
                                        numberOfLines={1}>
                                        {data.displayName}
                                    </Text>
                                </View>

                                <View style={styles.cardDetailRow}>
                                    <MaterialIcons name="location-on" size={14} color="#3A8B50" />
                                    <Text
                                        style={[styles.cardDetailText, { color: isDarkMode ? '#AAA' : '#666' }]}
                                        numberOfLines={1}>
                                        {data.district}
                                    </Text>
                                </View>

                                <View style={styles.cardFooter}>
                                    <Text style={[styles.timeText, { color: isDarkMode ? '#888' : '#999' }]}>
                                        Ends{' '}
                                        {data.lastDataForApply
                                            ? typeof data.lastDataForApply === 'object' &&
                                              'seconds' in data.lastDataForApply
                                                ? moment(data.lastDataForApply.seconds * 1000).fromNow()
                                                : moment(data.lastDataForApply).fromNow()
                                            : 'Soon'}
                                    </Text>
                                    <View style={styles.joinedBadge}>
                                        <Text style={styles.joinedBadgeText}>Joined</Text>
                                    </View>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))
                )}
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
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    backButton: {
        padding: 5,
        marginRight: 15,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    scrollContent: {
        padding: 20,
    },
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
        marginBottom: 2,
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
    joinedBadge: {
        backgroundColor: 'rgba(58, 139, 80, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: '#3A8B50',
    },
    joinedBadgeText: {
        color: '#3A8B50',
        fontSize: 10,
        fontWeight: 'bold',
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
});
