import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useCallback, useContext, useLayoutEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    StyleSheet,
    TouchableOpacity,
    View,
    useWindowDimensions,
    useColorScheme,
    Text,
    StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { InstitutionsMessagesParamList, InstitutionsData } from '../../types';
import { GiftedChat, IMessage } from 'react-native-gifted-chat';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { supabase } from '../../services/supabase';
import { decode } from 'base64-arraybuffer';
import { UsersContext } from '../../hooks';
import { RenderSend } from '../../components/chat';
type InstitutionsChatScreen = NativeStackScreenProps<InstitutionsMessagesParamList, 'InstitutionsChat'>;
export const InstitutionsChatScreen: FC<InstitutionsChatScreen> = ({ navigation, route: { params } }) => {
    const isDarkMode = useColorScheme() === 'dark';
    const insets = useSafeAreaInsets();
    const [chatImageUrl, setChatImageUrl] = useState('');
    const [isImageUploading, setIsImageUploading] = useState(false);
    const { value: usersData } = useContext(UsersContext) as { value: InstitutionsData };
    const { height, width } = useWindowDimensions();
    const [messages, setMessages] = useState<IMessage[]>([]);
    const [messageId, setMessageId] = useState('');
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

    useLayoutEffect(() => {
        const fetchMessages = async () => {
            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .eq('institution_id', usersData?.uid)
                .eq('individual_id', params._id)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Error fetching messages:', error);
            } else {
                const formattedMessages: IMessage[] = data.map(m => ({
                    _id: m.gc_id,
                    createdAt: new Date(m.created_at),
                    text: m.text,
                    image: m.image,
                    user: m.user_data,
                }));
                setMessages(formattedMessages);
            }
        };

        fetchMessages();

        const subscription = supabase
            .channel(`chat:${usersData?.uid}:${params._id}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `institution_id=eq.${usersData?.uid}`,
                },
                payload => {
                    const newMessage = payload.new;
                    if (newMessage.individual_id === params._id) {
                        setMessages(prev => {
                            // Skip if this message was already added optimistically
                            if (prev.some(m => m._id === newMessage.gc_id)) return prev;
                            return GiftedChat.append(prev, [
                                {
                                    _id: newMessage.gc_id,
                                    createdAt: new Date(newMessage.created_at),
                                    text: newMessage.text,
                                    image: newMessage.image,
                                    user: newMessage.user_data,
                                },
                            ]);
                        });
                    }
                },
            )
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, [params._id, usersData?.uid]);
    const onSend = useCallback(
        async (messagesData: IMessage[] = []) => {
            const { _id, createdAt, text, user } = messagesData[0];

            // Optimistic update
            const optimisticMessage = { ...messagesData[0], image: chatImageUrl };
            setMessages(previousMessages => GiftedChat.append(previousMessages, [optimisticMessage]));

            setIsImageUploading(false);
            setChatImageUrl('');

            try {
                const { error } = await supabase.from('messages').insert([
                    {
                        gc_id: _id,
                        created_at: (createdAt as any).toISOString(),
                        text: text,
                        user_data: user,
                        image: chatImageUrl,
                        institution_id: usersData?.uid,
                        individual_id: params._id,
                        user_id: usersData?.uid,
                    },
                ]);

                if (error) {
                    console.error('Error sending message:', error);
                }
            } catch (e) {
                console.error('Exception sending message:', e);
            }
        },
        [chatImageUrl, params._id, usersData?.uid],
    );
    const renderChatFooter = useCallback(() => {
        if (isImageUploading) {
            return (
                <View style={{ width: width, alignContent: 'center' }}>
                    <View style={[styles.imageBox, { height: width > height ? height * 0.35 : height * 0.2 }]}>
                        {chatImageUrl === '' ? (
                            <ActivityIndicator />
                        ) : (
                            <Image
                                resizeMode="contain"
                                source={{ uri: chatImageUrl }}
                                style={{ height: 100, width: '60%' }}
                            />
                        )}
                        <TouchableOpacity
                            style={{ alignSelf: 'flex-start', marginLeft: 5 }}
                            onPress={async () => {
                                setIsImageUploading(false);
                                setChatImageUrl('');
                                // Optionally delete from storage if needed, but for now just clear UI
                            }}>
                            <FontAwesome name="close" color="#000" size={28} />
                        </TouchableOpacity>
                    </View>
                </View>
            );
        }
    }, [isImageUploading, width, height, chatImageUrl, usersData?.uid, messageId]);

    if (!usersData) return null;

    return (
        <View style={{ flex: 1, backgroundColor: isDarkMode ? '#121212' : '#fff' }}>
            <StatusBar
                backgroundColor={isDarkMode ? '#1E1E1E' : '#FFFFFF'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />
            <View
                style={[
                    styles.header,
                    {
                        backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF',
                        paddingTop: insets.top + 8,
                    },
                ]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={isDarkMode ? '#FFF' : '#333'} />
                </TouchableOpacity>
                <Image source={{ uri: params.avatar }} style={styles.headerAvatar} />
                <View style={styles.headerInfo}>
                    <Text style={[styles.headerName, { color: isDarkMode ? '#FFF' : '#333' }]} numberOfLines={1}>
                        {params.name}
                    </Text>
                    <Text style={[styles.headerStatus, { color: '#3A8B50' }]}>Online</Text>
                </View>
            </View>

            <GiftedChat
                messages={messages}
                showAvatarForEveryMessage={false}
                showUserAvatar={false}
                onSend={d => {
                    onSend(d);
                }}
                renderSend={props => (
                    <RenderSend
                        sendProps={props}
                        setImage={setChatImageUrl}
                        setIsImageUploading={setIsImageUploading}
                        usersId={usersData?.uid as string}
                        chatId={messageId}
                        setChatId={setMessageId}
                    />
                )}
                renderChatFooter={renderChatFooter}
                messagesContainerStyle={{
                    backgroundColor: isDarkMode ? '#121212' : '#fff',
                }}
                user={{
                    _id: usersData?.uid,
                    avatar: usersData?.profile?.photoURL,
                    name: usersData?.profile?.displayName,
                }}
                placeholder="Message"
                // @ts-ignore
                textInputStyle={{
                    color: isDarkMode ? '#FFF' : '#000',
                }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    backButton: {
        padding: 4,
        marginRight: 8,
    },
    headerAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    headerInfo: {
        flex: 1,
    },
    headerName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    headerStatus: {
        fontSize: 12,
        marginTop: -2,
    },
    imageBox: {
        width: '100%',
        marginBottom: 8,
        padding: 10,
        borderRadius: 7,
        alignSelf: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
