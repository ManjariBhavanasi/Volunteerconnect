import { FirebaseStorageTypes } from '@react-native-firebase/storage';
import * as ImagePicker from 'react-native-image-picker';

export const uploadChatImage = async (ref: FirebaseStorageTypes.Reference) => {
    const result = await ImagePicker.launchImageLibrary({
        mediaType: 'photo',
    });
    if (!result.didCancel) {
        if (result.assets) {
            //@ts-ignore
            await ref.putFile(result.assets[0].uri);
            const url = await ref.getDownloadURL();
            console.log('file uploaded');
            return url;
        }
        return null;
    }
    return null;
};
