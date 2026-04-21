import { StyleSheet } from 'react-native';

export const event_ui = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    card: {
        marginTop: 3,
        height: 220,
        borderRadius: 10,
        backgroundColor: '#fff',
        elevation: 10,
    },
    image: {
        height: '100%',
        width: '100%',
        borderRadius: 10,
        // borderTopLeftRadius: 10, borderTopRightRadius: 10
    },
    overlay: {
        position: 'absolute',
        height: 175,
        width: '80%',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        top: 30,
        left: 20,
        borderRadius: 20,
        padding: 10,
    },
    btntext: { color: '#000', fontSize: 12, marginLeft: 5, fontWeight: '500' },
    floatbtn: {
        position: 'absolute',
        paddingHorizontal: 20,
        height: 50,
        backgroundColor: '#000',
        elevation: 10,
        borderRadius: 50,
        right: 20,
        bottom: 30,
        zIndex: 100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: { color: '#fff', width: 80, textTransform: 'capitalize' },
    event_title: {
        color: '#fff',
        width: 150,
        fontSize: 20,
        fontWeight: '700',
    },
});
