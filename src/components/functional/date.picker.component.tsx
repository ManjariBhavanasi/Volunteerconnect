import React, { FC, useState } from 'react';
import { Text, View } from 'react-native';
import DatePicker from 'react-native-date-picker';
import { ui } from '../../styles';
import { RenderLabel } from '../general';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import moment from 'moment';
interface DatePickerComponentProps {
    label: string;
    dataValue: Date;
    formikFieldName: string;
    setFieldValue: (field: string, value: any, shouldValidate?: boolean | undefined) => void;
}
export const DatePickerComponent: FC<DatePickerComponentProps> = ({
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
                    <Text style={ui.time}>{moment(dataValue).format('MMMM Do YYYY')}</Text>
                    <EntypoIcon name="calendar" color="#000" size={20} onPress={() => setOpen(true)} />
                </View>
            </View>
            <DatePicker
                modal
                open={open}
                date={dataValue}
                mode="date"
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
