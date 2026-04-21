import { StyleSheet, Text, View } from 'react-native';
import React, { FC } from 'react';
interface ErrorMessageProps {
    message: string;
}
export const ErrorMessage: FC<ErrorMessageProps> = ({ message }) => {
    return (
        <View style={{ alignItems: 'flex-start', width: '100%', paddingHorizontal: '10%' }}>
            <Text style={styles.text}>{message}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    text: {
        fontSize: 15,
        color: '#f00',
    },
});
