import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { AppIcons, AppText } from '@components/shared';
import {
    Bell,
    Logo,
    MenuNews,
    MenuCoachingPortal,
} from '@svgs/index';

interface CoachHeaderProps {
    title: string;
    historyNavigationRoute? : string;
    onBackPress?: () => void;
    onDashboardPress?: () => void;
    onLogoPress?: () => void;
    onBellPress?: () => void;
    onHistoryPress?: () => void;
    onNewChat?: () => void;
    showNewChatButton?: boolean;
}

const CoachHeader: React.FC<CoachHeaderProps> = ({
    title,
    historyNavigationRoute,
    onBackPress,
    onDashboardPress,
    onLogoPress,
    onBellPress,
    onHistoryPress,
    onNewChat,
    showNewChatButton = false,
}) => {
    const { theme, mode } = useTheme();
    const navigation = useNavigation<any>();

    const handleBackPress = () => {
        if (onBackPress) {
            onBackPress();
        } else {
            navigation.goBack();
            // navigation.reset({index: 0, routes: [{ name: 'Main' }] });
        }
    };

    const handleDashboardPress = () => {
        if(onDashboardPress){
            onDashboardPress();
        } else {
            navigation.reset({index: 0, routes:[{name: 'CenterDashboardStack' }]});
        }
    };

    const handleLogoPress = () => {
        if (onLogoPress) {
            onLogoPress();
        } else {
            navigation.reset({index: 0, routes: [{ name: 'Main' }] });
        }
    };

    const handleBellPress = () => {
        if (onBellPress) {
            onBellPress();
        }
    };

    const handleHistoryPress = () => {
        if (onHistoryPress) {
            onHistoryPress();
        } else {
            navigation.navigate(historyNavigationRoute);
        }
    };

    const iconBgColor = mode === 'dark' ? Colors.black : theme.profileIconBg;

    return (
        <View style={{ backgroundColor: theme.appBackground }}>
            <View style={[styles.logoContainer,  Platform.OS === 'android' && {paddingVertical:moderateScale(6)}]}>
                <View style={styles.logoSubContainer}>
                    <TouchableOpacity style={[styles.iconContainer]} onPress={handleBackPress}>
                        <AppIcons type="Entypo" name="chevron-left" size={25} color={theme.appBackground10} />
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.iconContainer]} onPress={handleDashboardPress}>
                        <MenuNews width={25} height={25} fill={theme.appBackground10} />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity onPress={handleLogoPress}>
                    <Logo width={40} height={40} />
                </TouchableOpacity>

                <View style={styles.centerView}>
                    {showNewChatButton && onNewChat && (
                        <TouchableOpacity style={[styles.iconContainer]} onPress={onNewChat}>
                            <AppIcons type="Feather" name="edit" size={20} color={theme.appBackground10} />
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity style={[styles.iconContainer]} onPress={handleBellPress}>
                        <Bell fill={theme.appBackground10} height={20} width={20} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleHistoryPress} style={[styles.iconContainer]}>
                        <MenuCoachingPortal width={20} height={20} fill={theme.appBackground10} />
                    </TouchableOpacity>
                </View>
            </View>
            <AppText style={styles.title}>{title}</AppText>
        </View>
    );
};

export default CoachHeader;

const styles = StyleSheet.create({
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: moderateScale(12),        
    },
    iconContainer: {
        padding: moderateScale(10),
        borderRadius: moderateScale(8),
        marginHorizontal: moderateScale(4),
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoSubContainer: {
        flexDirection: 'row',
    },
    centerView: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    title: {
        fontFamily: Fonts.DrukWideBold,
        fontSize: moderateScale(18),
        textAlign: 'center',
        marginTop: moderateScale(10),
        marginBottom: moderateScale(8),
    },
});
