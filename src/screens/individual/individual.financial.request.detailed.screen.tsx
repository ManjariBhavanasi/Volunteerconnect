import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useState, useEffect } from 'react';
import { StatusBar, useColorScheme, SafeAreaView, Image, View, Button, Text, TextInput } from 'react-native';
import { IndividualHomeStackParamList, IndividualsData } from '../../types';
import { supabase } from '../../services/supabase';
import { UsersContext } from '../../hooks';
import { ui } from '../../styles';
import RazorpayCheckout from 'react-native-razorpay';
import { IncrementFinancialRequestJoinActivityPoint } from '../../services';
type IndividualFinancialRequestDetailedProps = NativeStackScreenProps<
    IndividualHomeStackParamList,
    'IndividualFinancialRequestDetailed'
>;

export const IndividualFinancialRequestDetailedScreen: FC<IndividualFinancialRequestDetailedProps> = ({
    navigation: { navigate },
    route: { params },
}) => {
    const [donationAmount, setDonationAmount] = useState('100');
    const isDarkMode = useColorScheme() === 'dark';
    const { value: usersData } = useContext(UsersContext) as { value: IndividualsData };
    const { photoURL, eventTitle, displayName, description, amountPaid } = params;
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
                .eq('event_type', 'financial')
                .single();
            if (data) setIsJoined(true);
        };
        checkParticipation();
    }, [params.id, usersData?.uid]);

    return (
        <SafeAreaView style={ui.container}>
            <StatusBar backgroundColor={'#fff'} barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <View style={[ui.card, ui.cardElevated, { minHeight: 500 }]}>
                <Image
                    source={{
                        uri: photoURL,
                    }}
                    resizeMode="contain"
                    style={ui.cardImage}
                />
                <View style={ui.cardBody}>
                    <Text style={ui.cardTitle}>{eventTitle}</Text>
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
                        <Text style={[ui.cardLabel]}>{': ' + params.district}</Text>
                    </View>
                    {/* <View style={{ flexDirection: 'row' }}>
                        <Text style={[ui.cardLabel, { width: 100 }]}>Email</Text>
                        <Text style={ui.cardLabel}>{': ' + params.email}</Text>
                    </View> */}
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={[ui.cardLabel, { width: 100 }]}>Phone</Text>
                        <Text style={ui.cardLabel}>{': ' + params.phone}</Text>
                    </View>
                    {amountPaid ? (
                        <View style={{ flexDirection: 'row' }}>
                            <Text style={[ui.cardLabel, { width: 100 }]}>You Paid</Text>
                            <Text style={ui.cardLabel}>: {amountPaid}/-</Text>
                        </View>
                    ) : !isJoined ? (
                        <View style={{ flexDirection: 'row' }}>
                            <Text style={[ui.cardLabel, { width: 100 }]}>Donation Amount</Text>
                            <TextInput
                                style={{
                                    borderWidth: 2,
                                    borderBottomColor: '#000',
                                    color: '#000',
                                    width: 50,
                                    alignItems: 'center',
                                    padding: 2,
                                    borderRadius: 4,
                                }}
                                value={donationAmount}
                                onChangeText={d => setDonationAmount(d)}
                            />
                        </View>
                    ) : null}
                    <Text style={[ui.cardFooter, { fontWeight: '500', marginTop: 10 }]}>Description:</Text>
                    <Text style={ui.cardDescription}>{description}</Text>
                </View>
            </View>
            {!isJoined && (
                <Button
                    title={isJoining ? 'Processing...' : `Donate ${donationAmount} now`}
                    disabled={isJoining}
                    onPress={() => {
                        RazorpayCheckout.open({
                            description: description,
                            image: usersData.profile.photoURL,
                            currency: 'INR',
                            key: 'rzp_test_AlsW3rLm0E8s7B', // Your api key
                            order_id: '',
                            amount: parseInt(donationAmount, 10) * 100,
                            name: eventTitle,
                            prefill: {
                                email: usersData.profile.email,
                                contact: usersData.profile.phone,
                                name: usersData.profile.displayName,
                            },
                            theme: { color: '#000' },
                        })
                            .then(data => {
                                // handle success
                                setIsJoining(true);
                                supabase
                                    .from('event_participants')
                                    .insert([
                                        {
                                            event_id: params.id,
                                            event_type: 'financial',
                                            user_id: usersData.uid,
                                            amount_paid: parseInt(donationAmount, 10),
                                        },
                                    ])
                                    .then(async ({ error }) => {
                                        if (error) {
                                            console.error('Error joining event:', error);
                                        } else {
                                            await IncrementFinancialRequestJoinActivityPoint(usersData.uid);
                                            setIsJoined(true);
                                            navigate('IndividualJoinedFinancialRequest');
                                        }
                                        setIsJoining(false);
                                    });
                                // Alert(`Success: ${data.razorpay_payment_id}`);
                                console.log(data);
                            })
                            .catch(error => {
                                console.log(`Error: ${error.code} | ${error.description}`);
                            });
                    }}
                />
            )}
        </SafeAreaView>
    );
};
