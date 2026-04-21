import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC } from 'react';
import { Image, Linking, SafeAreaView, StatusBar, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { InstitutionsHomeStackParamList } from '../../types';
import { TouchableOpacity } from 'react-native';
import moment from 'moment';

type UsersDetailedScreenProps = NativeStackScreenProps<InstitutionsHomeStackParamList, 'UsersDetailed'>;
export const UsersDetailedScreenScreen: FC<UsersDetailedScreenProps> = ({
    navigation: { goBack },
    route: {
        params: { address, bloodGroup, displayName, district, email, phone, photoURL, pinCode, lastBloodDonationDate },
    },
}) => {
    const isDarkMode = useColorScheme() === 'dark';
    return (
        <SafeAreaView style={styles.container}>
            <Image
                source={{
                    uri: photoURL,
                }}
                style={styles.image}
            />
            <StatusBar backgroundColor={'#fff'} barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <View style={{ flexDirection: 'row' }}>
                <Text style={styles.text}>Name</Text>
                <Text style={styles.text}>{': ' + displayName}</Text>
            </View>
            <View style={{ flexDirection: 'row' }}>
                <Text style={styles.text}>Address</Text>
                <Text style={styles.text}>{': ' + address}</Text>
            </View>
            <View style={{ flexDirection: 'row' }}>
                <Text style={styles.text}>State</Text>
                <Text style={styles.text}>{': ' + district}</Text>
            </View>
            <View style={{ flexDirection: 'row' }}>
                <Text style={styles.text}>PinCode</Text>
                <Text style={styles.text}>{': ' + pinCode}</Text>
            </View>
            <TouchableOpacity style={{ flexDirection: 'row' }} onPress={() => Linking.openURL('mailto:' + email)}>
                <Text style={styles.text}>Email</Text>
                <Text style={[styles.text, { color: 'blue' }]}>{': ' + email}</Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row' }}>
                <Text style={styles.text}>BloodGroup</Text>
                <Text style={styles.text}>{': ' + bloodGroup}</Text>
            </View>
            <View style={{ flexDirection: 'row' }}>
                <Text style={styles.text}>Last Blood Donation</Text>
                <Text style={styles.text}>{': ' + moment(lastBloodDonationDate.seconds * 1000).fromNow()}</Text>
            </View>
            <TouchableOpacity style={{ flexDirection: 'row' }} onPress={() => Linking.openURL('tel:' + phone)}>
                <Text style={styles.text}>Phone</Text>
                <Text style={[styles.text, { color: 'blue' }]}>{': ' + phone}</Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'center', marginTop: 50 }}>
                <TouchableOpacity style={[styles.button, { backgroundColor: '#3B719F' }]} onPress={() => goBack()}>
                    <Text style={[styles.text, styles.btntext, { color: '#fff' }]}>Users List</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        paddingHorizontal: '7%',
    },
    image: {
        width: 90,
        height: 90,
        borderRadius: 50,
        marginBottom: 20,
        marginTop: 80,
        alignSelf: 'center',
    },
    text: {
        color: '#000',
        fontSize: 14,
        width: 150,
        lineHeight: 40,
        textTransform: 'capitalize',
    },
    button: {
        borderWidth: 1,
        borderRadius: 5,
        borderColor: 'grey',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 20,
    },
    btntext: { textAlign: 'center', width: 70 },
});
