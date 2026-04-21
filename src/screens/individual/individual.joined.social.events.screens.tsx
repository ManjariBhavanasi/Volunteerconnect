import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useState, useEffect } from 'react';
import { IndividualHomeStackParamList, IndividualsData } from '../../types';
import {
    StatusBar,
    Appearance,
    SafeAreaView,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    View,
    Text,
} from 'react-native';
import { SocialCardComponent } from '../../components';
import { UsersContext } from '../../hooks';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { supabase } from '../../services/supabase';

type IndividualJoinedSocialEventsProps = NativeStackScreenProps<
    IndividualHomeStackParamList,
    'IndividualJoinedSocialEvents'
>;

export const IndividualJoinedSocialEventsScreen: FC<IndividualJoinedSocialEventsProps> = ({
    navigation,
    navigation: { goBack },
}) => {
    const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');
    const { value: usersData } = useContext(UsersContext) as { value: IndividualsData };

    const [socialEventsData, setSocialEventsData] = useState<any[]>([]);

    useEffect(() => {
        const fetchJoinedEvents = async () => {
            if (!usersData?.uid) return;

            // 1. Get joined event IDs
            const { data: participants } = await supabase
                .from('event_participants')
                .select('event_id')
                .eq('user_id', usersData.uid)
                .eq('event_type', 'social');

            if (!participants || participants.length === 0) {
                setSocialEventsData([]);
                return;
            }

            const eventIds = participants.map(p => p.event_id);

            // 2. Fetch full event details
            const { data: events } = await supabase.from('social_events').select('*').in('id', eventIds);

            if (events) {
                setSocialEventsData(events);
            }
        };

        fetchJoinedEvents();

        const subscription = supabase
            .channel('joined_social_events_changes')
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
                <MaterialCommunityIcons name="calendar-check" size={60} color="#3A8B50" style={{ opacity: 0.5 }} />
            </View>
            <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>No Joined Events</Text>
            <Text style={[styles.emptySubtitle, { color: isDarkMode ? '#AAA' : '#666' }]}>
                You haven't joined any social events yet. Start exploring and make an impact!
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
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>Joined Social Events</Text>
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={[
                    styles.scrollContent,
                    socialEventsData.length === 0 && { flex: 1, justifyContent: 'center' },
                ]}
                showsVerticalScrollIndicator={false}>
                {socialEventsData.length === 0 ? (
                    <EmptyState />
                ) : (
                    socialEventsData.map(data => (
                        <SocialCardComponent key={data.eventsId} {...data} navigation={navigation} />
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
