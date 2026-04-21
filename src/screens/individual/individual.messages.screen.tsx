import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useEffect, useState } from 'react';
import {
    Image,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useColorScheme,
    Appearance,
} from 'react-native';
import { IndividualMessagesParamList, IndividualsData } from '../../types';
import { UsersContext } from '../../hooks';
import { supabase } from '../../services/supabase';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import moment from 'moment';

type IndividualMessagesProps = NativeStackScreenProps<IndividualMessagesParamList, 'IndividualMessages'>;

export const IndividualMessagesScreen: FC<IndividualMessagesProps> = ({ navigation: { navigate } }) => {
    const isDarkMode = useColorScheme() === 'dark';
    const { value: usersData } = useContext(UsersContext) as { value: IndividualsData };
    const [contacts, setContacts] = useState<
        { usersId: string; displayName: string; photoURL: string; lastMessage: string; lastMessageTime: string }[]
    >([]);

    useEffect(() => {
        const fetchContacts = async () => {
            if (!usersData?.uid) return;

            const contactMap: Record<string, { displayName: string; photoURL: string; uid: string }> = {};

            // --- Part 1: Event-based contacts (institutions) ---
            const { data: participants } = await supabase
                .from('event_participants')
                .select('event_id, event_type')
                .eq('user_id', usersData.uid);

            if (participants && participants.length > 0) {
                const socialIds = participants.filter(p => p.event_type === 'social').map(p => p.event_id);
                const financialIds = participants.filter(p => p.event_type === 'financial').map(p => p.event_id);
                const professionalIds = participants.filter(p => p.event_type === 'professional').map(p => p.event_id);

                const mergeResults = (rows: any[]) => {
                    rows?.forEach(row => {
                        if (row.uid && !contactMap[row.uid]) {
                            contactMap[row.uid] = {
                                uid: row.uid,
                                displayName: row.meta?.displayName || row.displayName || '',
                                photoURL: row.meta?.photoURL || row.photoURL || '',
                            };
                        }
                    });
                };

                if (socialIds.length > 0) {
                    const { data } = await supabase
                        .from('social_events')
                        .select('uid, meta, displayName')
                        .in('id', socialIds);
                    mergeResults(data || []);
                }
                if (financialIds.length > 0) {
                    const { data } = await supabase
                        .from('financial_requests')
                        .select('uid, meta, displayName')
                        .in('id', financialIds);
                    mergeResults(data || []);
                }
                if (professionalIds.length > 0) {
                    const { data } = await supabase
                        .from('professional_requests')
                        .select('uid, meta, displayName')
                        .in('id', professionalIds);
                    mergeResults(data || []);
                }
            }

            // --- Part 2: Direct message contacts (blood donors and others) ---
            const { data: directMessages } = await supabase
                .from('messages')
                .select('institution_id, individual_id')
                .or(`individual_id.eq.${usersData.uid},institution_id.eq.${usersData.uid}`);

            if (directMessages && directMessages.length > 0) {
                // Collect unique UIDs that aren't the current user
                const directUids = [
                    ...new Set(
                        directMessages.map(m =>
                            m.individual_id === usersData.uid ? m.institution_id : m.individual_id,
                        ),
                    ),
                ].filter(uid => uid && !contactMap[uid]);

                if (directUids.length > 0) {
                    const { data: usersRows } = await supabase
                        .from('users')
                        .select('uid, profile')
                        .in('uid', directUids);

                    usersRows?.forEach(u => {
                        if (!contactMap[u.uid]) {
                            contactMap[u.uid] = {
                                uid: u.uid,
                                displayName: u.profile?.displayName || '',
                                photoURL: u.profile?.photoURL || '',
                            };
                        }
                    });
                }
            }

            const contactList = Object.values(contactMap);

            // --- Part 3: Fetch last message for each contact ---
            const contactsWithMessages = await Promise.all(
                contactList.map(async c => {
                    const { data: lastMsgData } = await supabase
                        .from('messages')
                        .select('text, created_at, image')
                        .or(
                            `and(institution_id.eq.${c.uid},individual_id.eq.${usersData.uid}),and(individual_id.eq.${c.uid},institution_id.eq.${usersData.uid})`,
                        )
                        .order('created_at', { ascending: false })
                        .limit(1);

                    const last = lastMsgData?.[0];
                    return {
                        usersId: c.uid,
                        displayName: c.displayName,
                        photoURL: c.photoURL,
                        lastMessage: last?.image ? '📷 Photo' : last?.text || '',
                        lastMessageTime: last?.created_at || '',
                    };
                }),
            );

            setContacts(contactsWithMessages);
        };

        fetchContacts();
    }, [usersData?.uid]);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]}>
            <StatusBar
                backgroundColor={isDarkMode ? '#121212' : '#FFFFFF'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />

            {/* Header */}
            <View style={[styles.header, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF' }]}>
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#222' }]}>Messages</Text>
            </View>

            <ScrollView style={{ flex: 1 }} contentContainerStyle={contacts.length === 0 && { flex: 1 }}>
                {contacts.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons
                            name="chat-sleep-outline"
                            size={60}
                            color="#3A8B50"
                            style={{ opacity: 0.5 }}
                        />
                        <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>
                            No Conversations Yet
                        </Text>
                        <Text style={[styles.emptySubtitle, { color: isDarkMode ? '#AAA' : '#666' }]}>
                            Start a conversation by joining an event or messaging a blood donor.
                        </Text>
                    </View>
                ) : (
                    contacts.map((data, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() =>
                                navigate('IndividualChat', {
                                    _id: data.usersId,
                                    avatar: data.photoURL,
                                    name: data.displayName,
                                })
                            }
                            style={[styles.contactRow, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF' }]}>
                            {data.photoURL ? (
                                <Image source={{ uri: data.photoURL }} style={styles.avatar} />
                            ) : (
                                <View style={[styles.avatarFallback, { backgroundColor: '#3A8B50' }]}>
                                    <Text style={styles.avatarInitial}>{data.displayName?.charAt(0) || '?'}</Text>
                                </View>
                            )}
                            <View style={styles.contactInfo}>
                                <Text
                                    style={[styles.contactName, { color: isDarkMode ? '#FFF' : '#222' }]}
                                    numberOfLines={1}>
                                    {data.displayName}
                                </Text>
                                <Text
                                    style={[styles.contactSub, { color: isDarkMode ? '#AAA' : '#888' }]}
                                    numberOfLines={1}>
                                    {data.lastMessage || 'Tap to open chat'}
                                </Text>
                            </View>
                            <View style={styles.rightSection}>
                                {data.lastMessageTime ? (
                                    <Text style={[styles.timeText, { color: isDarkMode ? '#666' : '#AAA' }]}>
                                        {moment(data.lastMessageTime).format('h:mm A')}
                                    </Text>
                                ) : null}
                                <MaterialCommunityIcons
                                    name="chevron-right"
                                    size={20}
                                    color={isDarkMode ? '#555' : '#CCC'}
                                />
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
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.06)',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    contactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.04)',
    },
    avatar: {
        width: 52,
        height: 52,
        borderRadius: 26,
        marginRight: 14,
    },
    avatarFallback: {
        width: 52,
        height: 52,
        borderRadius: 26,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    avatarInitial: {
        color: '#FFF',
        fontSize: 20,
        fontWeight: 'bold',
    },
    contactInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    contactName: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 2,
    },
    contactSub: {
        fontSize: 13,
    },
    rightSection: {
        alignItems: 'flex-end',
        justifyContent: 'center',
        marginLeft: 10,
    },
    timeText: {
        fontSize: 11,
        marginBottom: 2,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 16,
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
});
