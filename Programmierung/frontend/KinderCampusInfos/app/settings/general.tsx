import React from 'react';
import { View, Switch, StyleSheet, useColorScheme, Text, Platform, ActionSheetIOS, Alert } from 'react-native';
import { Colors } from '../../constants/Colors';
import { useSettings } from '../../context/SettingsContext';
import { SettingsItem } from '../../components/SettingsItem';

export default function GeneralSettings() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
    const { hapticsEnabled, toggleHaptics, switchTheme, theme: currentTheme } = useSettings();
    const themeParams = Colors[theme];

    const handleThemePress = () => {
        if (Platform.OS === 'ios') {
            ActionSheetIOS.showActionSheetWithOptions(
                {
                    options: ['System', 'Hell', 'Dunkel', 'Abbrechen'],
                    cancelButtonIndex: 3,
                    userInterfaceStyle: theme,
                },
                (buttonIndex: number) => {
                    if (buttonIndex === 0) switchTheme('system');
                    if (buttonIndex === 1) switchTheme('light');
                    if (buttonIndex === 2) switchTheme('dark');
                }
            );
        } else {
            // Android Alert
            Alert.alert(
                'Farbschema wählen',
                undefined,
                [
                    { text: 'System', onPress: () => switchTheme('system') },
                    { text: 'Hell', onPress: () => switchTheme('light') },
                    { text: 'Dunkel', onPress: () => switchTheme('dark') },
                    { text: 'Abbrechen', style: 'cancel' },
                ],
                { cancelable: true }
            );
        }
    };

    const getThemeLabel = (t: string) => {
        switch (t) {
            case 'Hell': return 'Hell';
            case 'Dunkel': return 'Dunkel';
            case 'System': return 'System';
            default: return t;
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: themeParams.background }]}>
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionHeaderText, { color: themeParams.text }]}>App Einstellungen</Text>
            </View>
            <SettingsItem
                label="Haptisches Feedback"
                onPress={toggleHaptics}
                showChevron={false}
                rightElement={
                    <Switch
                        value={hapticsEnabled}
                        onValueChange={toggleHaptics}
                        trackColor={{ false: themeParams.placeholder, true: themeParams.secondary }}
                    />
                }
            />
            <SettingsItem
                label="Farbschema"
                onPress={handleThemePress}
                showChevron={true}
                rightElement={
                    <Text style={{ color: themeParams.placeholder, fontSize: 17 }}>
                        {getThemeLabel(currentTheme)}
                    </Text>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    sectionHeader: {
        padding: 16,
        paddingBottom: 8,
    },
    sectionHeaderText: {
        fontSize: 14,
        textTransform: 'uppercase',
        opacity: 0.6,
        fontWeight: '600',
    },
});
