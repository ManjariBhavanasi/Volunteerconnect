import * as ImagePicker from 'react-native-image-picker';
import { supabase } from '../supabase';
import { decode } from 'base64-arraybuffer';

export const uploadImage = async (
    field: string,
    bucket: string,
    path: string,
    setFieldValue: (field: string, value: any, shouldValidate?: boolean | undefined) => void,
) => {
    const result = await ImagePicker.launchImageLibrary({
        mediaType: 'photo',
        includeBase64: true,
        quality: 0.8,
        maxWidth: 1000,
        maxHeight: 1000,
    });

    if (!result.didCancel && result.assets && result.assets[0].base64 && result.assets[0].uri) {
        const file = result.assets[0];
        setFieldValue(field, file.uri);

        try {
            const { error } = await supabase.storage.from(bucket).upload(path, decode(file.base64 as string), {
                contentType: file.type || 'image/jpeg',
                upsert: true,
            });

            if (error) {
                console.error('Upload error:', error);
                setFieldValue(field, '');
                return '';
            }

            const {
                data: { publicUrl },
            } = supabase.storage.from(bucket).getPublicUrl(path);

            const cacheBusterUrl = `${publicUrl}?t=${Date.now()}`;
            setFieldValue(field, cacheBusterUrl);
            console.log('file uploaded to Supabase:', cacheBusterUrl);
            return cacheBusterUrl;
        } catch (e) {
            console.error('Upload exception:', e);
            setFieldValue(field, '');
            return '';
        }
    }
    setFieldValue(field, '');
    return '';
};
