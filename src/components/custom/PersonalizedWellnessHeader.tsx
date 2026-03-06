import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { moderateScale } from 'react-native-size-matters';
import { AppIcons } from '@components/shared';
import { Logo, Bell, MenuNews, MenuCoachingPortal, CalanderDatesVG } from '@svgs/index';

interface MentalHealthHeaderBarProps {
  menuIconPressScreen?: string;
  showBackButton?: boolean;
  onMenuPress?: () => void;
}

const FitnessToolsHeader: React.FC<MentalHealthHeaderBarProps> = ({
  showBackButton = true,
  onMenuPress,
}) => {
  const { theme, mode } = useTheme();
  const iconBgColor = mode === 'dark' ? 'rgba(255, 255, 255, 0.11)' : 'rgba(0, 0, 0, 0.08)';
  const navigation = useNavigation<any>();

  const handleMenuPress = () => {
    if (onMenuPress) {
      onMenuPress();
    } else {
      navigation.navigate('HomeMenuDrawer');
    }
  };
  const FitnessDashboardPress = () => {
    navigation.navigate('Fitness', { screen: 'Home' });
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleLogoPress = () => {
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  const handleMenuIconPress = () => {
    // Navigate to Fitness Tools Dashboard (Home screen in FitnessTabNavigator)
    navigation.navigate('Home');
  };

  return (
    <View style={styles.headerContainer}>
      <View style={styles.leftIcons}>
        {showBackButton && (
          <TouchableOpacity
            style={[styles.headerIcon,{backgroundColor: iconBgColor}]}
            onPress={handleBackPress}
          >
            <AppIcons
              type="Entypo"
              name="chevron-left"
              size={25}
              color={theme.menuNews}
            />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.headerIcon, {backgroundColor: iconBgColor}]}
          onPress={FitnessDashboardPress}
        >
          <MenuNews width={25} height={25} fill={theme.menuNews} />
        </TouchableOpacity>
      </View>

      <View style={styles.logoContainer}>
        <TouchableOpacity onPress={handleLogoPress} style={styles.logoTouch}>
          <Logo width={20} height={35} />
        </TouchableOpacity>
      </View>

      <View style={styles.rightIcons}>
         <TouchableOpacity
          style={[styles.headerIcon,{backgroundColor: iconBgColor}]}
        >
          <CalanderDatesVG fill={theme.menuNews} color={theme.menuNews} height={19} width={19} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.headerIcon,{backgroundColor: iconBgColor}]}
        >
          <Bell fill={theme.menuNews} height={20} width={20} />
        </TouchableOpacity>
       
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(12),
    paddingTop: Sizes.padding3,
  },
  leftIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  headerIcon: {
    padding: moderateScale(6),
    borderRadius: moderateScale(8),
    marginHorizontal: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  logoTouch: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: moderateScale(8),
  },
});

export default FitnessToolsHeader;
