import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useEffect, useState } from 'react';
import { FinancialRequestData, IndividualHomeStackParamList } from '../../types';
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
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type IndividualFinancialRequestProps = NativeStackScreenProps<
    IndividualHomeStackParamList,
    'IndividualFinancialRequest'
>;

export const IndividualFinancialRequestScreen: FC<IndividualFinancialRequestProps> = ({
    navigation: { navigate, goBack },
}) => {
    const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');
    const [financialData, setFinancialData] = useState<FinancialRequestData[]>([]);

    useEffect(() => {
        const fetchEvents = async () => {
            const { data, error } = await supabase
                .from('financial_requests')
                .select('*')
                .order('created_at', { ascending: false });

            if (!error && data) {
                setFinancialData(data as any);
            }
        };

        fetchEvents();

        const subscription = supabase
            .channel('public:financial_requests')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'financial_requests' }, () => {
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
                <MaterialCommunityIcons
                    name="cash-remove"
                    size={60}
                    color={isDarkMode ? '#3A8B50' : '#3A8B50'}
                    style={{ opacity: 0.5 }}
                />
            </View>
            <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>No Financial Requests</Text>
            <Text style={[styles.emptySubtitle, { color: isDarkMode ? '#AAA' : '#666' }]}>
                Check back later for new opportunities to provide financial support.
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
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>Financial Requests</Text>
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={[
                    styles.scrollContent,
                    financialData.length === 0 && { flex: 1, justifyContent: 'center' },
                ]}
                showsVerticalScrollIndicator={false}>
                {financialData.length === 0 ? (
                    <EmptyState />
                ) : (
                    financialData.map(data => (
                        <TouchableOpacity
                            key={data.eventsId}
                            onPress={() => {
                                navigate('IndividualFinancialRequestDetailed', data);
                            }}
                            activeOpacity={0.8}
                            style={[styles.card, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
                            <Image source={{ uri: data.photoURL }} style={styles.cardImage} />
                            <View style={styles.cardInfo}>
                                <Text
                                    style={[styles.cardTitle, { color: isDarkMode ? '#FFF' : '#333' }]}
                                    numberOfLines={1}>
                                    {data.eventTitle}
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

                                <TouchableOpacity
                                    style={styles.viewButton}
                                    onPress={() => navigate('IndividualFinancialRequestDetailed', data)}>
                                    <Text style={styles.viewButtonText}>View Details</Text>
                                    <MaterialIcons name="arrow-forward" size={16} color="#FFF" />
                                </TouchableOpacity>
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
    viewButton: {
        backgroundColor: '#3A8B50',
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        marginTop: 4,
    },
    viewButtonText: {
        color: '#FFF',
        fontSize: 12,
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
