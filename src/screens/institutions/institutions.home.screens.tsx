import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useState, useEffect } from 'react';
import {
    SafeAreaView,
    StatusBar,
    StyleSheet,
    View,
    Text,
    Image,
    TouchableOpacity,
    ScrollView,
    Appearance,
} from 'react-native';
import { InstitutionsHomeStackParamList, InstitutionsData } from '../../types';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { UsersContext } from '../../hooks';
import { signOutUsers } from '../../services';

type InstitutionsHomeProps = NativeStackScreenProps<InstitutionsHomeStackParamList, 'InstitutionsHome'>;

export const InstitutionsHomeScreen: FC<InstitutionsHomeProps> = ({ navigation: { navigate } }) => {
    const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');
    const { value: institutionData, setValue } = useContext(UsersContext) as {
        value: InstitutionsData;
        setValue: (val: any) => void;
    };

    useEffect(() => {
        const appearanceListener = Appearance.addChangeListener(({ colorScheme }) => {
            setIsDarkMode(colorScheme === 'dark');
        });
        return () => appearanceListener.remove();
    }, []);

    const dashboardItems = [
        {
            id: '1',
            title: 'Social Events',
            icon: 'event-available',
            color: '#4CAF50',
            route: 'SocialEvents',
            library: 'MaterialIcons',
        },
        {
            id: '2',
            title: 'Financial Request',
            icon: 'bank',
            color: '#FF9800',
            route: 'FinancialRequest',
            library: 'FontAwesome',
        },
        {
            id: '3',
            title: 'Professional',
            icon: 'certificate',
            color: '#9C27B0',
            route: 'ProfessionalRequest',
            library: 'MaterialCommunityIcons',
        },
        {
            id: '4',
            title: 'Messages',
            icon: 'chat',
            color: '#2196F3',
            route: 'InstitutionsMessagesTab' as any,
            library: 'MaterialIcons',
        },
    ];

    const renderIcon = (item: (typeof dashboardItems)[0]) => {
        const props = { name: item.icon, size: 28, color: item.color };
        switch (item.library) {
            case 'MaterialIcons':
                return <MaterialIcons {...props} />;
            case 'FontAwesome':
                return <FontAwesome {...props} />;
            case 'MaterialCommunityIcons':
                return <MaterialCommunityIcons {...props} />;
            default:
                return null;
        }
    };

    if (!institutionData) return null;

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]}>
            <StatusBar
                backgroundColor={isDarkMode ? '#121212' : '#F8F9FA'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.userInfo}>
                        <Image
                            source={{ uri: institutionData?.profile?.photoURL || 'https://via.placeholder.com/150' }}
                            style={styles.profilePic}
                        />
                        <View style={styles.userText}>
                            <Text style={[styles.greeting, { color: isDarkMode ? '#888' : '#666' }]}>
                                Hi {institutionData?.profile?.displayName},
                            </Text>
                            <Text style={[styles.subGreeting, { color: isDarkMode ? '#FFF' : '#333' }]}>
                                Institution Partner
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Dashboard Grid */}
                <View style={styles.grid}>
                    {dashboardItems.map(item => (
                        <TouchableOpacity
                            key={item.id}
                            style={[styles.gridItem, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}
                            onPress={() => navigate(item.route as any)}>
                            <View style={[styles.iconContainer, { backgroundColor: item.color + '15' }]}>
                                {renderIcon(item)}
                            </View>
                            <Text style={[styles.itemTitle, { color: isDarkMode ? '#DDD' : '#444' }]}>
                                {item.title}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    profilePic: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: '#3A8B50',
    },
    userText: {
        marginLeft: 15,
    },
    greeting: {
        fontSize: 14,
    },
    subGreeting: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    logoutButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    gridItem: {
        width: '48%',
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
    },
    itemTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});
