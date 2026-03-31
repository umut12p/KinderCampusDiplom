import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, useColorScheme } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useSettings } from '@/context/SettingsContext';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState<'request' | 'verify' | 'reset'>('request');
    const router = useRouter();
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const inputRefs = useRef<Array<TextInput | null>>([]);

    async function handleRequestReset() {
        if (!email) {
            Alert.alert('Fehler', 'Bitte geben Sie Ihre E-Mail-Adresse ein.');
            return;
        }
        setLoading(true);
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        setLoading(false);

        if (error) {
            Alert.alert('Fehler', error.message);
        } else {
            setStep('verify');
            Alert.alert('Code gesendet', 'Bitte überprüfen Sie Ihre E-Mails für den 6-stelligen Code.');
        }
    }

    async function handleVerifyToken() {
        const token = otp.join('');
        if (token.length !== 6) {
            Alert.alert('Fehler', 'Bitte geben Sie den vollständigen 6-stelligen Code ein.');
            return;
        }
        setLoading(true);

        const { error } = await supabase.auth.verifyOtp({
            email,
            token,
            type: 'recovery',
        });

        setLoading(false);

        if (error) {
            Alert.alert('Fehler', 'Der Code ist ungültig oder abgelaufen.');
        } else {
            setStep('reset');
        }
    }

    async function handleResetPassword() {
        if (!newPassword) {
            Alert.alert('Fehler', 'Bitte geben Sie ein neues Passwort ein.');
            return;
        }
        setLoading(true);

        const { error } = await supabase.auth.updateUser({
            password: newPassword,
        });

        setLoading(false);

        if (error) {
            Alert.alert('Fehler', error.message);
        } else {
            Alert.alert('Erfolg', 'Ihr Passwort wurde erfolgreich zurückgesetzt.', [
                { text: 'Zum Login', onPress: () => router.back() }
            ]);
        }
    }

    const handleOtpChange = (text: string, index: number) => {
        const newOtp = [...otp];

        if (text.length > 1) {
            const pastedChars = text.slice(0, 6 - index).split('');
            pastedChars.forEach((char, i) => {
                newOtp[index + i] = char;
            });
            setOtp(newOtp);

            const nextIndex = Math.min(index + pastedChars.length - 1, 5);
            inputRefs.current[nextIndex]?.focus();
        } else {
            newOtp[index] = text;
            setOtp(newOtp);

            if (text && index < 5) {
                inputRefs.current[index + 1]?.focus();
            }
        }
    };

    const handleOtpKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const inputStyle = [
        styles.input,
        {
            backgroundColor: Colors[theme].inputBackground,
            borderColor: Colors[theme].inputBorder,
            color: Colors[theme].text
        }
    ];

    return (
        <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
            <Text style={[styles.header, { color: Colors[theme].text }]}>Passwort zurücksetzen</Text>

            {step === 'request' && (
                <View style={styles.form}>
                    <Text style={[styles.description, { color: Colors[theme].text }]}>
                        Geben Sie Ihre E-Mail-Adresse ein. Wir senden Ihnen einen 6-stelligen Code.
                    </Text>
                    <TextInput
                        style={inputStyle}
                        onChangeText={setEmail}
                        value={email}
                        placeholder="E-Mail"
                        placeholderTextColor={Colors[theme].placeholder}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />
                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={handleRequestReset}
                        disabled={loading}
                    >
                        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryButtonText}>Code anfordern</Text>}
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <Text style={styles.backButtonText}>Zurück zum Login</Text>
                    </TouchableOpacity>
                </View>
            )}

            {step === 'verify' && (
                <View style={styles.form}>
                    <Text style={[styles.description, { color: Colors[theme].text }]}>
                        Bitte geben Sie den 6-stelligen Code ein, den wir Ihnen gesendet haben.
                    </Text>
                    <View style={styles.otpContainer}>
                        {otp.map((digit, index) => (
                            <TextInput
                                key={index}
                                ref={(ref) => { inputRefs.current[index] = ref; }}
                                style={[
                                    styles.otpInput,
                                    {
                                        backgroundColor: Colors[theme].inputBackground,
                                        borderColor: Colors[theme].inputBorder,
                                        color: Colors[theme].text
                                    }
                                ]}
                                value={digit}
                                onChangeText={(text) => handleOtpChange(text, index)}
                                onKeyPress={(e) => handleOtpKeyPress(e, index)}
                                keyboardType="number-pad"
                                selectTextOnFocus
                            />
                        ))}
                    </View>
                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={handleVerifyToken}
                        disabled={loading}
                    >
                        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryButtonText}>Code bestätigen</Text>}
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => setStep('request')}
                    >
                        <Text style={styles.backButtonText}>E-Mail ändern</Text>
                    </TouchableOpacity>
                </View>
            )}

            {step === 'reset' && (
                <View style={styles.form}>
                    <Text style={[styles.description, { color: Colors[theme].text }]}>
                        Bitte geben Sie Ihr neues Passwort ein.
                    </Text>
                    <TextInput
                        style={inputStyle}
                        onChangeText={setNewPassword}
                        value={newPassword}
                        placeholder="Neues Passwort"
                        placeholderTextColor={Colors[theme].placeholder}
                        secureTextEntry={true}
                        autoCapitalize="none"
                    />
                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={handleResetPassword}
                        disabled={loading}
                    >
                        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryButtonText}>Passwort speichern</Text>}
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        justifyContent: 'flex-start',
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 40,
        marginBottom: 20,
        textAlign: 'center',
    },
    description: {
        fontSize: 14,
        marginBottom: 20,
        textAlign: 'center',
        lineHeight: 20,
    },
    form: {
        gap: 15,
    },
    input: {
        height: 50,
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 15,
        fontSize: 16,
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    otpInput: {
        width: 45,
        height: 50,
        borderWidth: 1,
        borderRadius: 8,
        textAlign: 'center',
        fontSize: 20,
        fontWeight: 'bold',
    },
    button: {
        height: 50,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    primaryButton: {
        backgroundColor: '#007AFF',
    },
    primaryButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
    backButton: {
        alignItems: 'center',
    },
    backButtonText: {
        color: '#0059b9',
        fontWeight: '600',
        fontSize: 16,
    },
});