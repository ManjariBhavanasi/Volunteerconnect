import React, { FC, useState } from 'react';
import { Text, View } from 'react-native';
import DatePicker from 'react-native-date-picker';
import { ui } from '../../styles';
import { RenderLabel } from '../general';
import IconEntypo from 'react-native-vector-icons/Entypo';
import IconFeather from 'react-native-vector-icons/Feather';
import moment from 'moment';
interface DateAndTimePickerComponentProps {
    label: string;
    dataValue: Date;
    formikFieldName: string;
    setFieldValue: (field: string, value: any, shouldValidate?: boolean | undefined) => void;
}
export const DateAndTimePickerComponent: FC<DateAndTimePickerComponentProps> = ({
    label,
    dataValue,
    formikFieldName,
    setFieldValue,
}) => {
    const [mode, setMode] = useState<'time' | 'date' | 'datetime' | undefined>('time');
    const [open, setOpen] = useState(false);
    return (
        <View style={{ width: '100%' }}>
            <View style={ui.labelContainer}>
                <RenderLabel label={label} touched={true} error={false} value={''} />
                <View style={[ui.input, { flexDirection: 'row', justifyContent: 'space-between' }]}>
                    <Text style={ui.time}>{moment(dataValue).format('MMMM Do YYYY h:mm:ss A')}</Text>
                    <View style={{ flexDirection: 'row' }}>
                        <IconFeather
                            name="clock"
                            color="#000"
                            size={20}
                            onPress={() => {
                                setMode('time');
                                setOpen(true);
                            }}
                        />
                        <IconEntypo
                            name="calendar"
                            color="#000"
                            size={20}
                            onPress={() => {
                                setMode('date');
                                setOpen(true);
                            }}
                            style={{ marginLeft: 10 }}
                        />
                    </View>
                </View>
            </View>
            <DatePicker
                modal
                open={open}
                date={dataValue}
                mode={mode}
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
