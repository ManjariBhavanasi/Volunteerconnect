import React, { FC } from 'react';
import { InstitutionsEditProfileScreen, InstitutionsProfileScreen } from '../screens';
import { InstitutionsProfileParamList } from '../types';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const InstitutionsProfileStack = createNativeStackNavigator<InstitutionsProfileParamList>();
interface InstitutionsProfileStacksProps {}
export const InstitutionsProfileStacks: FC<InstitutionsProfileStacksProps> = ({}) => {
    return (
        <InstitutionsProfileStack.Navigator
            initialRouteName="InstitutionsProfile"
            screenOptions={{
                headerShown: false,
            }}>
            <InstitutionsProfileStack.Screen
                name="InstitutionsProfile"
                component={InstitutionsProfileScreen}
                options={{
                    headerTitle: 'Profile',
                }}
            />
            <InstitutionsProfileStack.Screen
                name="InstitutionsEditProfile"
                component={InstitutionsEditProfileScreen}
                options={{
                    headerTitle: 'Profile',
                }}
            />
        </InstitutionsProfileStack.Navigator>
    );
};
