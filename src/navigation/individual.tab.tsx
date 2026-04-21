/* eslint-disable react/no-unstable-nested-components */
import React, { FC } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { IndividualTabParamList } from '../types';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { IndividualProfileStacks } from './individual.profile.stack';
import { IndividualHomeStacks } from './individual.home.stack';
import { IndividualMessageStacks } from './individual.message.stack';
import { View, Text, StyleSheet, Appearance } from 'react-native';

const IndividualTab = createBottomTabNavigator<IndividualTabParamList>();

export const IndividualTabs: FC = () => {
    const isDarkMode = Appearance.getColorScheme() === 'dark';

    return (
        <IndividualTab.Navigator
            initialRouteName="IndividualHomeTab"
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
            <IndividualTab.Screen
                name="IndividualHomeTab"
                component={IndividualHomeStacks}
                options={{
                    tabBarIcon: ({ color, focused }) => (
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
            <IndividualTab.Screen
                name="IndividualMessagesTab"
                component={IndividualMessageStacks}
                options={{
                    unmountOnBlur: true,
                    tabBarIcon: ({ color, focused }) => (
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
                listeners={({ navigation }) => ({
                    tabPress: () => {
                        navigation.navigate('IndividualMessagesTab', {
                            screen: 'IndividualMessages',
                        });
                    },
                })}
            />
            <IndividualTab.Screen
                name="IndividualProfileTab"
                component={IndividualProfileStacks}
                options={{
                    unmountOnBlur: true,
                    tabBarIcon: ({ color, focused }) => (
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
        </IndividualTab.Navigator>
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
