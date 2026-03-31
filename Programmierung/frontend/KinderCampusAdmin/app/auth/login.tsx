import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    useColorScheme,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { AdminInput } from '../../components/AdminInput';
import { AdminButton } from '../../components/AdminButton';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const { signIn } = useAuth();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async () => {
        if (!email || !password) {
            setError('Bitte E-Mail und Passwort eingeben');
            return;
        }

        setLoading(true);
        setError(null);

        const result = await signIn(email, password);

        if (result.error) {
            setError(result.error);
            setLoading(false);
        } else {
            router.replace('/(tabs)');
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: Colors[theme].background }]}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.header}>
                    <View style={[styles.iconContainer, { backgroundColor: Colors[theme].secondary }]}>
                        <Ionicons name="shield-checkmark" size={48} color="#fff" />
                    </View>
                    <Text style={[styles.title, { color: Colors[theme].text }]}>
                        KinderCampus Admin
                    </Text>
                    <Text style={[styles.subtitle, { color: Colors[theme].placeholder }]}>
                        Melde dich mit deinem Admin-Account an
                    </Text>
                </View>

                <View style={styles.form}>
                    <AdminInput
                        label="E-Mail"
                        placeholder="admin@kindercampus.de"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <AdminInput
                        label="Passwort"
                        placeholder="••••••••"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    {error && (
                        <View style={[styles.errorContainer, { backgroundColor: Colors[theme].danger + '20' }]}>
                            <Ionicons name="alert-circle" size={20} color={Colors[theme].danger} />
                            <Text style={[styles.errorText, { color: Colors[theme].danger }]}>
                                {error}
                            </Text>
                        </View>
                    )}

                    <AdminButton
                        title="Anmelden"
                        onPress={handleLogin}
                        loading={loading}
                        style={styles.loginButton}
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
    },
    form: {
        width: '100%',
        maxWidth: 400,
        alignSelf: 'center',
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 10,
        marginBottom: 16,
        gap: 8,
    },
    errorText: {
        fontSize: 14,
        flex: 1,
    },
    loginButton: {
        marginTop: 8,
    },
});
