import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useContext, useState, useLayoutEffect } from 'react';
import * as yup from 'yup';
import { IndividualsData, IndividualProfileParamList } from '../../types';
import {
    View,
    StatusBar,
    useColorScheme,
    Text,
    StyleSheet,
    Image,
    TextInput,
    Switch,
    TouchableOpacity,
    ActivityIndicator,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import * as ImagePicker from 'react-native-image-picker';
import { Dropdown } from 'react-native-element-dropdown';
import FontistoIcon from 'react-native-vector-icons/Fontisto';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { UsersContext } from '../../hooks';
import { Formik } from 'formik';
import { authStyles, ui } from '../../styles';
import { DatePickerComponent, ErrorMessage } from '../../components';
import { bloodGroup, districts } from '../../res';
import { supabase } from '../../services/supabase';
import { decode } from 'base64-arraybuffer';
import { formatUSPhoneNumber, usPhonePlaceholder, usPhoneRegex } from '../../services';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type IndividualEditProfileProps = NativeStackScreenProps<IndividualProfileParamList, 'IndividualEditProfile'>;

const ValidationSchema = yup.object().shape({
    displayName: yup.string().required('Please enter your name').min(3).max(50),
    phone: yup
        .string()
        .trim()
        .required('Please enter your phone number')
        .matches(usPhoneRegex, 'Enter a valid U.S. phone number, e.g. (212) 555-1234'),
    bloodGroup: yup.string().required('Please select your blood group'),
    isBloodDonation: yup.boolean().required(),
    lastBloodDonationDate: yup.date().nullable(),
    address: yup.string().required('Please enter your address').min(3).max(100),
    district: yup.string().required('Please select your state'),
    pinCode: yup.string().required('Please enter your pin code').min(5).max(5),
});

export const IndividualEditProfileScreen: FC<IndividualEditProfileProps> = ({ navigation }) => {
    const { navigate, goBack } = navigation;
    const { value: usersData, setValue } = useContext(UsersContext) as {
        value: IndividualsData;
        setValue: (val: any) => void;
    };
    const isDarkMode = useColorScheme() === 'dark';
    const insets = useSafeAreaInsets();
    const [isUploading, setIsUploading] = useState(false);

    useLayoutEffect(() => {
        const parent = navigation.getParent();
        if (parent) {
            parent.setOptions({
                tabBarStyle: { display: 'none' },
            });
        }
        return () => {
            if (parent) {
                parent.setOptions({
                    tabBarStyle: {
                        position: 'absolute',
                        bottom: 20,
                        left: 20,
                        right: 20,
                        elevation: 5,
                        backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF',
                        borderRadius: 30,
                        height: 70,
                        borderTopWidth: 0,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.1,
                        shadowRadius: 10,
                    },
                });
            }
        };
    }, [navigation, isDarkMode]);

    const selectImage = async () => {
        const result = await ImagePicker.launchImageLibrary({
            mediaType: 'photo',
            includeBase64: true,
            quality: 0.8,
            maxWidth: 1000,
            maxHeight: 1000,
        });

        if (!result.didCancel && result.assets && result.assets[0].base64) {
            setIsUploading(true);
            try {
                const file = result.assets[0];
                const base64Str = file.base64 as string;
                const filePath = `${usersData.uid}/profile_${Date.now()}.jpg`;

                const { error: uploadError } = await supabase.storage
                    .from('avatars')
                    .upload(filePath, decode(base64Str), {
                        contentType: 'image/jpeg',
                        upsert: true,
                    });

                if (uploadError) {
                    console.error('Upload error:', uploadError);
                    setIsUploading(false);
                    return;
                }

                const {
                    data: { publicUrl },
                } = supabase.storage.from('avatars').getPublicUrl(filePath);

                const { error: updateError } = await supabase
                    .from('users')
                    .update({
                        profile: {
                            ...usersData.profile,
                            photoURL: publicUrl,
                        },
                    })
                    .eq('uid', usersData.uid);

                if (updateError) {
                    console.error('Update profile error:', updateError);
                } else {
                    // Update local context so the new photo reflects immediately
                    setValue({
                        ...usersData,
                        profile: {
                            ...usersData.profile,
                            photoURL: publicUrl,
                        },
                    });
                }
            } catch (e) {
                console.error('Exception in selectImage:', e);
            } finally {
                setIsUploading(false);
            }
        }
    };

    const formatDate = (date: any) => {
        if (!date) return new Date();
        // Handle Firebase timestamp if still present in legacy data
        if (date.seconds) return new Date(date.seconds * 1000);
        return new Date(date);
    };

    if (!usersData) return null;

    return (
        <View style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]}>
            <StatusBar
                backgroundColor={isDarkMode ? '#121212' : '#F8F9FA'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />

            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
                <TouchableOpacity onPress={() => goBack()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color={isDarkMode ? '#FFF' : '#333'} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>Edit Profile</Text>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {/* Profile Picture Section */}
                    <View style={styles.imageSection}>
                        <View style={[styles.imageWrapper, { borderColor: isDarkMode ? '#333' : '#E0E0E0' }]}>
                            {usersData?.profile?.photoURL ? (
                                <Image source={{ uri: usersData.profile.photoURL }} style={styles.image} />
                            ) : (
                                <View
                                    style={[
                                        styles.image,
                                        { backgroundColor: '#3A8B50', justifyContent: 'center', alignItems: 'center' },
                                    ]}>
                                    <Text style={{ fontSize: 32, color: '#FFF', fontWeight: 'bold' }}>
                                        {usersData?.profile?.displayName?.[0] || 'U'}
                                    </Text>
                                </View>
                            )}
                            {isUploading && (
                                <View style={styles.uploadOverlay}>
                                    <ActivityIndicator color="#FFF" />
                                </View>
                            )}
                        </View>
                        <TouchableOpacity style={styles.pencilButton} onPress={selectImage}>
                            <MaterialCommunityIcons name="camera" size={20} color="#FFF" />
                        </TouchableOpacity>
                    </View>

                    <Formik
                        enableReinitialize={true}
                        validationSchema={ValidationSchema}
                        initialValues={{
                            displayName: usersData?.profile?.displayName || '',
                            phone: usersData?.profile?.phone || '',
                            bloodGroup:
                                typeof usersData?.profile?.bloodGroup === 'object'
                                    ? (usersData?.profile?.bloodGroup as any).value
                                    : usersData?.profile?.bloodGroup || '',
                            isBloodDonation: usersData?.isBloodDonation || false,
                            address: usersData?.profile?.address || '',
                            district:
                                typeof usersData?.profile?.district === 'object'
                                    ? (usersData?.profile?.district as any).value
                                    : usersData?.profile?.district || '',
                            pinCode: usersData?.profile?.pinCode || '',
                            lastBloodDonationDate: formatDate(usersData?.profile?.lastBloodDonationDate),
                        }}
                        onSubmit={async ({ isBloodDonation, lastBloodDonationDate, ...profile }, { setSubmitting }) => {
                            try {
                                const updatedProfile = {
                                    ...usersData.profile,
                                    ...profile,
                                    lastBloodDonationDate: lastBloodDonationDate
                                        ? (lastBloodDonationDate as Date).toISOString()
                                        : null,
                                };
                                const { error } = await supabase
                                    .from('users')
                                    .update({
                                        isBloodDonation,
                                        profile: updatedProfile,
                                    })
                                    .eq('uid', usersData.uid);

                                if (error) {
                                    console.error('Update profile error:', error);
                                } else {
                                    // Optimistically update local context so edit screen pre-fills correctly
                                    setValue({
                                        ...usersData,
                                        isBloodDonation,
                                        profile: updatedProfile,
                                    });
                                    navigate('IndividualProfile');
                                }
                            } catch (e) {
                                console.error('Exception in onSubmit:', e);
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
                            <View style={styles.formContainer}>
                                {/* Input Group: Full Name */}
                                <View style={styles.inputGroup}>
                                    <Text style={[styles.label, { color: isDarkMode ? '#AAA' : '#666' }]}>
                                        Full Name
                                    </Text>
                                    <View
                                        style={[
                                            styles.inputWrapper,
                                            {
                                                backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF',
                                                borderColor:
                                                    touched.displayName && errors.displayName
                                                        ? '#F44336'
                                                        : isDarkMode
                                                        ? '#333'
                                                        : '#E0E0E0',
                                            },
                                        ]}>
                                        <MaterialCommunityIcons
                                            name="account"
                                            size={20}
                                            color="#3A8B50"
                                            style={styles.inputIcon}
                                        />
                                        <TextInput
                                            style={[styles.input, { color: isDarkMode ? '#FFF' : '#333' }]}
                                            placeholder="Enter your name"
                                            placeholderTextColor="#888"
                                            onChangeText={handleChange('displayName')}
                                            onBlur={handleBlur('displayName')}
                                            value={values.displayName}
                                        />
                                    </View>
                                    {touched.displayName && errors.displayName && (
                                        <Text style={styles.errorText}>{errors.displayName}</Text>
                                    )}
                                </View>

                                {/* Input Group: Phone */}
                                <View style={styles.inputGroup}>
                                    <Text style={[styles.label, { color: isDarkMode ? '#AAA' : '#666' }]}>
                                        Phone Number
                                    </Text>
                                    <View
                                        style={[
                                            styles.inputWrapper,
                                            {
                                                backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF',
                                                borderColor:
                                                    touched.phone && errors.phone
                                                        ? '#F44336'
                                                        : isDarkMode
                                                        ? '#333'
                                                        : '#E0E0E0',
                                            },
                                        ]}>
                                        <MaterialCommunityIcons
                                            name="phone"
                                            size={20}
                                            color="#3A8B50"
                                            style={styles.inputIcon}
                                        />
                                        <TextInput
                                            style={[styles.input, { color: isDarkMode ? '#FFF' : '#333' }]}
                                            placeholder={usPhonePlaceholder}
                                            placeholderTextColor="#888"
                                            keyboardType="phone-pad"
                                            autoComplete="tel"
                                            textContentType="telephoneNumber"
                                            maxLength={17}
                                            onChangeText={text => setFieldValue('phone', formatUSPhoneNumber(text))}
                                            onBlur={handleBlur('phone')}
                                            value={values.phone}
                                        />
                                    </View>
                                    {touched.phone && errors.phone && (
                                        <Text style={styles.errorText}>{errors.phone}</Text>
                                    )}
                                </View>

                                {/* Input Group: Address */}
                                <View style={styles.inputGroup}>
                                    <Text style={[styles.label, { color: isDarkMode ? '#AAA' : '#666' }]}>Address</Text>
                                    <View
                                        style={[
                                            styles.inputWrapper,
                                            {
                                                height: 100,
                                                alignItems: 'flex-start',
                                                paddingTop: 12,
                                                backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF',
                                                borderColor:
                                                    touched.address && errors.address
                                                        ? '#F44336'
                                                        : isDarkMode
                                                        ? '#333'
                                                        : '#E0E0E0',
                                            },
                                        ]}>
                                        <MaterialCommunityIcons
                                            name="map-marker"
                                            size={20}
                                            color="#3A8B50"
                                            style={styles.inputIcon}
                                        />
                                        <TextInput
                                            style={[
                                                styles.input,
                                                { color: isDarkMode ? '#FFF' : '#333', textAlignVertical: 'top' },
                                            ]}
                                            placeholder="Enter address"
                                            placeholderTextColor="#888"
                                            multiline
                                            onChangeText={handleChange('address')}
                                            onBlur={handleBlur('address')}
                                            value={values.address}
                                        />
                                    </View>
                                    {touched.address && errors.address && (
                                        <Text style={styles.errorText}>{errors.address}</Text>
                                    )}
                                </View>

                                <View style={styles.row}>
                                    {/* State Dropdown */}
                                    <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                                        <Text style={[styles.label, { color: isDarkMode ? '#AAA' : '#666' }]}>
                                            State
                                        </Text>
                                        <Dropdown
                                            style={[
                                                styles.dropdown,
                                                {
                                                    backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF',
                                                    borderColor: isDarkMode ? '#333' : '#E0E0E0',
                                                },
                                            ]}
                                            placeholderStyle={styles.dropdownPlaceholder}
                                            selectedTextStyle={[
                                                styles.dropdownSelected,
                                                { color: isDarkMode ? '#FFF' : '#333' },
                                            ]}
                                            itemTextStyle={{ color: isDarkMode ? '#FFF' : '#333' }}
                                            containerStyle={{ backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }}
                                            data={districts}
                                            search
                                            searchPlaceholder="Search state..."
                                            inputSearchStyle={{
                                                height: 40,
                                                fontSize: 14,
                                                color: isDarkMode ? '#FFF' : '#333',
                                                borderColor: isDarkMode ? '#333' : '#E0E0E0',
                                                borderRadius: 8,
                                            }}
                                            maxHeight={300}
                                            labelField="label"
                                            valueField="value"
                                            placeholder="State"
                                            value={values.district}
                                            onChange={item => setFieldValue('district', item.value)}
                                        />
                                    </View>

                                    {/* Pin Code */}
                                    <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                                        <Text style={[styles.label, { color: isDarkMode ? '#AAA' : '#666' }]}>
                                            Pin Code
                                        </Text>
                                        <View
                                            style={[
                                                styles.inputWrapper,
                                                {
                                                    backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF',
                                                    borderColor:
                                                        touched.pinCode && errors.pinCode
                                                            ? '#F44336'
                                                            : isDarkMode
                                                            ? '#333'
                                                            : '#E0E0E0',
                                                },
                                            ]}>
                                            <TextInput
                                                style={[
                                                    styles.input,
                                                    { color: isDarkMode ? '#FFF' : '#333', paddingLeft: 12 },
                                                ]}
                                                placeholder="Code"
                                                placeholderTextColor="#888"
                                                keyboardType="number-pad"
                                                maxLength={5}
                                                onChangeText={handleChange('pinCode')}
                                                onBlur={handleBlur('pinCode')}
                                                value={values.pinCode}
                                            />
                                        </View>
                                    </View>
                                </View>

                                {/* Blood Group */}
                                <View style={styles.inputGroup}>
                                    <Text style={[styles.label, { color: isDarkMode ? '#AAA' : '#666' }]}>
                                        Blood Group
                                    </Text>
                                    <Dropdown
                                        style={[
                                            styles.dropdown,
                                            {
                                                backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF',
                                                borderColor: isDarkMode ? '#333' : '#E0E0E0',
                                            },
                                        ]}
                                        placeholderStyle={styles.dropdownPlaceholder}
                                        selectedTextStyle={[
                                            styles.dropdownSelected,
                                            { color: isDarkMode ? '#FFF' : '#333' },
                                        ]}
                                        itemTextStyle={{ color: isDarkMode ? '#FFF' : '#333' }}
                                        containerStyle={{ backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }}
                                        data={bloodGroup}
                                        maxHeight={300}
                                        labelField="label"
                                        valueField="value"
                                        placeholder="Select blood group"
                                        value={values.bloodGroup}
                                        onChange={item => setFieldValue('bloodGroup', item.value)}
                                        renderLeftIcon={() => (
                                            <FontistoIcon
                                                name="blood-drop"
                                                color="#F44336"
                                                size={16}
                                                style={{ marginRight: 10, marginLeft: 5 }}
                                            />
                                        )}
                                    />
                                </View>

                                {/* Blood Donation Switch */}
                                <View style={[styles.switchCard, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFF' }]}>
                                    <View style={styles.switchInfo}>
                                        <Text style={[styles.switchTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>
                                            Available for Blood Donation
                                        </Text>
                                        <Text style={[styles.switchSubtitle, { color: isDarkMode ? '#AAA' : '#888' }]}>
                                            Your contact will be visible to seekers
                                        </Text>
                                    </View>
                                    <Switch
                                        value={values.isBloodDonation}
                                        onValueChange={val => setFieldValue('isBloodDonation', val)}
                                        trackColor={{ false: '#767577', true: '#3A8B50' }}
                                        thumbColor={values.isBloodDonation ? '#FFF' : '#f4f3f4'}
                                    />
                                </View>

                                {values.isBloodDonation && (
                                    <DatePickerComponent
                                        label="Last Blood Donation Date"
                                        dataValue={values.lastBloodDonationDate}
                                        formikFieldName="lastBloodDonationDate"
                                        setFieldValue={setFieldValue}
                                    />
                                )}

                                {/* Submit Button */}
                                <TouchableOpacity
                                    onPress={() => handleSubmit()}
                                    disabled={!isValid || isSubmitting}
                                    style={[
                                        styles.saveButton,
                                        { backgroundColor: isValid ? '#3A8B50' : '#888', opacity: isValid ? 1 : 0.6 },
                                    ]}>
                                    {isSubmitting ? (
                                        <ActivityIndicator color="#FFF" />
                                    ) : (
                                        <Text style={styles.saveButtonText}>Save Profile Changes</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        )}
                    </Formik>

                    {/* Space for Keyboard */}
                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    backButton: {
        padding: 8,
        marginRight: 8,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    scrollContent: {
        paddingHorizontal: 20,
    },
    imageSection: {
        alignItems: 'center',
        marginVertical: 24,
    },
    imageWrapper: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 4,
        padding: 4,
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
        borderRadius: 55,
        overflow: 'hidden',
    },
    uploadOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pencilButton: {
        position: 'absolute',
        bottom: 0,
        right: '35%',
        backgroundColor: '#3A8B50',
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#FFF',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    formContainer: {
        marginTop: 8,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 54,
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 16,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        height: '100%',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    dropdown: {
        height: 54,
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 16,
    },
    dropdownPlaceholder: {
        fontSize: 16,
        color: '#888',
    },
    dropdownSelected: {
        fontSize: 16,
    },
    switchCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    switchInfo: {
        flex: 1,
        marginRight: 16,
    },
    switchTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    switchSubtitle: {
        fontSize: 12,
    },
    saveButton: {
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        elevation: 4,
        shadowColor: '#3A8B50',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    saveButtonText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    errorText: {
        color: '#F44336',
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4,
    },
});
