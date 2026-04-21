import React, { useContext, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Button,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    View,
    useColorScheme,
} from 'react-native';
import { signOutUsers } from '../../services';
import { UsersContext } from '../../hooks';
export const LoadingScreen = () => {
    const isDarkMode = useColorScheme() === 'dark';
    const [delay, setDelay] = useState(false);
    useEffect(() => {
        setTimeout(() => {
            setDelay(true);
        }, 10000);
    }, []);
    const { setValue } = useContext(UsersContext);
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar backgroundColor={'#fff'} barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <View
                style={{
                    width: 100,
                    height: 100,
                    backgroundColor: '#fff',
                    borderRadius: 50,
                    elevation: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                }}>
                <ActivityIndicator size={'large'} color={'#000'} />
            </View>
            <Text style={{ color: '#000', fontSize: 15, marginTop: 50 }}>Please wait...</Text>
            {delay && (
                <Button
                    title="Logout"
                    onPress={() => {
                        signOutUsers();
                        setValue(null);
                    }}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
