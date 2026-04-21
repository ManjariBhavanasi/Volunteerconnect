import React, { FC, useState } from 'react';
import { Text, View } from 'react-native';
import DatePicker from 'react-native-date-picker';
import { ui } from '../../styles';
import { RenderLabel } from '../general';
import moment from 'moment';
import IconFeather from 'react-native-vector-icons/Feather';
interface TimePickerComponentProps {
    label: string;
    dataValue: Date;
    formikFieldName: string;
    setFieldValue: (field: string, value: any, shouldValidate?: boolean | undefined) => void;
}
export const TimePickerComponent: FC<TimePickerComponentProps> = ({
    label,
    dataValue,
    formikFieldName,
    setFieldValue,
}) => {
    const [open, setOpen] = useState(false);
    return (
        <View style={{ width: '100%' }}>
            <View style={ui.labelContainer}>
                <RenderLabel label={label} touched={true} error={false} value={''} />
                <View style={[ui.input, { flexDirection: 'row', justifyContent: 'space-between' }]}>
                    <Text style={ui.time}>{moment(dataValue).format('h:mm:ss A')}</Text>
                    <IconFeather name="clock" color="#000" size={20} onPress={() => setOpen(true)} />
                </View>
            </View>
            <DatePicker
                modal
                open={open}
                date={dataValue}
                mode="time"
                onConfirm={newData => {
                    setOpen(false);
                    setFieldValue(formikFieldName, newData);
                }}
                onCancel={() => {
                    setOpen(false);
                }}
            />
        </View>
    );
};
