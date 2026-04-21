import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useState, useEffect } from 'react';
import { StatusBar, useColorScheme, SafeAreaView, Image, View, Button, Text } from 'react-native';
import { IndividualHomeStackParamList, IndividualsData } from '../../types';
import { supabase } from '../../services/supabase';
import { UsersContext } from '../../hooks';
import { ui } from '../../styles';
import moment from 'moment';
import { IncrementProfessionalRequestJoinActivityPoint } from '../../services';
type IndividualProfessionalRequestDetailedProps = NativeStackScreenProps<
    IndividualHomeStackParamList,
    'IndividualProfessionalRequestDetailed'
>;

export const IndividualProfessionalRequestDetailedScreen: FC<IndividualProfessionalRequestDetailedProps> = ({
    navigation: { navigate },
    route: { params },
}) => {
    const isDarkMode = useColorScheme() === 'dark';
    const { value: usersData } = useContext(UsersContext) as { value: IndividualsData };
    const { photoURL, displayName, description, lastDataForApply, jobTitle } = params;
    const [isJoined, setIsJoined] = useState(false);
    const [isJoining, setIsJoining] = useState(false);

    useEffect(() => {
        const checkParticipation = async () => {
            if (!usersData?.uid || !params.id) return;
            const { data } = await supabase
                .from('event_participants')
                .select('id')
                .eq('event_id', params.id)
                .eq('user_id', usersData.uid)
                .eq('event_type', 'professional')
                .single();
            if (data) setIsJoined(true);
        };
        checkParticipation();
    }, [params.id, usersData?.uid]);
    return (
        <SafeAreaView style={ui.container}>
            <StatusBar backgroundColor={'#fff'} barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <View style={[ui.card, ui.cardElevated, { height: 600 }]}>
                <Image
                    source={{
                        uri: photoURL,
                    }}
                    resizeMode="contain"
                    style={ui.cardImage}
                />
                <View style={ui.cardBody}>
                    <Text style={ui.cardTitle}>{jobTitle}</Text>
                    <Text style={[ui.cardFooter, { fontStyle: 'italic' }]}>
                        {'Ends ' +
                            moment(
                                typeof lastDataForApply === 'object' &&
                                    lastDataForApply !== null &&
                                    'seconds' in lastDataForApply
                                    ? (lastDataForApply as any).seconds * 1000
                                    : lastDataForApply,
                            ).fromNow()}
                    </Text>

                    <View style={{ flexDirection: 'row' }}>
                        <Text style={[ui.cardLabel, { width: 100 }]}>Service</Text>
                        <Text style={ui.cardLabel}>: {params.paid ? 'Paid service' : 'Free service'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={[ui.cardLabel, { width: 100 }]}>Organization</Text>
                        <Text style={ui.cardLabel}>{': ' + displayName}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={[ui.cardLabel, { width: 100 }]}>Address</Text>
                        <Text style={ui.cardLabel}>{': ' + params.address}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={[ui.cardLabel, { width: 100 }]}>State</Text>
                        <Text style={ui.cardLabel}>{': ' + params.district}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={[ui.cardLabel, { width: 100 }]}>Email</Text>
                        <Text style={ui.cardLabel}>{': ' + params.email}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={[ui.cardLabel, { width: 100 }]}>Phone</Text>
                        <Text style={ui.cardLabel}>{': ' + params.phone}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginVertical: 10 }}>
                        <Text style={[ui.cardFooter, { width: 100 }]}>Ends</Text>
                        <Text style={ui.cardFooter}>
                            {': ' +
                                moment(
                                    typeof lastDataForApply === 'object' &&
                                        lastDataForApply !== null &&
                                        'seconds' in lastDataForApply
                                        ? (lastDataForApply as any).seconds * 1000
                                        : lastDataForApply,
                                ).format('MMMM Do YYYY, h:mm a')}
                        </Text>
                    </View>
                    <Text style={[ui.cardFooter, { fontWeight: '500', marginTop: 10 }]}>Description:</Text>
                    <Text style={ui.cardDescription}>{description}</Text>
                </View>
            </View>
            {!isJoined && (
                <Button
                    title={isJoining ? 'Accepting...' : 'Accept Request'}
                    disabled={isJoining}
                    onPress={async () => {
                        setIsJoining(true);
                        const { error } = await supabase.from('event_participants').insert([
                            {
                                event_id: params.id,
                                event_type: 'professional',
                                user_id: usersData.uid,
                            },
                        ]);

                        if (error) {
                            console.error('Error joining event:', error);
                        } else {
                            await IncrementProfessionalRequestJoinActivityPoint(usersData.uid);
                            setIsJoined(true);
                            navigate('IndividualJoinedProfessionalRequest');
                        }
                        setIsJoining(false);
                    }}
                />
            )}
        </SafeAreaView>
    );
};
