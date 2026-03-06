import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Sizes } from '@styles';
import { AppIcons } from '@components/shared';
import { useTheme } from '@context/ThemeContext';
import { Bell, Logo, MenuNews, MenuCoachingPortal } from '@svgs/index';

type Props = {
  showBack?: boolean;
  showMenuNews?: boolean;
  onBackPress?: () => void;
  menuIconPressScreen?: string;
};

const MentalHealthHeader: React.FC<Props> = ({
  showBack = true,
  showMenuNews = true,
  onBackPress,
  menuIconPressScreen = 'Home',
}) => {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();

  const handlePressLogo = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  };

  const onPressMenu = () => {
    if (menuIconPressScreen === 'Home') {
      navigation.navigate('HomeMenuDrawer');
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {showBack && (
          <TouchableOpacity
            style={[
              styles.iconContainer,
              { backgroundColor: theme.HeaderbgNeqw },
            ]}
            onPress={onBackPress || (() => navigation.goBack())}
          >
            <AppIcons
              type="Entypo"
              name="chevron-left"
              size={25}
              color={Colors.red1}
            />
          </TouchableOpacity>
        )}
        {showMenuNews && (
          <TouchableOpacity
            style={[
              styles.iconContainer,
              { backgroundColor: theme.HeaderbgNeqw },
            ]}
            onPress={() => onPressMenu()}>
            <MenuNews width={25} height={25} fill={theme.menuNews} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.logoContainer}>
        <TouchableOpacity
          onPress={() => handlePressLogo()}
          style={styles.logoTouch}>
          <Logo width={18} height={31} />
        </TouchableOpacity>
      </View>

      <View style={styles.rightIcons}>
        <TouchableOpacity
          style={[
            styles.iconContainer,
            { backgroundColor: theme.HeaderbgNeqw },
          ]}>
          <Bell fill={theme.menuNews} height={18} width={18} />
        </TouchableOpacity>
        {/* {menuIconPressScreen === 'Home' && (
          <TouchableOpacity
            style={[
              styles.iconContainer,
              { backgroundColor: theme.HeaderbgNeqw },
            ]}
            onPress={() => navigation.navigate('HomeMenuDrawer')}>
            <MenuCoachingPortal fill={theme.icons} height={19} width={19} />
          </TouchableOpacity>
        )} */}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(12),
    position: 'relative',
    paddingTop: Sizes.padding3,
  },
  iconContainer: {
    padding: moderateScale(6),
    borderRadius: moderateScale(8),
    marginHorizontal: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center',
    height:34,
    width:34,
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
  row: {
    flexDirection: 'row',
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default MentalHealthHeader;
