import { TextInput, View, Appearance } from 'react-native';
import React, { FC, useState } from 'react';
import { RenderLabel } from './render.label.component';
import { ui } from '../../styles';
import EntypoIcon from 'react-native-vector-icons/Entypo';

interface PasswordInputProps {
    touched: boolean | undefined;
    error: boolean | undefined;
    value: string;
    placeholder: string;
    onChangeText: any;
    onBlur: any;
    style?: any;
    hideLabel?: boolean;
}
export const PasswordInput: FC<PasswordInputProps> = ({
    touched,
    error,
    value,
    placeholder,
    onChangeText,
    onBlur,
    style,
    hideLabel,
}) => {
    const [showPassword, setShowPassword] = useState(true);
    const isDarkMode = Appearance.getColorScheme() === 'dark';
    const textColor = isDarkMode ? '#fff' : '#000';
    const iconColor = isDarkMode ? '#ccc' : '#000';

    return (
        <View style={hideLabel ? { width: '100%' } : [ui.labelContainer]}>
            {!hideLabel && <RenderLabel label={placeholder} touched={touched} error={Boolean(error)} value={value} />}
            <View
                style={[
                    ui.input,
                    {
                        height: 50,
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignContent: 'center',
                        alignItems: 'center',
                        backgroundColor: 'transparent',
                    },
                    style,
                ]}>
                <TextInput
                    style={{ width: '92%', padding: 8, height: 40, color: textColor }}
                    placeholder={placeholder}
                    placeholderTextColor={'#999'}
                    onChangeText={onChangeText}
                    onBlur={onBlur}
                    value={value}
                    secureTextEntry={showPassword}
                />
                <EntypoIcon
                    name={showPassword ? 'eye-with-line' : 'eye'}
                    color={iconColor}
                    size={20}
                    onPress={() => setShowPassword(d => !d)}
                />
            </View>
        </View>
    );
};
