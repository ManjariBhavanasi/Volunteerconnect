import React, { FC } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { IndividualMessagesParamList } from '../types';
import { IndividualChatScreen, IndividualMessagesScreen } from '../screens';

const IndividualMessageStack = createNativeStackNavigator<IndividualMessagesParamList>();
interface IndividualMessageStacksProps {}
export const IndividualMessageStacks: FC<IndividualMessageStacksProps> = ({}) => {
    return (
        <IndividualMessageStack.Navigator
            initialRouteName="IndividualMessages"
            screenOptions={{
                headerTitleAlign: 'center',
            }}>
            <IndividualMessageStack.Screen
                name="IndividualMessages"
                component={IndividualMessagesScreen}
                options={({}) => ({
                    headerTitle: 'Institutions',
                })}
            />
            <IndividualMessageStack.Screen
                name="IndividualChat"
                component={IndividualChatScreen}
                options={({}) => ({
                    headerShown: false,
                })}
            />
        </IndividualMessageStack.Navigator>
    );
};
