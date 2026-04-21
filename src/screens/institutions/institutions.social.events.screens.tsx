import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useEffect, useLayoutEffect, useState } from 'react';
import { InstitutionsData, InstitutionsHomeStackParamList } from '../../types';
import {
    View,
    StatusBar,
    useColorScheme,
    SafeAreaView,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    Text,
} from 'react-native';
import { UsersContext } from '../../hooks';
import moment from 'moment';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import cuid from 'cuid';
import { ui } from '../../styles';
import { event_ui } from '../../styles/general/EventStyle';
import { supabase } from '../../services/supabase';

type InstitutionsSocialEventsProps = NativeStackScreenProps<InstitutionsHomeStackParamList, 'SocialEvents'>;

export const InstitutionsSocialEventsScreen: FC<InstitutionsSocialEventsProps> = ({ navigation }) => {
    const { navigate, goBack } = navigation;
    const { value: usersData } = useContext(UsersContext) as { value: InstitutionsData };
    const isDarkMode = useColorScheme() === 'dark';
    const [socialEvents, setSocialEvents] = useState<any[]>([]);

    useEffect(() => {
        const fetchEvents = async () => {
            if (usersData?.uid) {
                const { data, error } = await supabase
                    .from('social_events')
                    .select('*')
                    .eq('uid', usersData.uid)
                    .order('created_at', { ascending: false });

                if (error) {
                    console.error('Error fetching social events:', error);
                } else {
                    setSocialEvents(data || []);
                }
            }
        };

        fetchEvents();

        const subscription = supabase
            .channel('social_events_changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'social_events', filter: `uid=eq.${usersData?.uid}` },
                () => {
                    fetchEvents();
                },
            )
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, [usersData?.uid]);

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
                        borderTopWidth: 0,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.1,
                        shadowRadius: 10,
                    },
                });
            }
        };
    }, [navigation, isDarkMode]);

    const formatDate = (time: any) => {
        if (!time) return moment();
        if (time.seconds) return moment(time.seconds * 1000);
        return moment(time);
    };

    const EmptyState = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
                <MaterialCommunityIcons name="calendar-blank" size={60} color="#3A8B50" style={{ opacity: 0.5 }} />
            </View>
            <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>No Social Events</Text>
            <Text style={[styles.emptySubtitle, { color: isDarkMode ? '#AAA' : '#666' }]}>
                You haven't created any social events yet. Tap the '+' button below to get started!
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
                    socialEvents.length === 0 && { flex: 1, justifyContent: 'center' },
                ]}
                showsVerticalScrollIndicator={false}>
                {socialEvents.length === 0 ? (
                    <EmptyState />
                ) : (
                    socialEvents.map(data => (
                        <View
                            key={data.id || data.eventsId}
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
                                            {formatDate(data.timeOfEvent).fromNow()}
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
                                            {data.district}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            {/* Card Footer */}
                            <View style={styles.cardFooter}>
                                <TouchableOpacity
                                    style={[styles.outlineButton, { borderColor: isDarkMode ? '#555' : '#E0E0E0' }]}
                                    onPress={() => navigate('EditSocialEvents', data)}>
                                    <MaterialCommunityIcons
                                        name="pencil-outline"
                                        size={20}
                                        color={isDarkMode ? '#FFF' : '#333'}
                                    />
                                    <Text style={[styles.outlineButtonText, { color: isDarkMode ? '#FFF' : '#333' }]}>
                                        Edit
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.filledButton}
                                    onPress={() =>
                                        navigate('InstitutionsUsersList', {
                                            eventId: data.id || data.eventsId,
                                            eventType: 'social',
                                        })
                                    }>
                                    <MaterialCommunityIcons name="account-group" size={20} color="#FFF" />
                                    <Text style={styles.filledButtonText}>Joined List</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
                <View style={{ height: 80 }} />
            </ScrollView>

            <TouchableOpacity onPress={() => navigate('CreateSocialEvents')} style={styles.fab}>
                <MaterialCommunityIcons name="plus" size={28} color="#FFF" />
            </TouchableOpacity>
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
        flex: 1,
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
    outlineButton: {
        flex: 1,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        gap: 6,
    },
    outlineButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    filledButton: {
        flex: 1,
        height: 44,
        borderRadius: 22,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#3A8B50',
        gap: 6,
    },
    filledButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#3A8B50',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
    },
});
