import { StyleSheet } from 'react-native';

export const authStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    topContainer: {
        // flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        paddingVertical: 10,
        gap: 5,
    },
    topContainerBox: {
        borderWidth: 2,
        padding: 8,
        borderRadius: 10,
        marginTop: 6,
        color: '#000',
    },
    activeContainer: {
        color: '#fff',
    },
    inputContainer: {
        width: '90%',
        backgroundColor: 'rgba(255, 255, 255, 1)',
        elevation: 10,
        paddingVertical: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
    },
    inputScrollContainer: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
