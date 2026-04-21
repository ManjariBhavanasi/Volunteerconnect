import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import React, { FC } from 'react';
interface EventButtonsComponentsProps {
    title: string;
    onPress: () => void;
    Icon: () => JSX.Element;
}
export const EventButtonsComponents: FC<EventButtonsComponentsProps> = ({ title, onPress, Icon }) => {
    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <Icon />
            <Text style={styles.title}>{title}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f2f2f2',
        padding: 8,
        borderRadius: 10,
        minHeight: 140,
        minWidth: '41%',
        margin: 1,
        marginTop: 10,
    },
    title: {
        fontSize: 15,
        color: '#000',
        fontWeight: 'bold',
        paddingTop: 5,
    },
});
