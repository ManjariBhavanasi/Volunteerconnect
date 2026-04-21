import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useEffect, useState } from 'react';
import { IndividualHomeStackParamList, ProfessionalRequestData } from '../../types';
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
import { supabase } from '../../services/supabase';
import moment from 'moment';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type IndividualProfessionalRequestProps = NativeStackScreenProps<
    IndividualHomeStackParamList,
    'IndividualProfessionalRequest'
>;

export const IndividualProfessionalRequestScreen: FC<IndividualProfessionalRequestProps> = ({
    navigation: { navigate, goBack },
}) => {
    const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');
    const [professionalRequestData, setProfessionalRequestData] = useState<ProfessionalRequestData[]>([]);

    useEffect(() => {
        const fetchEvents = async () => {
            const { data, error } = await supabase
                .from('professional_requests')
                .select('*')
                .order('created_at', { ascending: false });

            if (!error && data) {
                setProfessionalRequestData(data as any);
            }
        };

        fetchEvents();

        const subscription = supabase
            .channel('public:professional_requests')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'professional_requests' }, () => {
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

    const EmptyState = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
                <MaterialCommunityIcons name="briefcase-off" size={60} color="#3A8B50" style={{ opacity: 0.5 }} />
            </View>
            <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>No Professional Requests</Text>
            <Text style={[styles.emptySubtitle, { color: isDarkMode ? '#AAA' : '#666' }]}>
                Check back later for new professional opportunities to contribute your skills.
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
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>Professional Requests</Text>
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
                            onPress={() => {
                                navigate('IndividualProfessionalRequestDetailed', data);
                            }}
                            activeOpacity={0.8}
                            style={[styles.card, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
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
                                    <Text style={[styles.closeText, { color: isDarkMode ? '#888' : '#999' }]}>
                                        Ends{' '}
                                        {data.lastDataForApply
                                            ? typeof data.lastDataForApply === 'object' &&
                                              'seconds' in data.lastDataForApply
                                                ? moment(data.lastDataForApply.seconds * 1000).fromNow()
                                                : moment(data.lastDataForApply).fromNow()
                                            : 'Soon'}
                                    </Text>
                                    <TouchableOpacity
                                        style={styles.viewButton}
                                        onPress={() => navigate('IndividualProfessionalRequestDetailed', data)}>
                                        <Text style={styles.viewButtonText}>View</Text>
                                        <MaterialIcons name="arrow-forward" size={14} color="#FFF" />
                                    </TouchableOpacity>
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
        fontSize: 20,
        fontWeight: 'bold',
    },
    scrollContent: {
        padding: 20,
    },
    card: {
        borderRadius: 16,
        marginBottom: 20,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        flexDirection: 'row',
        height: 140,
    },
    cardImage: {
        width: 120,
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
        marginBottom: 4,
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
    closeText: {
        fontSize: 11,
        fontStyle: 'italic',
    },
    viewButton: {
        backgroundColor: '#3A8B50',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6,
    },
    viewButtonText: {
        color: '#FFF',
        fontSize: 11,
        fontWeight: 'bold',
        marginRight: 4,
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
