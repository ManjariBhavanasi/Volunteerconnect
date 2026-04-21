import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { ui } from '../../styles';
interface RenderLabelProps {
    label: string;
    touched: boolean | undefined;
    error: boolean | undefined;
    value: string;
}
export const RenderLabel = ({ label, value, touched, error }: RenderLabelProps) => {
    if (touched && error) {
        return <Text style={[styles.label, error && (value as any) && ui.redColor]}>{label}</Text>;
    }
    if (touched || value) {
        return <Text style={[styles.label, (touched || (value as any)) && ui.blueColor]}>{label}</Text>;
    }
    return <Text style={[styles.label]}>{label}</Text>;
};

const styles = StyleSheet.create({
    label: {
        position: 'absolute',
        backgroundColor: 'white',
        // backgroundColor: 'transparent',
        left: 52,
        top: -8,
        color: '#000',
        zIndex: 999,
        paddingHorizontal: 4,
        fontSize: 12,
    },
});
