import React, { FC } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { InstitutionsTabParamList } from '../types';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { InstitutionsProfileStacks, InstitutionsHomeStacks, InstitutionsMessageStacks } from './index';
import { View, Text, StyleSheet, Appearance } from 'react-native';

const InstitutionsTab = createBottomTabNavigator<InstitutionsTabParamList>();

export const InstitutionsTabs: FC = () => {
    const isDarkMode = Appearance.getColorScheme() === 'dark';

    return (
        <InstitutionsTab.Navigator
            initialRouteName="InstitutionsHomeTab"
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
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
            }}>
            <InstitutionsTab.Screen
                name="InstitutionsHomeTab"
                component={InstitutionsHomeStacks}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <View style={focused ? styles.activeTabPill : styles.inactiveTab}>
                            <MaterialCommunityIcons
                                name={focused ? 'home' : 'home-outline'}
                                color={focused ? '#3A8B50' : '#999'}
                                size={24}
                            />
                            {focused && <Text style={styles.activeTabText}>Home</Text>}
                        </View>
                    ),
                }}
            />
            <InstitutionsTab.Screen
                name="InstitutionsMessagesTab"
                component={InstitutionsMessageStacks}
                options={{
                    unmountOnBlur: true,
                    tabBarIcon: ({ focused }) => (
                        <View style={focused ? styles.activeTabPill : styles.inactiveTab}>
                            <MaterialCommunityIcons
                                name={focused ? 'message-text' : 'message-text-outline'}
                                color={focused ? '#3A8B50' : '#999'}
                                size={24}
                            />
                            {focused && <Text style={styles.activeTabText}>Chat</Text>}
                        </View>
                    ),
                }}
            />
            <InstitutionsTab.Screen
                name="InstitutionsProfileTab"
                component={InstitutionsProfileStacks}
                options={{
                    unmountOnBlur: true,
                    tabBarIcon: ({ focused }) => (
                        <View style={focused ? styles.activeTabPill : styles.inactiveTab}>
                            <MaterialCommunityIcons
                                name={focused ? 'account' : 'account-outline'}
                                color={focused ? '#3A8B50' : '#999'}
                                size={24}
                            />
                            {focused && <Text style={styles.activeTabText}>Profile</Text>}
                        </View>
                    ),
                }}
            />
        </InstitutionsTab.Navigator>
    );
};

const styles = StyleSheet.create({
    activeTabPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E8F5E9',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
    },
    inactiveTab: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeTabText: {
        color: '#3A8B50',
        fontWeight: 'bold',
        marginLeft: 8,
        fontSize: 14,
    },
});
