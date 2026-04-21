import {
    View,
    Text,
    StyleSheet,
    Image,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    useColorScheme,
} from 'react-native';
import React, { FC, useEffect, useState } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { IndividualFinancialEventProfile, InstitutionsHomeStackParamList } from '../../types';
import { supabase } from '../../services/supabase';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type InstitutionsUsersListProps = NativeStackScreenProps<InstitutionsHomeStackParamList, 'InstitutionsUsersList'>;

export const InstitutionsUsersListScreens: FC<InstitutionsUsersListProps> = ({
    navigation: { navigate, goBack },
    route: { params },
}) => {
    const [participants, setParticipants] = useState<any[]>([]);
    const isDarkMode = useColorScheme() === 'dark';

    useEffect(() => {
        const fetchParticipants = async () => {
            const { data, error } = await supabase
                .from('event_participants')
                .select('*, users(*)')
                .eq('event_id', params.eventId)
                .eq('event_type', params.eventType);

            if (error) {
                console.error('Error fetching participants:', error);
            } else {
                const formattedData =
                    data?.map(p => ({
                        ...p.users.profile,
                        uid: p.user_id,
                        amountPaid: p.amount_paid,
                    })) || [];
                setParticipants(formattedData);
            }
        };

        fetchParticipants();
    }, [params.eventId, params.eventType]);

    const EmptyState = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
                <MaterialCommunityIcons
                    name="account-group-outline"
                    size={60}
                    color="#3A8B50"
                    style={{ opacity: 0.5 }}
                />
            </View>
            <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>No Volunteers Yet</Text>
            <Text style={[styles.emptySubtitle, { color: isDarkMode ? '#AAA' : '#666' }]}>
                No one has joined this event yet. Check back soon as more volunteers sign up!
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
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#fff' : '#333' }]}>Joined Volunteers</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={[
                    styles.scrollContent,
                    participants.length === 0 && { flex: 1, justifyContent: 'center' },
                ]}
                showsVerticalScrollIndicator={false}>
                {participants.length > 0 ? (
                    participants.map((data, index) => {
                        const { displayName, photoURL, phone } = data;
                        return (
                            <TouchableOpacity
                                onPress={() => navigate('UsersDetailed', data)}
                                key={index}
                                activeOpacity={0.7}
                                style={[styles.userCard, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
                                <Image
                                    source={{
                                        uri: photoURL,
                                    }}
                                    style={styles.userImage}
                                />
                                <View style={styles.userInfo}>
                                    <View style={styles.nameRow}>
                                        <Text style={[styles.userName, { color: isDarkMode ? '#FFF' : '#333' }]}>
                                            {displayName}
                                        </Text>
                                        {(data as IndividualFinancialEventProfile)?.amountPaid ? (
                                            <View style={styles.amountBadge}>
                                                <Text style={styles.amountText}>
                                                    ₹{(data as IndividualFinancialEventProfile).amountPaid}
                                                </Text>
                                            </View>
                                        ) : null}
                                    </View>
                                    <View style={styles.detailRow}>
                                        <MaterialCommunityIcons name="phone-outline" size={14} color="#3A8B50" />
                                        <Text style={[styles.userStatus, { color: isDarkMode ? '#AAA' : '#666' }]}>
                                            {phone}
                                        </Text>
                                    </View>
                                </View>
                                <MaterialCommunityIcons
                                    name="chevron-right"
                                    size={20}
                                    color={isDarkMode ? '#555' : '#CCC'}
                                />
                            </TouchableOpacity>
                        );
                    })
                ) : (
                    <EmptyState />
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
    scrollContent: {
        padding: 16,
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 16,
        marginBottom: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    userImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F0F0F0',
    },
    userInfo: {
        flex: 1,
        marginLeft: 12,
    },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    userName: {
        fontSize: 16,
        fontWeight: '700',
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    userStatus: {
        fontSize: 13,
        marginLeft: 4,
    },
    amountBadge: {
        backgroundColor: '#E8F5E9',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    amountText: {
        color: '#3A8B50',
        fontSize: 12,
        fontWeight: '700',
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
