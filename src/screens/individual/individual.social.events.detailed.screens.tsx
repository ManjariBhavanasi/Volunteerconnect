import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useState, useEffect } from 'react';
import {
    StatusBar,
    Appearance,
    SafeAreaView,
    Image,
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
} from 'react-native';
import { IndividualHomeStackParamList, IndividualsData } from '../../types';
import moment from 'moment';
import { supabase } from '../../services/supabase';
import { UsersContext } from '../../hooks';
import { IncrementSocialEventsJoinActivityPoint } from '../../services';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type IndividualSocialEventsDetailedDetailedProps = NativeStackScreenProps<
    IndividualHomeStackParamList,
    'IndividualSocialEventsDetailed'
>;

const { width } = Dimensions.get('window');

export const IndividualSocialEventsDetailedDetailedScreen: FC<IndividualSocialEventsDetailedDetailedProps> = ({
    navigation,
    route: { params },
}) => {
    const { navigate, goBack } = navigation;
    const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');
    const { value: usersData } = useContext(UsersContext) as { value: IndividualsData };
    const { photoURL, eventTitle, displayName, description, timeOfEvent, eventsId, id } = params;

    const [isJoined, setIsJoined] = useState(false);
    const [isJoining, setIsJoining] = useState(false);

    useEffect(() => {
        const checkParticipation = async () => {
            if (!usersData?.uid || !id) return;
            const { data } = await supabase
                .from('event_participants')
                .select('id')
                .eq('event_id', id)
                .eq('user_id', usersData.uid)
                .eq('event_type', 'social')
                .single();
            if (data) setIsJoined(true);
        };
        checkParticipation();
    }, [id, usersData?.uid]);

    useEffect(() => {
        const appearanceListener = Appearance.addChangeListener(({ colorScheme }) => {
            setIsDarkMode(colorScheme === 'dark');
        });
        return () => appearanceListener.remove();
    }, []);

    React.useLayoutEffect(() => {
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

    const handleJoinEvent = async () => {
        if (!usersData?.uid) return;
        setIsJoining(true);
        try {
            const { error } = await supabase.from('event_participants').insert([
                {
                    event_id: id,
                    event_type: 'social',
                    user_id: usersData.uid,
                },
            ]);

            if (error) {
                console.error('Error joining event:', error);
            } else {
                await IncrementSocialEventsJoinActivityPoint(usersData.uid);
                setIsJoined(true);
                navigate('IndividualJoinedSocialEvents');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsJoining(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]}>
            <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Hero Image Section */}
                <View style={styles.heroContainer}>
                    <Image source={{ uri: photoURL }} style={styles.heroImage} />
                    <View style={styles.overlayHeader}>
                        <TouchableOpacity onPress={() => goBack()} style={styles.headerIcon}>
                            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Content Section */}
                <View style={[styles.contentCard, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
                    <View style={styles.categoryRow}>
                        <View style={styles.categoryChip}>
                            <Text style={styles.categoryText}>Social Event</Text>
                        </View>
                    </View>

                    <Text style={[styles.title, { color: isDarkMode ? '#FFF' : '#333' }]}>{eventTitle}</Text>
                    <View style={styles.locationRow}>
                        <MaterialCommunityIcons name="map-marker-outline" size={16} color="#3A8B50" />
                        <Text style={[styles.locationText, { color: isDarkMode ? '#AAA' : '#888' }]}>
                            {params.district}, {params.address}
                        </Text>
                    </View>

                    {/* Tabs Mockup */}
                    <View style={styles.tabsContainer}>
                        <TouchableOpacity style={[styles.tab, styles.activeTab]}>
                            <Text style={[styles.tabText, styles.activeTabText]}>About</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Info Grid */}
                    <View style={styles.infoGrid}>
                        <View style={styles.infoItem}>
                            <View style={styles.infoIconContainer}>
                                <MaterialCommunityIcons name="office-building-outline" size={20} color="#3A8B50" />
                            </View>
                            <Text style={[styles.infoLabel, { color: isDarkMode ? '#AAA' : '#666' }]}>Organizer</Text>
                            <Text style={[styles.infoValue, { color: isDarkMode ? '#FFF' : '#333' }]} numberOfLines={1}>
                                {displayName}
                            </Text>
                        </View>
                        <View style={styles.infoItem}>
                            <View style={styles.infoIconContainer}>
                                <MaterialCommunityIcons name="phone-outline" size={20} color="#3A8B50" />
                            </View>
                            <Text style={[styles.infoLabel, { color: isDarkMode ? '#AAA' : '#666' }]}>Contact</Text>
                            <Text style={[styles.infoValue, { color: isDarkMode ? '#FFF' : '#333' }]} numberOfLines={1}>
                                {params.phone}
                            </Text>
                        </View>
                        <View style={styles.infoItem}>
                            <View style={styles.infoIconContainer}>
                                <MaterialCommunityIcons name="calendar-clock-outline" size={20} color="#3A8B50" />
                            </View>
                            <Text style={[styles.infoLabel, { color: isDarkMode ? '#AAA' : '#666' }]}>Ends</Text>
                            <Text style={[styles.infoValue, { color: isDarkMode ? '#FFF' : '#333' }]} numberOfLines={1}>
                                {formatDate(timeOfEvent).fromNow(true)}
                            </Text>
                        </View>
                    </View>

                    <Text style={[styles.sectionTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>Description</Text>
                    <Text style={[styles.description, { color: isDarkMode ? '#AAA' : '#777' }]} numberOfLines={10}>
                        {description}
                    </Text>

                    {/* Listing Agent Mockup */}
                    <Text style={[styles.sectionTitle, { color: isDarkMode ? '#FFF' : '#333', marginTop: 24 }]}>
                        Listing Organizer
                    </Text>
                    <View style={styles.organizerCard}>
                        <Image source={{ uri: photoURL }} style={styles.organizerAvatar} />
                        <View style={styles.organizerInfo}>
                            <Text style={[styles.organizerName, { color: isDarkMode ? '#FFF' : '#333' }]}>
                                {displayName}
                            </Text>
                            <Text style={[styles.organizerRole, { color: isDarkMode ? '#AAA' : '#888' }]}>
                                Social Coordinator
                            </Text>
                        </View>
                        <View style={styles.organizerActions}>
                            <TouchableOpacity
                                style={styles.organizerIcon}
                                onPress={() => {
                                    // Navigate cross-tab: jump to Messages tab then open the chat
                                    const tabNav = navigation.getParent();
                                    if (tabNav) {
                                        tabNav.navigate('IndividualMessagesTab', {
                                            screen: 'IndividualChat',
                                            params: {
                                                _id: params.uid,
                                                name: params.meta?.displayName || displayName,
                                                avatar: params.meta?.photoURL || photoURL,
                                            },
                                        });
                                    }
                                }}>
                                <MaterialCommunityIcons name="message-text" size={20} color="#FFF" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Bottom Bar */}
            <View
                style={[
                    styles.bottomBar,
                    { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF', borderTopColor: isDarkMode ? '#333' : '#EEE' },
                ]}>
                {isJoined ? (
                    <View style={[styles.joinButton, { backgroundColor: isDarkMode ? '#333' : '#EEE', width: '100%' }]}>
                        <Text style={[styles.joinButtonText, { color: isDarkMode ? '#666' : '#999' }]}>Joined</Text>
                    </View>
                ) : (
                    <TouchableOpacity
                        style={[styles.joinButton, { width: '100%' }]}
                        onPress={handleJoinEvent}
                        disabled={isJoining}>
                        <Text style={styles.joinButtonText}>{isJoining ? 'Joining...' : 'Join Now'}</Text>
                    </TouchableOpacity>
                )}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    heroContainer: {
        height: 350,
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    overlayHeader: {
        position: 'absolute',
        top: 50,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    headerIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    tinyGallery: {
        position: 'absolute',
        bottom: 20,
        left: 0,
        right: 0,
        paddingLeft: 20,
    },
    galleryItem: {
        width: 60,
        height: 60,
        borderRadius: 12,
        marginRight: 12,
        borderWidth: 2,
        borderColor: '#FFF',
        overflow: 'hidden',
        position: 'relative',
    },
    galleryImage: {
        width: '100%',
        height: '100%',
    },
    galleryOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    galleryPlusText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    contentCard: {
        marginTop: -20,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
    },
    categoryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    categoryChip: {
        backgroundColor: '#E8F5E9',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    categoryText: {
        color: '#3A8B50',
        fontSize: 12,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    locationText: {
        fontSize: 14,
        marginLeft: 4,
    },
    tabsContainer: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
        marginBottom: 24,
    },
    tab: {
        marginRight: 24,
        paddingVertical: 12,
    },
    activeTab: {
        borderBottomWidth: 3,
        borderBottomColor: '#3A8B50',
    },
    tabText: {
        fontSize: 16,
        fontWeight: '600',
    },
    activeTabText: {
        color: '#3A8B50',
    },
    infoGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    infoItem: {
        flex: 1,
        alignItems: 'flex-start',
    },
    infoIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#F0F7F1',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    infoLabel: {
        fontSize: 12,
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: 'bold',
        width: '100%',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    description: {
        fontSize: 14,
        lineHeight: 22,
    },
    organizerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    organizerAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    organizerInfo: {
        flex: 1,
        marginLeft: 12,
    },
    organizerName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    organizerRole: {
        fontSize: 12,
    },
    organizerActions: {
        flexDirection: 'row',
    },
    organizerIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#3A8B50',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 100,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingBottom: 20,
        borderTopWidth: 1,
    },
    priceLabel: {
        fontSize: 12,
    },
    priceValue: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    joinButton: {
        backgroundColor: '#3A8B50',
        paddingHorizontal: 32,
        paddingVertical: 14,
        borderRadius: 12,
        elevation: 4,
        shadowColor: '#3A8B50',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    joinButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
