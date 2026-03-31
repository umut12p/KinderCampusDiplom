import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, useColorScheme } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'expo-router';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { Colors } from '../../constants/Colors';

import GoogleIcon from '../../assets/icons/signInProviderIcons/google.svg';
import FacebookIcon from '../../assets/icons/signInProviderIcons/facebook.svg';
import XIcon from '../../assets/icons/signInProviderIcons/x.svg';
import { useSettings } from '@/context/SettingsContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const router = useRouter();
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const formHeight = useSharedValue(0);
    const formOpacity = useSharedValue(0);
    const formMarginTop = useSharedValue(-15);

    const fpHeight = useSharedValue(20);
    const fpOpacity = useSharedValue(1);

    useEffect(() => {
        const config = { duration: 300, easing: Easing.bezier(0.25, 0.1, 0.25, 1) };

        formHeight.value = withTiming(isSignUp ? 50 : 0, config);
        formOpacity.value = withTiming(isSignUp ? 1 : 0, config);
        formMarginTop.value = withTiming(-15, config);

        fpHeight.value = withTiming(isSignUp ? 0 : 20, config);
        fpOpacity.value = withTiming(isSignUp ? 0 : 1, config);
    }, [isSignUp]);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            height: formHeight.value,
            opacity: formOpacity.value,
            marginTop: formMarginTop.value,
            overflow: 'hidden',
        };
    });

    const fpAnimatedStyle = useAnimatedStyle(() => {
        return {
            height: fpHeight.value,
            opacity: fpOpacity.value,
            overflow: 'hidden',
        }
    });

    async function signInWithEmail() {
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password,
        });

        if (error) {
            Alert.alert('Error', error.message);
        } else {
            router.back();
        }
        setLoading(false);
    }

    const toggleSignUp = () => {
        setIsSignUp(!isSignUp);
    };

    async function signUpWithEmail() {
        setLoading(true);
        const { error } = await supabase.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    display_name: username,
                },
            },
        });

        if (error) {
            Alert.alert('Error', error.message);
        } else {
            Alert.alert('Success', 'Please check your inbox for email verification!', [{ text: 'OK', onPress: () => router.back() }]);
        }
        setLoading(false);
    }

    const signInWithProvider = (provider: string) => {
        Alert.alert('Coming Soon', `${provider} login is not implemented yet.`);
    };


    const forgotPassword = () => {
        router.push('/auth/forgotPassword');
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
            <Text style={[styles.header, { color: Colors[theme].text }]}>{isSignUp ? 'Registrieren' : 'Willkommen zurück'}</Text>

            <View style={styles.form}>
                <TextInput
                    style={inputStyle}
                    onChangeText={setEmail}
                    value={email}
                    placeholder="Email"
                    placeholderTextColor={Colors[theme].placeholder}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />
                <TextInput
                    style={inputStyle}
                    onChangeText={setPassword}
                    value={password}
                    placeholder="Passwort"
                    placeholderTextColor={Colors[theme].placeholder}
                    secureTextEntry={true}
                    autoCapitalize="none"
                />

                <Animated.View style={fpAnimatedStyle}>
                    <TouchableOpacity
                        style={[styles.switchMethod, { height: '100%', justifyContent: 'center' }]}
                        onPress={forgotPassword}
                    >
                        <Text style={styles.switchMethodText}>Passwort vergessen?</Text>
                    </TouchableOpacity>
                </Animated.View>

                <Animated.View style={animatedStyle} pointerEvents={isSignUp ? 'auto' : 'none'}>
                    <TextInput
                        style={inputStyle}
                        onChangeText={setUsername}
                        value={username}
                        placeholder="Anzeigename"
                        placeholderTextColor={Colors[theme].placeholder}
                        autoCapitalize="none"
                    />
                </Animated.View>
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={isSignUp ? signUpWithEmail : signInWithEmail}
                        disabled={loading}
                    >
                        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryButtonText}>{isSignUp ? 'Registrieren' : 'Anmelden'}</Text>}
                    </TouchableOpacity>
                </View>
                <TouchableOpacity
                    style={styles.switchMethod}
                    onPress={toggleSignUp}
                    disabled={loading}
                >
                    <Text style={styles.switchMethodText}>zu {isSignUp ? 'Anmelden' : 'Registrieren'} wechseln</Text>
                </TouchableOpacity>
                <View style={styles.divider}>
                    <View style={[styles.line, { backgroundColor: Colors[theme].separator }]} />
                    <Text style={styles.orText}>ODER</Text>
                    <View style={[styles.line, { backgroundColor: Colors[theme].separator }]} />
                </View>

                <View style={styles.providerContainer}>
                    <TouchableOpacity
                        style={[
                            styles.button,
                            styles.providerButton,
                            {
                                backgroundColor: Colors[theme].inputBackground, // distinct from page background
                                borderColor: Colors[theme].inputBorder,
                            }
                        ]}
                        onPress={() => signInWithProvider('Google')}
                    >
                        <GoogleIcon width={24} height={24} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            styles.button,
                            styles.providerButton,
                            {
                                backgroundColor: Colors[theme].inputBackground,
                                borderColor: Colors[theme].inputBorder,
                            }
                        ]}
                        onPress={() => signInWithProvider('Facebook')}
                    >
                        <FacebookIcon width={24} height={24} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            styles.button,
                            styles.providerButton,
                            {
                                backgroundColor: Colors[theme].inputBackground,
                                borderColor: Colors[theme].inputBorder,
                            }
                        ]}
                        onPress={() => signInWithProvider('X/Twitter')}
                    >
                        <XIcon width={24} height={24} color={Colors[theme].text} />
                    </TouchableOpacity>
                </View>
            </View>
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
        fontSize: 28,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 40,
        textAlign: 'center',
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
    buttonContainer: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 10,
    },
    button: {
        flex: 1,
        height: 50,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryButton: {
        backgroundColor: '#007AFF',
    },
    primaryButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
    secondaryButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#007AFF',
    },
    switchMethod: {
        alignItems: 'center',
    },
    switchMethodText: {
        color: '#0059b9',
        fontWeight: '600',
        fontSize: 16,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
    },
    line: {
        flex: 1,
        height: 1,
    },
    orText: {
        marginHorizontal: 10,
        color: '#888',
        fontSize: 14,
    },
    providerContainer: {
        gap: 10,
        minHeight: 0,
        flexDirection: 'row',
    },
    providerButton: {
        borderWidth: 1,
        minHeight: 40,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    providerButtonText: {
        color: '#333',
        fontWeight: '600',
        fontSize: 16,
    },
});
