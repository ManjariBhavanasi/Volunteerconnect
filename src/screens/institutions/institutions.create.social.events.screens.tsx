import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useMemo } from 'react';
import * as yup from 'yup';
import { InstitutionsData, InstitutionsHomeStackParamList } from '../../types';
import {
    View,
    StatusBar,
    useColorScheme,
    SafeAreaView,
    Text,
    StyleSheet,
    Image,
    TextInput,
    TouchableOpacity,
    ScrollView,
    useWindowDimensions,
    ActivityIndicator,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import IconOcticons from 'react-native-vector-icons/Octicons';
import IconAntDesign from 'react-native-vector-icons/AntDesign';
import { UsersContext } from '../../hooks';
import { Formik } from 'formik';
import { authStyles, ui } from '../../styles';
import { DateAndTimePickerComponent, ErrorMessage, RenderLabel } from '../../components';
import { districts } from '../../res';
import { supabase } from '../../services/supabase';
import cuid from 'cuid';
import { formatUSPhoneNumber, uploadImage, usPhonePlaceholder, usPhoneRegex } from '../../services';
type InstitutionsCreateSocialEventsProps = NativeStackScreenProps<InstitutionsHomeStackParamList, 'CreateSocialEvents'>;

const ValidationSchema = yup.object().shape({
    eventsId: yup.string().required(),
    displayName: yup.string().required('Please enter the First Name').min(3).max(50),
    eventTitle: yup.string().required('Please enter the event title').min(3).max(50),
    timeOfEvent: yup.date().required('Please enter the event title').min(new Date()),
    phone: yup
        .string()
        .trim()
        .required('Please enter the event phone number')
        .matches(usPhoneRegex, 'Enter a valid U.S. phone number, e.g. (212) 555-1234'),
    address: yup.string().required('Please enter the event address').min(3).max(50),
    description: yup.string().required('Please enter the description').min(3).max(250),
    district: yup.string().required('Enter the state'),
    photoURL: yup.string().required('Please upload cover picture').url('Image is not upload please try again'),
});

export const InstitutionsCreateSocialEvents: FC<InstitutionsCreateSocialEventsProps> = ({
    navigation: { navigate },
}) => {
    const { value: usersData } = useContext(UsersContext) as { value: InstitutionsData };
    const isDarkMode = useColorScheme() === 'dark';
    const { height, width } = useWindowDimensions();

    const initialValues = useMemo(
        () => ({
            eventsId: cuid(),
            displayName: usersData?.profile?.displayName || '',
            eventTitle: '',
            phone: usersData?.profile?.phone || '',
            address: '',
            description: '',
            district: usersData?.profile?.district || '',
            timeOfEvent: new Date(),
            photoURL: '',
        }),
        [usersData?.profile?.displayName, usersData?.profile?.phone, usersData?.profile?.district],
    );

    if (!usersData) return null;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar backgroundColor={'#fff'} barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <Formik
                enableReinitialize={true}
                validationSchema={ValidationSchema}
                initialValues={initialValues}
                onSubmit={async (eventData, { setSubmitting }) => {
                    const uid = usersData?.uid;
                    try {
                        const { error } = await supabase.from('social_events').insert([
                            {
                                ...eventData,
                                uid,
                                meta: {
                                    usersId: usersData?.uid,
                                    displayName: usersData?.profile?.displayName || '',
                                    photoURL: usersData?.profile?.photoURL || '',
                                },
                            },
                        ]);

                        if (error) {
                            console.error('Error creating social event:', error);
                        } else {
                            console.log('SocialEvent created in Supabase');
                            navigate('SocialEvents');
                        }
                    } catch (e) {
                        console.error('Exception creating social event:', e);
                    } finally {
                        setSubmitting(false);
                    }
                }}>
                {({
                    handleChange,
                    handleBlur,
                    handleSubmit,
                    values,
                    isValid,
                    touched,
                    errors,
                    setFieldValue,
                    setFieldTouched,
                    isSubmitting,
                }) => (
                    <ScrollView
                        style={{ flex: 1, width: '100%', height: height * 0.6 }}
                        contentContainerStyle={authStyles.inputScrollContainer}>
                        {touched.displayName && errors.displayName && <ErrorMessage message={errors.displayName} />}
                        <View style={ui.labelContainer}>
                            <RenderLabel
                                label="Institutions Name"
                                touched={touched.displayName}
                                error={Boolean(errors.displayName)}
                                value={values.displayName}
                            />
                            <TextInput
                                style={ui.input}
                                placeholderTextColor={'grey'}
                                placeholder="Full Name"
                                onChangeText={handleChange('displayName')}
                                onBlur={handleBlur('displayName')}
                                value={values.displayName}
                                editable={false}
                            />
                        </View>
                        {touched.eventTitle && errors.eventTitle && <ErrorMessage message={errors.eventTitle} />}
                        <View style={ui.labelContainer}>
                            <RenderLabel
                                label="Event Title"
                                touched={touched.eventTitle}
                                error={Boolean(errors.eventTitle)}
                                value={values.eventTitle}
                            />
                            <TextInput
                                style={ui.input}
                                placeholderTextColor={'grey'}
                                placeholder="Event Title"
                                onChangeText={handleChange('eventTitle')}
                                onBlur={handleBlur('eventTitle')}
                                value={values.eventTitle}
                            />
                        </View>
                        {touched.phone && errors.phone && <ErrorMessage message={errors.phone} />}
                        <View style={ui.labelContainer}>
                            <RenderLabel
                                label="Phone"
                                touched={touched.phone}
                                error={Boolean(errors.phone)}
                                value={values.phone}
                            />
                            <TextInput
                                style={ui.input}
                                placeholderTextColor={'grey'}
                                placeholder={usPhonePlaceholder}
                                keyboardType="phone-pad"
                                autoComplete="tel"
                                textContentType="telephoneNumber"
                                maxLength={17}
                                onChangeText={text => setFieldValue('phone', formatUSPhoneNumber(text))}
                                onBlur={handleBlur('phone')}
                                value={values.phone}
                            />
                        </View>
                        {touched.address && errors.address && <ErrorMessage message={errors.address} />}
                        <View style={ui.labelContainer}>
                            <RenderLabel
                                label="Address"
                                touched={touched.address}
                                error={Boolean(errors.address)}
                                value={values.address}
                            />
                            <TextInput
                                style={ui.input}
                                placeholderTextColor={'grey'}
                                placeholder="Enter address"
                                onChangeText={handleChange('address')}
                                onBlur={handleBlur('address')}
                                value={values.address}
                                multiline
                            />
                        </View>
                        {touched.timeOfEvent && errors.timeOfEvent && (
                            <ErrorMessage message={errors.timeOfEvent as string} />
                        )}
                        <DateAndTimePickerComponent
                            label="Time of Event"
                            dataValue={values.timeOfEvent}
                            formikFieldName="timeOfEvent"
                            setFieldValue={setFieldValue}
                        />
                        {touched.description && errors.description && <ErrorMessage message={errors.description} />}
                        <View style={ui.labelContainer}>
                            <RenderLabel
                                label="Description"
                                touched={touched.description}
                                error={Boolean(errors.description)}
                                value={values.description}
                            />
                            <TextInput
                                style={ui.input}
                                placeholderTextColor={'grey'}
                                placeholder="Enter description"
                                onChangeText={handleChange('description')}
                                onBlur={handleBlur('description')}
                                value={values.description}
                                multiline
                            />
                        </View>
                        {touched.district && errors.district && <ErrorMessage message={errors.district} />}
                        <View style={ui.labelContainer}>
                            <RenderLabel
                                label="State"
                                touched={touched.district}
                                error={Boolean(errors.district)}
                                value={values.district}
                            />
                            <Dropdown
                                style={[ui.input, { padding: 6 }, (touched.district as any) && ui.blueColor]}
                                placeholderStyle={ui.placeholderStyle}
                                selectedTextStyle={ui.selectedTextStyle}
                                inputSearchStyle={ui.inputSearchStyle}
                                iconStyle={ui.iconStyle}
                                itemTextStyle={ui.itemText}
                                data={districts}
                                search
                                maxHeight={300}
                                labelField="label"
                                valueField="value"
                                placeholder={'Select State'}
                                searchPlaceholder="Search..."
                                value={values.district}
                                onFocus={() => setFieldTouched('district', true)}
                                onBlur={() => setFieldTouched('district', false)}
                                onChange={item => {
                                    setFieldTouched('district', true);
                                    setFieldValue('district', item.value);
                                }}
                                renderLeftIcon={() => (
                                    <IconOcticons
                                        name="organization"
                                        color="#00f"
                                        size={15}
                                        style={{ paddingHorizontal: 10 }}
                                    />
                                )}
                            />
                        </View>
                        {touched.photoURL && errors.photoURL && <ErrorMessage message={errors.photoURL} />}
                        <View style={ui.labelContainer}>
                            <RenderLabel
                                label="Cover Picture"
                                touched={touched.photoURL}
                                error={Boolean(errors.photoURL)}
                                value={values.photoURL}
                            />

                            <TouchableOpacity
                                style={[styles.imageBox, { height: width > height ? height * 0.35 : height * 0.2 }]}
                                onBlur={handleBlur('photoURL')}
                                onPress={async () => {
                                    await uploadImage(
                                        'photoURL',
                                        'social-events',
                                        `${usersData.uid}/${values.eventsId}.jpg`,
                                        setFieldValue,
                                    );
                                }}>
                                {values.photoURL ? (
                                    <Image
                                        source={{
                                            uri: values.photoURL,
                                        }}
                                        resizeMode="contain"
                                        style={{
                                            height: '100%',
                                            width: '100%',
                                            borderRadius: 10,
                                        }}
                                    />
                                ) : (
                                    <IconAntDesign name="upload" color="#00f" size={40} />
                                )}
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity
                            onPress={handleSubmit}
                            // disabled={!isValid}
                            style={[styles.submit, { backgroundColor: isValid ? '#0671E0' : '#EEF5FC' }]}>
                            {isSubmitting ? (
                                <ActivityIndicator color={'#000'} />
                            ) : (
                                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>Save</Text>
                            )}
                        </TouchableOpacity>
                    </ScrollView>
                )}
            </Formik>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    imageContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        borderColor: '#fff',
        borderWidth: 1,
    },
    pencil: {
        position: 'absolute',
        right: -1,
        bottom: -3,
        backgroundColor: '#fff',
        borderRadius: 50,
        width: 30,
        height: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    image: {
        width: 70,
        height: 70,
        borderRadius: 50,
        resizeMode: 'cover',
    },
    container: {
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dropdownContainer: {
        backgroundColor: 'white',
        width: '100%',
        alignItems: 'center',
        marginTop: 10,
    },
    dropdown: {
        height: 50,
        borderColor: 'gray',
        borderWidth: 0.5,
        width: '100%',
        borderRadius: 8,
        paddingHorizontal: 8,
    },
    icon: {
        marginRight: 5,
    },
    placeholderStyle: {
        fontSize: 16,
    },
    selectedTextStyle: {
        fontSize: 16,
    },
    iconStyle: {
        width: 20,
        height: 20,
    },
    inputSearchStyle: {
        height: 40,
        fontSize: 16,
    },
    blueColor: {
        color: '#00f',
    },
    isBloodDonationSwitch: {
        width: '80%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    submit: {
        width: 100,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'flex-end',
        marginRight: 40,
        marginTop: 5,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#EEF5FC',
    },
    imageBox: {
        borderColor: '#0671E0',
        borderWidth: 1,
        backgroundColor: '#fff',
        width: '80%',
        marginBottom: 8,
        padding: 10,
        borderRadius: 7,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
