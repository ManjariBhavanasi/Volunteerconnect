import React, { FC } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { uploadImage } from '../../services';
import { IMessage, Send, SendProps } from 'react-native-gifted-chat';
import cuid from 'cuid';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

interface RenderSendProps {
    chatId: string;
    setChatId: React.Dispatch<React.SetStateAction<string>>;
    usersId: string;
    sendProps: SendProps<IMessage>;
    setImage: React.Dispatch<React.SetStateAction<string>>;
    setIsImageUploading: React.Dispatch<React.SetStateAction<boolean>>;
}
export const RenderSend: FC<RenderSendProps> = ({
    usersId,
    chatId,
    sendProps,
    setImage,
    setIsImageUploading,
    setChatId,
}) => {
    return (
        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
            <TouchableOpacity
                style={{ justifyContent: 'center', padding: 6 }}
                onPress={async () => {
                    setIsImageUploading(true);
                    const newChatId = cuid();
                    setChatId(newChatId);
                    const url = await uploadImage('', 'chat-images', `${usersId}/${newChatId}.jpg`, (_, value) => {
                        setImage(value);
                    });
                    if (url) {
                        setIsImageUploading(true);
                    } else {
                        setIsImageUploading(false);
                    }
                }}>
                <FontAwesome name="paperclip" color="#000" size={28} />
            </TouchableOpacity>
            <Send {...sendProps}>
                <View
                    style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100%',
                        padding: 6,
                    }}>
                    <FontAwesome name="send" color="#000" size={20} />
                </View>
            </Send>
        </View>
    );
};
