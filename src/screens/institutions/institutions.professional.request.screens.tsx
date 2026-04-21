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
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import moment from 'moment';
import { supabase } from '../../services/supabase';

type InstitutionsProfessionalRequestProps = NativeStackScreenProps<
    InstitutionsHomeStackParamList,
    'ProfessionalRequest'
>;

export const InstitutionsProfessionalRequestScreen: FC<InstitutionsProfessionalRequestProps> = ({ navigation }) => {
    const { navigate, goBack } = navigation;
    const { value: usersData } = useContext(UsersContext) as { value: InstitutionsData };
    const isDarkMode = useColorScheme() === 'dark';
    const [professionalRequests, setProfessionalRequests] = useState<any[]>([]);

    useEffect(() => {
        const fetchRequests = async () => {
            if (usersData?.uid) {
                const { data, error } = await supabase
                    .from('professional_requests')
                    .select('*')
                    .eq('uid', usersData.uid)
                    .order('created_at', { ascending: false });

                if (error) {
                    console.error('Error fetching professional requests:', error);
                } else {
                    setProfessionalRequests(data || []);
                }
            }
        };

        fetchRequests();

        const subscription = supabase
            .channel('professional_requests_changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'professional_requests', filter: `uid=eq.${usersData?.uid}` },
                () => {
                    fetchRequests();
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

    const EmptyState = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
                <MaterialCommunityIcons name="briefcase-off" size={60} color="#3A8B50" style={{ opacity: 0.5 }} />
            </View>
            <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>No Professional Requests</Text>
            <Text style={[styles.emptySubtitle, { color: isDarkMode ? '#AAA' : '#666' }]}>
                You haven't posted any professional requests yet. Tap the '+' button below to create one!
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
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#fff' : '#333' }]}>Professional Requests</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={[
                    styles.scrollContent,
                    professionalRequests.length === 0 && { flex: 1, justifyContent: 'center' },
                ]}
                showsVerticalScrollIndicator={false}>
                {professionalRequests.length === 0 ? (
                    <EmptyState />
                ) : (
                    professionalRequests.map(data => (
                        <View
                            key={data.id || data.eventsId}
                            style={[styles.card, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
                            <View style={styles.cardContent}>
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

                                    <View style={styles.cardDetailRow}>
                                        <MaterialCommunityIcons name="clock-outline" size={14} color="#3A8B50" />
                                        <Text
                                            style={[
                                                styles.cardDetailText,
                                                { color: isDarkMode ? '#AAA' : '#666', fontStyle: 'italic' },
                                            ]}
                                            numberOfLines={1}>
                                            Ends{' '}
                                            {data.lastDataForApply
                                                ? typeof data.lastDataForApply === 'object' &&
                                                  'seconds' in data.lastDataForApply
                                                    ? moment(data.lastDataForApply.seconds * 1000).fromNow()
                                                    : moment(data.lastDataForApply).fromNow()
                                                : 'Soon'}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.cardFooter}>
                                <TouchableOpacity
                                    style={[styles.outlineButton, { borderColor: isDarkMode ? '#555' : '#E0E0E0' }]}
                                    onPress={() => navigate('EditProfessionalRequest', data)}>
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
                                            eventType: 'professional',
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

            <TouchableOpacity onPress={() => navigate('CreateProfessionalRequest')} style={styles.fab}>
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
        marginBottom: 20,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        padding: 16,
    },
    cardContent: {
        flexDirection: 'row',
        height: 110,
        marginBottom: 16,
    },
    cardImage: {
        width: 100,
        height: '100%',
        borderRadius: 12,
    },
    cardInfo: {
        flex: 1,
        paddingLeft: 16,
        justifyContent: 'center',
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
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
    divider: {
        height: 1,
        backgroundColor: 'rgba(0,0,0,0.05)',
        marginBottom: 16,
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
