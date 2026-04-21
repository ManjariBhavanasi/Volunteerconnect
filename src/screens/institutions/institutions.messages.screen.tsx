import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useLayoutEffect, useMemo, useState } from 'react';
import { supabase } from '../../services/supabase';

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
} from 'react-native';
import { ChatProps, InstitutionsData, InstitutionsMessagesParamList } from '../../types';
import { UsersContext } from '../../hooks';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type InstitutionsMessagesProps = NativeStackScreenProps<InstitutionsMessagesParamList, 'InstitutionsMessages'>;
export const InstitutionsMessagesScreen: FC<InstitutionsMessagesProps> = ({ navigation: { navigate } }) => {
    const { value: usersData } = useContext(UsersContext) as { value: InstitutionsData };
    const [messages, setMessages] = useState<ChatProps[]>([]);
    const isDarkMode = useColorScheme() === 'dark';
    useLayoutEffect(() => {
        const fetchMessages = async () => {
            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .eq('institution_id', usersData?.uid)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Error fetching chats:', error);
            } else {
                const formattedChats: ChatProps[] = data.map(m => ({
                    _id: m.gc_id,
                    createdAt: new Date(m.created_at) as any,
                    text: m.text,
                    user: m.user_data,
                    image: m.image,
                    institutionId: m.institution_id,
                    individualId: m.individual_id,
                }));
                setMessages(formattedChats);
            }
        };

        fetchMessages();

        const subscription = supabase
            .channel('messages_list_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'messages',
                    filter: `institution_id=eq.${usersData?.uid}`,
                },
                () => {
                    fetchMessages();
                },
            )
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, [usersData?.uid]);

    const users = useMemo(() => {
        if (!usersData?.uid) return [];
        const u = messages.map(d => d.user).filter(d => d && d._id !== usersData.uid);
        return Array.from(new Set(u.map(obj => obj?._id))).map(usersId => {
            return u.find(obj => obj?._id === usersId);
        });
    }, [messages, usersData?.uid]);
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar backgroundColor={'#fff'} barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <ScrollView
                style={{ flex: 1, paddingBottom: 30, width: '100%', backgroundColor: isDarkMode ? '#121212' : '#fff' }}
                contentContainerStyle={users.length === 0 ? { flex: 1 } : { alignItems: 'center' }}>
                {users.length === 0 ? (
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
                            You have no messages yet.
                        </Text>
                    </View>
                ) : (
                    users.map((data, index) => {
                        return (
                            <TouchableOpacity
                                onPress={() =>
                                    navigate('InstitutionsChat', {
                                        _id: data?._id as string,
                                        avatar: data?.avatar as string,
                                        name: data?.name as string,
                                    })
                                }
                                key={index}
                                style={[styles.userCard, styles.cardElevated]}>
                                <Image
                                    source={{
                                        uri: data?.avatar as string,
                                    }}
                                    style={styles.userImage}
                                />
                                <View
                                    style={{
                                        alignContent: 'center',
                                        justifyContent: 'center',
                                    }}>
                                    <Text style={styles.userName}> Name : {data?.name}</Text>
                                </View>
                            </TouchableOpacity>
                        );
                    })
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        color: '#000',
        flex: 1,
    },
    text: {
        color: '#000',
    },
    headingText: {
        fontSize: 24,
        fontWeight: 'bold',
        paddingHorizontal: 8,
    },
    userCard: {
        flexDirection: 'row',
        marginBottom: 3,
        padding: 8,
        borderRadius: 10,
        marginTop: 5,
        width: '85%',
    },
    cardElevated: {
        backgroundColor: '#fff',
        elevation: 3,
        shadowOffset: {
            width: 1,
            height: 1,
        },
        shadowOpacity: 0.5,
        shadowRadius: 2,
        shadowColor: '#000',
        minWidth: 78,
    },
    userImage: {
        width: 60,
        height: 60,
        borderRadius: 60 / 2,
        marginRight: 14,
    },
    userName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },
    userStatus: {
        fontSize: 12,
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
