import React, { FC } from 'react';
import { IndividualEditProfileScreen, IndividualProfileScreen } from '../screens';
import { IndividualProfileParamList } from '../types';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const IndividualProfileStack = createNativeStackNavigator<IndividualProfileParamList>();
interface IndividualProfileStacksProps {}
export const IndividualProfileStacks: FC<IndividualProfileStacksProps> = ({}) => {
    return (
        <IndividualProfileStack.Navigator
            initialRouteName="IndividualProfile"
            screenOptions={{
                headerTitleAlign: 'center',
            }}>
            <IndividualProfileStack.Screen
                name="IndividualProfile"
                component={IndividualProfileScreen}
                options={({}) => ({
                    headerTitle: 'Profile',
                    headerShown: false,

                    // eslint-disable-next-line react/no-unstable-nested-components
                    // headerRight: () => (
                    //     <MaterialIconsIcons
                    //         name="edit"
                    //         color="#000"
                    //         size={35}
                    //         onPress={() => {
                    //             navigate('IndividualEditProfile');
                    //         }}
                    //     />
                    // ),
                })}
            />
            <IndividualProfileStack.Screen
                name="IndividualEditProfile"
                component={IndividualEditProfileScreen}
                options={{
                    headerTitle: 'Profile',
                    headerShown: false,
                }}
            />
        </IndividualProfileStack.Navigator>
    );
};
