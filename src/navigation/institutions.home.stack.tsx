import React, { FC, useContext } from 'react';
import { signOutUsers } from '../services';
import MaterialIconsIcons from 'react-native-vector-icons/MaterialIcons';
import { UsersContext } from '../hooks';
import { InstitutionsHomeStackParamList } from '../types';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
    InstitutionsCreateFinancialRequest,
    InstitutionsCreateProfessionalRequest,
    InstitutionsCreateSocialEvents,
    InstitutionsEditFinancialRequest,
    InstitutionsEditProfessionalRequest,
    InstitutionsEditSocialEvents,
    InstitutionsFinancialRequestScreen,
    InstitutionsHomeScreen,
    InstitutionsProfessionalRequestScreen,
    InstitutionsSocialEventsScreen,
    InstitutionsUsersListScreens,
    UsersDetailedScreenScreen,
} from '../screens';

const InstitutionsHomeStack = createNativeStackNavigator<InstitutionsHomeStackParamList>();
interface InstitutionsHomeStacksProps {}
export const InstitutionsHomeStacks: FC<InstitutionsHomeStacksProps> = ({}) => {
    return (
        <InstitutionsHomeStack.Navigator
            initialRouteName="InstitutionsHome"
            screenOptions={{
                headerShown: false,
            }}>
            <InstitutionsHomeStack.Screen name="InstitutionsHome" component={InstitutionsHomeScreen} />
            <InstitutionsHomeStack.Screen name="FinancialRequest" component={InstitutionsFinancialRequestScreen} />
            <InstitutionsHomeStack.Screen
                name="CreateFinancialRequest"
                component={InstitutionsCreateFinancialRequest}
            />
            <InstitutionsHomeStack.Screen name="EditFinancialRequest" component={InstitutionsEditFinancialRequest} />
            <InstitutionsHomeStack.Screen
                name="ProfessionalRequest"
                component={InstitutionsProfessionalRequestScreen}
            />
            <InstitutionsHomeStack.Screen
                name="CreateProfessionalRequest"
                component={InstitutionsCreateProfessionalRequest}
            />
            <InstitutionsHomeStack.Screen
                name="EditProfessionalRequest"
                component={InstitutionsEditProfessionalRequest}
            />
            <InstitutionsHomeStack.Screen name="SocialEvents" component={InstitutionsSocialEventsScreen} />
            <InstitutionsHomeStack.Screen name="CreateSocialEvents" component={InstitutionsCreateSocialEvents} />
            <InstitutionsHomeStack.Screen name="EditSocialEvents" component={InstitutionsEditSocialEvents} />
            <InstitutionsHomeStack.Screen name="InstitutionsUsersList" component={InstitutionsUsersListScreens} />
            <InstitutionsHomeStack.Screen name="UsersDetailed" component={UsersDetailedScreenScreen} />
        </InstitutionsHomeStack.Navigator>
    );
};
