import React, { FC, useContext } from 'react';
import { signOutUsers } from '../services';
import MaterialIconsIcons from 'react-native-vector-icons/MaterialIcons';
import { UsersContext } from '../hooks';
import { IndividualHomeStackParamList } from '../types';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
    BloodDonorsDetailedScreenScreen,
    BloodDonorsListScreenScreen,
    IndividualEventsScreen,
    IndividualFinancialRequestDetailedScreen,
    IndividualFinancialRequestScreen,
    IndividualHomeScreen,
    IndividualJoinedFinancialRequestScreen,
    IndividualJoinedProfessionalRequestScreen,
    IndividualJoinedSocialEventsScreen,
    IndividualProfessionalRequestDetailedScreen,
    IndividualProfessionalRequestScreen,
    IndividualSocialEventsDetailedDetailedScreen,
    IndividualSocialEventsScreen,
} from '../screens';

const IndividualHomeStack = createNativeStackNavigator<IndividualHomeStackParamList>();
interface IndividualHomeStacksProps {}
export const IndividualHomeStacks: FC<IndividualHomeStacksProps> = ({}) => {
    const { setValue } = useContext(UsersContext);
    return (
        <IndividualHomeStack.Navigator
            initialRouteName="IndividualHome"
            screenOptions={{
                headerTitleAlign: 'center',
            }}>
            <IndividualHomeStack.Screen
                name="IndividualHome"
                component={IndividualHomeScreen}
                options={{
                    headerShown: false,
                }}
            />
            <IndividualHomeStack.Screen
                name="IndividualEvents"
                component={IndividualEventsScreen}
                options={{
                    headerShown: false,
                }}
            />
            <IndividualHomeStack.Screen
                name="BloodDonorsDetailed"
                component={BloodDonorsDetailedScreenScreen}
                options={{
                    headerShown: false,
                }}
            />
            <IndividualHomeStack.Screen
                name="BloodDonorsList"
                component={BloodDonorsListScreenScreen}
                options={{
                    headerShown: false,
                }}
            />
            <IndividualHomeStack.Screen
                name="IndividualSocialEvents"
                component={IndividualSocialEventsScreen}
                options={{
                    headerShown: false,
                }}
            />
            <IndividualHomeStack.Screen
                name="IndividualJoinedSocialEvents"
                component={IndividualJoinedSocialEventsScreen}
                options={{
                    headerShown: false,
                }}
            />
            <IndividualHomeStack.Screen
                name="IndividualSocialEventsDetailed"
                component={IndividualSocialEventsDetailedDetailedScreen}
                options={{
                    headerShown: false,
                }}
            />
            <IndividualHomeStack.Screen
                name="IndividualFinancialRequest"
                component={IndividualFinancialRequestScreen}
                options={{
                    headerShown: false,
                }}
            />
            <IndividualHomeStack.Screen
                name="IndividualJoinedFinancialRequest"
                component={IndividualJoinedFinancialRequestScreen}
                options={{
                    headerShown: false,
                }}
            />
            <IndividualHomeStack.Screen
                name="IndividualFinancialRequestDetailed"
                component={IndividualFinancialRequestDetailedScreen}
                options={{
                    headerTitle: 'Individual Financial Request',
                }}
            />
            <IndividualHomeStack.Screen
                name="IndividualProfessionalRequest"
                component={IndividualProfessionalRequestScreen}
                options={{
                    headerShown: false,
                }}
            />
            <IndividualHomeStack.Screen
                name="IndividualJoinedProfessionalRequest"
                component={IndividualJoinedProfessionalRequestScreen}
                options={{
                    headerShown: false,
                }}
            />
            <IndividualHomeStack.Screen
                name="IndividualProfessionalRequestDetailed"
                component={IndividualProfessionalRequestDetailedScreen}
                options={{
                    headerTitle: 'Individual Professional Request',
                }}
            />
        </IndividualHomeStack.Navigator>
    );
};
