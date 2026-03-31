import { View, Text, TouchableOpacity, StyleSheet, LayoutChangeEvent, Animated, Dimensions, useColorScheme } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useState, useEffect, useRef } from 'react';
import { Colors } from '../constants/Colors';
import { useSettings } from '../context/SettingsContext';

import HomeIcon from '../assets/icons/home.svg';
import SearchIcon from '../assets/icons/search.svg';
import NotificationsIcon from '../assets/icons/notifications.svg';
import MoreIcon from '../assets/icons/more.svg';

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    // 1. ANIMATION SETUP
    const [dimensions, setDimensions] = useState({ height: 20, width: 100 });

    const buttonWidth = dimensions.width / state.routes.length;
    const translateX = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.spring(translateX, {
            toValue: state.index * buttonWidth,
            useNativeDriver: true,
            damping: 22, //box bounciness
            stiffness: 200,
        }).start();
    }, [state.index, buttonWidth]);

    // get width of container
    const onLayout = (e: LayoutChangeEvent) => {
        setDimensions({
            height: e.nativeEvent.layout.height,
            width: e.nativeEvent.layout.width,
        });
    };

    const icons: Record<string, React.ComponentType<any>> = {
        index: (props: any) => <HomeIcon {...props} />,
        search: (props: any) => <SearchIcon {...props} />,
        notifications: (props: any) => <NotificationsIcon {...props} />,
        more: (props: any) => <MoreIcon {...props} />,
    };

    return (
        <View style={[styles.tabBar, { backgroundColor: Colors[theme].tabBarBackground }]} onLayout={onLayout}>

            <Animated.View
                style={[
                    styles.activeTabBackground,
                    {
                        width: buttonWidth - 10,
                        transform: [{ translateX }],
                        backgroundColor: Colors[theme].tabBarCurrentBox,
                    },
                ]}
            />

            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const label = options.tabBarLabel ?? options.title ?? route.name;
                const isFocused = state.index === index;
                const IconComponent = icons[route.name];

                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name, route.params);
                    }
                };

                const onLongPress = () => {
                    navigation.emit({
                        type: 'tabLongPress',
                        target: route.key,
                    });
                };

                const iconColor = isFocused ? Colors[theme].tabIconSelected : Colors[theme].tabIconDefault;
                const textColor = isFocused ? Colors[theme].tabIconSelected : Colors[theme].tabIconDefault;

                return (
                    <TouchableOpacity
                        key={route.name}
                        accessibilityRole="button"
                        accessibilityState={isFocused ? { selected: true } : {}}
                        accessibilityLabel={options.tabBarAccessibilityLabel}
                        testID={options.tabBarButtonTestID}
                        onPress={onPress}
                        onLongPress={onLongPress}
                        style={styles.tabItem}
                    >
                        {IconComponent && (
                            <View style={{ marginBottom: 4, alignItems: 'center' }}>
                                <IconComponent
                                    width={20}
                                    height={20}
                                    color={iconColor}
                                />
                                {options.tabBarBadge && (
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>{options.tabBarBadge}</Text>
                                    </View>
                                )}
                            </View>
                        )}
                        <Text style={{
                            color: textColor,
                            fontSize: 10,
                            fontWeight: isFocused ? '600' : '400'
                        }}>
                            {label.toString()}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        flexDirection: 'row',
        position: 'absolute',
        bottom: 25,
        left: 20,
        right: 20,
        borderRadius: 20,
        height: 70,
        maxWidth: 360,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    activeTabBackground: {
        position: 'absolute',
        height: 55,
        maxWidth: 72,
        width: 'auto',
        left: 8,
        top: 7.5,
        bottom: 7.5,
        borderRadius: 15,
        zIndex: -1,
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
    },
    badge: {
        position: 'absolute',
        right: -6,
        top: -3,
        backgroundColor: '#ff4444',
        borderRadius: 6,
        minWidth: 14,
        height: 14,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 2,
    },
    badgeText: {
        color: 'white',
        fontSize: 9,
        fontWeight: 'bold',
    }
});
