import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useEffect, useState } from 'react';
import { Dropdown } from 'react-native-element-dropdown';
import {
    SafeAreaView,
    FlatList,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Appearance,
} from 'react-native';
import {
    BloodGroup,
    IndividualBloodDonorsData,
    IndividualHomeStackParamList,
    IndividualsData,
    USState,
} from '../../types';
import FontistoIcon from 'react-native-vector-icons/Fontisto';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { bloodGroup, districts } from '../../res';
import { BloodDonorsCard } from '../../components';
import { UsersContext } from '../../hooks';
import { supabase } from '../../services/supabase';

type BloodDonorsListScreenProps = NativeStackScreenProps<IndividualHomeStackParamList, 'BloodDonorsList'>;

interface FilterDataProps {
    bloodGroup: BloodGroup | undefined;
    district: USState | undefined;
}

export const BloodDonorsListScreenScreen: FC<BloodDonorsListScreenProps> = ({ navigation, navigation: { goBack } }) => {
    const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');
    const [filterData, setFilterData] = useState<FilterDataProps>({
        district: undefined,
        bloodGroup: undefined,
    });
    const { value: usersData } = useContext(UsersContext) as { value: IndividualsData };
    const [isFocus, setIsFocus] = useState({ blood: false, district: false });
    const [donorsData, setDonorsData] = useState<IndividualBloodDonorsData[]>([]);

    useEffect(() => {
        const appearanceListener = Appearance.addChangeListener(({ colorScheme }) => {
            setIsDarkMode(colorScheme === 'dark');
        });
        return () => appearanceListener.remove();
    }, []);

    useEffect(() => {
        const fetchDonors = async () => {
            let query = supabase
                .from('users')
                .select('uid, profile, isBloodDonation')
                .eq('isBloodDonation', true)
                .eq('role', 'Individual');

            // Only exclude the current user if we have their UID
            if (usersData?.uid) {
                query = query.neq('uid', usersData.uid);
            }

            const { data, error } = await query;

            if (error) {
                console.error('Error fetching blood donors:', error);
                return;
            }

            let donors: IndividualBloodDonorsData[] = (data || []).map((row: any) => ({
                ...row.profile,
                uid: row.uid,
                isBloodDonation: row.isBloodDonation,
            }));

            // Only apply filters when a value is actively selected
            if (filterData.district) {
                donors = donors.filter(v => v.district === filterData.district);
            }
            if (filterData.bloodGroup) {
                donors = donors.filter(v => v.bloodGroup === filterData.bloodGroup);
            }

            setDonorsData(donors);
        };

        fetchDonors();

        // Realtime subscription so the list updates when donors change
        const channel = supabase
            .channel('blood-donors')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => {
                fetchDonors();
            })
            .subscribe();

        return () => {
            channel.unsubscribe();
        };
    }, [filterData, usersData?.uid]);

    const EmptyState = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
                <MaterialCommunityIcons name="water-off" size={60} color="#F44336" style={{ opacity: 0.5 }} />
            </View>
            <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>No Donors Found</Text>
            <Text style={[styles.emptySubtitle, { color: isDarkMode ? '#AAA' : '#666' }]}>
                Try adjusting your filters to find donors in other states or blood groups.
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
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>Blood Donors</Text>
            </View>

            {/* Filter Section */}
            <View style={[styles.filterContainer, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
                <View style={styles.filterRow}>
                    <Dropdown
                        style={[
                            styles.dropdown,
                            { backgroundColor: isDarkMode ? '#2C2C2C' : '#F1F3F5' },
                            isFocus.district && { borderColor: '#3A8B50' },
                        ]}
                        placeholderStyle={[styles.placeholderStyle, { color: isDarkMode ? '#888' : '#666' }]}
                        selectedTextStyle={[styles.selectedTextStyle, { color: isDarkMode ? '#FFF' : '#333' }]}
                        itemTextStyle={{ color: isDarkMode ? '#FFF' : '#333' }}
                        containerStyle={{ backgroundColor: isDarkMode ? '#2C2C2C' : '#FFF' }}
                        activeColor={isDarkMode ? '#3A8B50' : '#E8F5E9'}
                        data={districts}
                        search
                        maxHeight={300}
                        labelField="label"
                        valueField="value"
                        placeholder="State"
                        searchPlaceholder="Search..."
                        value={filterData.district}
                        onFocus={() => setIsFocus(d => ({ ...d, district: true }))}
                        onBlur={() => setIsFocus(d => ({ ...d, district: false }))}
                        onChange={item => {
                            setIsFocus(d => ({ ...d, district: false }));
                            setFilterData(d => ({ ...d, district: item.value as USState }));
                        }}
                        renderLeftIcon={() => (
                            <MaterialCommunityIcons
                                name="map-marker-radius"
                                color="#3A8B50"
                                size={18}
                                style={{ marginRight: 8 }}
                            />
                        )}
                    />
                    <Dropdown
                        style={[
                            styles.dropdown,
                            { backgroundColor: isDarkMode ? '#2C2C2C' : '#F1F3F5' },
                            isFocus.blood && { borderColor: '#F44336' },
                        ]}
                        placeholderStyle={[styles.placeholderStyle, { color: isDarkMode ? '#888' : '#666' }]}
                        selectedTextStyle={[styles.selectedTextStyle, { color: isDarkMode ? '#FFF' : '#333' }]}
                        itemTextStyle={{ color: isDarkMode ? '#FFF' : '#333' }}
                        containerStyle={{ backgroundColor: isDarkMode ? '#2C2C2C' : '#FFF' }}
                        activeColor={isDarkMode ? '#F44336' : '#FFEBEE'}
                        data={bloodGroup}
                        maxHeight={300}
                        labelField="label"
                        valueField="value"
                        placeholder="Blood"
                        value={filterData.bloodGroup}
                        onFocus={() => setIsFocus(d => ({ ...d, blood: true }))}
                        onBlur={() => setIsFocus(d => ({ ...d, blood: false }))}
                        onChange={item => {
                            setIsFocus(d => ({ ...d, blood: false }));
                            setFilterData(d => ({ ...d, bloodGroup: item.value as BloodGroup }));
                        }}
                        renderLeftIcon={() => (
                            <FontistoIcon name="blood-drop" color="#F44336" size={16} style={{ marginRight: 8 }} />
                        )}
                    />
                </View>

                {(filterData.district || filterData.bloodGroup) && (
                    <TouchableOpacity
                        style={styles.clearButton}
                        onPress={() => setFilterData({ district: undefined, bloodGroup: undefined })}>
                        <MaterialIcons name="refresh" size={16} color="#3A8B50" />
                        <Text style={styles.clearButtonText}>Reset Filters</Text>
                    </TouchableOpacity>
                )}
            </View>

            <FlatList
                data={donorsData}
                keyExtractor={item => item.uid}
                contentContainerStyle={[
                    styles.scrollContent,
                    donorsData.length === 0 && { flex: 1, justifyContent: 'center' },
                ]}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={<EmptyState />}
                renderItem={({ item }) => <BloodDonorsCard {...item} navigation={navigation} />}
            />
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
    },
    backButton: {
        padding: 5,
        marginRight: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    filterContainer: {
        marginHorizontal: 20,
        marginBottom: 15,
        padding: 12,
        borderRadius: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
    },
    filterRow: {
        flexDirection: 'row',
        gap: 10,
    },
    dropdown: {
        flex: 1,
        height: 45,
        borderRadius: 12,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    placeholderStyle: {
        fontSize: 14,
    },
    selectedTextStyle: {
        fontSize: 14,
        fontWeight: '500',
    },
    clearButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        paddingVertical: 4,
    },
    clearButtonText: {
        color: '#3A8B50',
        fontSize: 13,
        fontWeight: '600',
        marginLeft: 4,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyIconCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#FFEBEE',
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
