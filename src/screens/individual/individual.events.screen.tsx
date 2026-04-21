import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { FC, useState, useEffect } from 'react';
import {
    SafeAreaView,
    StatusBar,
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Appearance,
} from 'react-native';
import { IndividualHomeStackParamList } from '../../types';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type IndividualEventsProps = NativeStackScreenProps<IndividualHomeStackParamList, 'IndividualEvents'>;

export const IndividualEventsScreen: FC<IndividualEventsProps> = ({ navigation: { navigate, goBack } }) => {
    const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');

    useEffect(() => {
        const appearanceListener = Appearance.addChangeListener(({ colorScheme }) => {
            setIsDarkMode(colorScheme === 'dark');
        });
        return () => appearanceListener.remove();
    }, []);

    const CategoryCard = ({
        title,
        subtitle,
        onPress,
        iconName,
        IconType,
    }: {
        title: string;
        subtitle: string;
        iconName: string;
        IconType: any;
        onPress: () => void;
    }) => (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF' }]}
            onPress={onPress}
            activeOpacity={0.7}>
            <View style={styles.cardContent}>
                <View style={styles.iconContainer}>
                    <IconType name={iconName} size={28} color="#3A8B50" />
                </View>
                <View style={styles.textContainer}>
                    <Text style={[styles.cardTitle, { color: isDarkMode ? '#FFFFFF' : '#333333' }]}>{title}</Text>
                    <Text style={[styles.cardSubtitle, { color: isDarkMode ? '#AAAAAA' : '#666666' }]}>{subtitle}</Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color={isDarkMode ? '#666' : '#CCC'} />
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]}>
            <StatusBar
                backgroundColor={isDarkMode ? '#121212' : '#FFFFFF'}
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />

            {/* Custom Header */}
            <View style={[styles.header, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
                <TouchableOpacity onPress={() => goBack()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color={isDarkMode ? '#FFF' : '#333'} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#333' }]}>My Joined Events</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={[styles.sectionTitle, { color: isDarkMode ? '#AAA' : '#666' }]}>Categories</Text>

                <CategoryCard
                    title="Social Events"
                    subtitle="Manage your joined social gatherings"
                    IconType={MaterialIcons}
                    iconName="event-available"
                    onPress={() => navigate('IndividualJoinedSocialEvents')}
                />

                <CategoryCard
                    title="Financial Requests"
                    subtitle="Track your supported financial causes"
                    IconType={FontAwesome}
                    iconName="bank"
                    onPress={() => navigate('IndividualJoinedFinancialRequest')}
                />

                <CategoryCard
                    title="Professional Requests"
                    subtitle="View your joined professional tasks"
                    IconType={MaterialCommunityIcons}
                    iconName="certificate"
                    onPress={() => navigate('IndividualJoinedProfessionalRequest')}
                />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    backButton: {
        padding: 5,
        marginRight: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    scrollContent: {
        padding: 20,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 20,
    },
    card: {
        borderRadius: 16,
        marginBottom: 16,
        padding: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    cardContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 12,
        backgroundColor: '#E8F5E9',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    textContainer: {
        flex: 1,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    cardSubtitle: {
        fontSize: 13,
    },
});
