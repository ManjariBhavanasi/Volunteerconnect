import React, { FC } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { InstitutionsMessagesParamList } from '../types';
import { InstitutionsChatScreen, InstitutionsMessagesScreen } from '../screens';

const InstitutionsMessageStack = createNativeStackNavigator<InstitutionsMessagesParamList>();
interface InstitutionsMessageStacksProps {}
export const InstitutionsMessageStacks: FC<InstitutionsMessageStacksProps> = ({}) => {
    return (
        <InstitutionsMessageStack.Navigator
            initialRouteName="InstitutionsMessages"
            screenOptions={{
                headerTitleAlign: 'center',
            }}>
            <InstitutionsMessageStack.Screen
                name="InstitutionsMessages"
                component={InstitutionsMessagesScreen}
                options={({}) => ({
                    headerTitle: 'Users',
                })}
            />
            <InstitutionsMessageStack.Screen
                name="InstitutionsChat"
                component={InstitutionsChatScreen}
                options={({}) => ({
                    headerShown: false,
                })}
            />
        </InstitutionsMessageStack.Navigator>
    );
};
