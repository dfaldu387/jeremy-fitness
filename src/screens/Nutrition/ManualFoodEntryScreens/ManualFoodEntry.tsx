import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { AppText, AppView } from '@components/shared';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts } from '@styles';

export default function ManualFoodEntry() {
    const navigation = useNavigation<any>();
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const [selected, setSelected] = useState<string | null>(null);

    const menu = [
        { label: 'Add Breakfast', key: 'breakfast', },
        { label: 'Add Lunch', key: 'lunch', },
        { label: 'Add Dinner', key: 'dinner' },
        { label: 'Add Snack', key: 'snack' },
    ];

    const handleBackPress = () => navigation.goBack();

    const handlePress = (item: any) => {
        setSelected(item.key);
        setTimeout(() => {
            navigation.navigate('ManualFoodEntrySearch', { food_type: item.key });
            setSelected(null);
        }, 100);
    };

    return (
        <AppView
            style={[
                styles.container,
                { backgroundColor: theme.homeBg, paddingTop: insets.top },
            ]}>
            <CommonHeaderNewsContents
                menuIconPressScreen='NutritionDashboard'
                type={'calories'}
                onBackPress={handleBackPress}
            />
            <AppText style={[styles.title, { color: theme.text }]}>
                Manual Food Entry
            </AppText>

            <View style={styles.content}>
                {menu.map((item) => {
                    const isActive = selected === item.key;
                    return (
                        <TouchableOpacity
                            key={item.key}
                            style={[
                                styles.button,
                                {
                                    backgroundColor: isActive
                                        ? Colors.red1
                                        : theme.profileIconBg,
                                },
                            ]}
                            onPress={() => handlePress(item)}>
                            <Text
                                style={[
                                    styles.buttonText,
                                    {
                                        color: isActive ? Colors.white : theme.text,
                                    },
                                ]}>
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        gap: 16,
        marginTop: moderateScale(60),
    },
    button: {
        width: '89%',
        paddingVertical: moderateScale(14),
        borderRadius: 12,
        alignItems: 'center',
    },
    buttonText: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(16),
    },
    title: {
        fontFamily: Fonts.DrukWideBold,
        fontSize: moderateScale(18),
        textAlign: 'center',
        marginTop: moderateScale(10),
    },
});
