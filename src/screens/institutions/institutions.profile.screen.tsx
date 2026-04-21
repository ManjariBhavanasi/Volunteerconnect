import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext } from 'react';
import {
    Image,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Appearance,
    ScrollView,
} from 'react-native';
import { InstitutionsProfileParamList, InstitutionsData } from '../../types';
import { UsersContext } from '../../hooks';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { signOutUsers } from '../../services';

type InstitutionsProfileProps = NativeStackScreenProps<InstitutionsProfileParamList, 'InstitutionsProfile'>;

export const InstitutionsProfileScreen: FC<InstitutionsProfileProps> = ({ navigation }) => {
    const { value: institutionData, setValue } = useContext(UsersContext) as {
        value: InstitutionsData;
        setValue: (val: any) => void;
    };
    const isDarkMode = Appearance.getColorScheme() === 'dark';

    const menuItems = [
        { id: '1', title: 'Edit Profile', icon: 'account-edit-outline', route: 'InstitutionsEditProfile' },
        // { id: '2', title: 'Notifications', icon: 'bell-outline', route: null },
    ];

    const handleLogout = () => {
        signOutUsers();
        setValue(null);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]}>
            <StatusBar backgroundColor="#3A8B50" barStyle="light-content" />
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Wave Header Container */}
                <View style={styles.headerBackground}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Profile</Text>
                        <View style={{ width: 40 }} />
                    </View>

                    {/* The "Wave" curve is simulated with this view */}
                    <View style={[styles.curve, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]} />
                </View>

                {/* Profile Info Section */}
                <View style={styles.profileInfoContainer}>
                    <View style={styles.imageWrapper}>
                        <Image
                            source={{ uri: institutionData?.profile?.photoURL || 'https://via.placeholder.com/150' }}
                            style={styles.profileImage}
                        />
                        <TouchableOpacity
                            style={styles.editIconBadge}
                            onPress={() => navigation.navigate('InstitutionsEditProfile' as any)}>
                            <MaterialCommunityIcons name="camera" size={16} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <Text style={[styles.userName, { color: isDarkMode ? '#fff' : '#333' }]}>
                        {institutionData?.profile?.displayName}
                    </Text>
                    <Text style={styles.userRole}>Institution Partner</Text>
                </View>

                {/* Menu Items */}
                <View style={styles.menuContainer}>
                    {menuItems.map(item => (
                        <TouchableOpacity
                            key={item.id}
                            style={[styles.menuItem, { backgroundColor: isDarkMode ? '#1E1E1E' : '#fff' }]}
                            onPress={() => item.route && navigation.navigate(item.route as any)}>
                            <View style={styles.menuItemLeft}>
                                <View
                                    style={[
                                        styles.menuIconContainer,
                                        { backgroundColor: isDarkMode ? '#333' : '#F0F7F1' },
                                    ]}>
                                    <MaterialCommunityIcons name={item.icon} size={22} color="#3A8B50" />
                                </View>
                                <Text style={[styles.menuItemText, { color: isDarkMode ? '#ddd' : '#444' }]}>
                                    {item.title}
                                </Text>
                            </View>
                            <MaterialCommunityIcons
                                name="chevron-right"
                                size={20}
                                color={isDarkMode ? '#666' : '#CCC'}
                            />
                        </TouchableOpacity>
                    ))}

                    {/* Logout Button */}
                    <TouchableOpacity
                        style={[
                            styles.menuItem,
                            { backgroundColor: isDarkMode ? '#1E1E1E' : '#fff', marginTop: 20, marginBottom: 40 },
                        ]}
                        onPress={handleLogout}>
                        <View style={styles.menuItemLeft}>
                            <View style={[styles.menuIconContainer, { backgroundColor: '#FFEBEE' }]}>
                                <MaterialCommunityIcons name="logout" size={22} color="#F44336" />
                            </View>
                            <Text style={[styles.menuItemText, { color: '#F44336' }]}>Logout</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Bottom padding for tab bar */}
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
        flexGrow: 1,
    },
    headerBackground: {
        backgroundColor: '#3A8B50',
        height: 180,
        paddingTop: 20,
        position: 'relative',
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    backButton: {
        padding: 8,
    },
    curve: {
        position: 'absolute',
        bottom: -50,
        left: -50,
        right: -50,
        height: 100,
        borderRadius: 100,
        transform: [{ scaleX: 2 }],
    },
    profileInfoContainer: {
        alignItems: 'center',
        marginTop: -40,
        marginBottom: 30,
    },
    imageWrapper: {
        position: 'relative',
        marginBottom: 12,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    profileImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 4,
        borderColor: '#fff',
    },
    editIconBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#3A8B50',
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#fff',
    },
    userName: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    userRole: {
        fontSize: 14,
        color: '#888',
    },
    menuContainer: {
        paddingHorizontal: 20,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    menuItemText: {
        fontSize: 15,
        fontWeight: '600',
    },
});
