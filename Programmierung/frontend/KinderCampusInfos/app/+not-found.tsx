import { View, StyleSheet, Text } from 'react-native';
import { Link, Stack, useRouter } from 'expo-router';

export default function NotFoundScreen() {
    const router = useRouter();
    return (
        <>
            <Stack.Screen options={{ headerBackButtonDisplayMode: "minimal", title: 'Oops! Not Found' }} />
            <View style={styles.container}>
                <Text onPress={() => router.back()} style={styles.button}>
                    Go back!
                </Text>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#25292e',
        justifyContent: 'center',
        alignItems: 'center',
    },

    button: {
        fontSize: 20,
        textDecorationLine: 'underline',
        color: '#fff',
    },
});
