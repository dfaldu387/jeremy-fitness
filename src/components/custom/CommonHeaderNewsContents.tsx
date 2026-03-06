import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Menu, Divider } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, Sizes } from '@styles';
import { AppIcons } from '@components/shared';
import { useTheme } from '@context/ThemeContext';
import { ArrowDown, ArrowShare, Bell, CalendarIcon, Favourite, Logo, MenuNews, SmartScale, MenuCoachingPortal } from '@svgs/index';

type Props = {
  showBack?: boolean;
  showMenuNews?: boolean;
  title?: string;
  onBackPress?: () => void;
  onPressItem?: () => void;
  type?: string;
  menuIconPressScreen?: string;
};

const CommonHeaderNewsContents: React.FC<Props> = ({
  type,
  showBack = true,
  showMenuNews = true,
  onBackPress,
  menuIconPressScreen = 'CenterNewsScreen',
}) => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [menuVisible, setMenuVisible] = useState(false);
  const { theme } = useTheme();
  const closeMenu = () => setMenuVisible(false);

  const onPressFav = () => {
    if (type === 'news') {
      navigation.navigate('NewsFavouritesScreen', { type: 'news' });
    } else if (type === 'update') {
      navigation.navigate('UpdateFavouritesScreen', { type: 'update' });
    } else if (type === 'wellness') {
      navigation.navigate('WellnessFavouritesScreen', { type: 'wellness' });
    } else if (type === 'recipe') {
      navigation.navigate('RecipeFavouritesScreen');
    }
  };

  const renderMenuIcon = () => {
    if (type === 'calories') {
      return (
        <AppIcons
          type="MaterialCommunityIcons"
          name="fire"
          size={20}
          color={Colors.red1}
        />
      );
    } else if (type === 'news' || type === 'wellness' || type === 'update') {
      return (
        <AppIcons
          type="Entypo"
          name="dots-three-vertical"
          size={18}
          color={Colors.red1}
        />
      );
    } else {
      return <ArrowDown fill={Colors.red1} height={20} width={20} />;
    }
  };

  const handlePressLogo = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  };

  const onPressMenu = () => {
    if (menuIconPressScreen === 'Home') {
      navigation.navigate('HomeMenuDrawer');
    } else if (menuIconPressScreen === 'NutritionDashboard') {
      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'Nutrition',
            state: {
              routes: [
                {
                  name: 'NutritionHomeStack',
                  state: {
                    routes: [{ name: 'NutritionDashboard' }],
                  },
                },
              ],
            },
          },
        ],
      });
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: 'CenterNewsScreen' }],
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {showBack && (
          <TouchableOpacity
            style={[
              styles.iconContainer,
              { backgroundColor: theme.profileIconBg },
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
        {showMenuNews && type !== 'foodEntry' && (
          <TouchableOpacity
            style={[
              styles.iconContainer,
              { backgroundColor: theme.profileIconBg },
            ]}
            onPress={() => onPressMenu()}>
            <MenuNews width={25} height={25} fill={theme.menuNews} />
          </TouchableOpacity>
        )}
      </View>
      {type !== 'foodEntry' && (
        <View style={styles.logoContainer}>
          <TouchableOpacity
            onPress={() => handlePressLogo()}
            style={styles.logoTouch}>
            <Logo width={40} height={40} />
          </TouchableOpacity>
        </View>
      )}
      <View style={styles.smartScale}>
        {type === 'smartScale' && (
          <TouchableOpacity
            style={[
              styles.iconContainer,
              { backgroundColor: theme.profileIconBg },
            ]}>
            <SmartScale fill={Colors.red1} height={20} width={20} />
          </TouchableOpacity>
        )}
        {type !== 'foodEntry' && (
          <TouchableOpacity
            style={[
              styles.iconContainer,
              { backgroundColor: theme.profileIconBg },
            ]}>
            <Bell fill={theme.menuNews} height={20} width={20} />
          </TouchableOpacity>
        )}
        {menuIconPressScreen === 'Home' && (
          <TouchableOpacity
            style={[
              styles.iconContainer,
              { backgroundColor: theme.profileIconBg },
            ]}
            onPress={() => navigation.navigate('HomeMenuDrawer')}>
            <MenuCoachingPortal fill={theme.icons} height={19} width={19} />
          </TouchableOpacity>
        )}
        {type !== 'calories' &&
          type !== 'smartScale' &&
          type !== 'foodEntry' &&
          menuIconPressScreen !== 'Home' && (
            <Menu
              visible={menuVisible}
              onDismiss={closeMenu}
              anchor={
                <Pressable
                  onPress={() => setMenuVisible(!menuVisible)}
                  style={[
                    styles.iconContainer,
                    { backgroundColor: theme.profileIconBg },
                  ]}
                >
                  {renderMenuIcon()}
                </Pressable>
              }
              contentStyle={[
                styles.contentMenu,
                { backgroundColor: theme.profileIconBg },
              ]}>
              <Menu.Item
                onPress={() => {
                  closeMenu();
                  onPressFav();
                }}
                title="Favorites"
                leadingIcon={() => (
                  <Favourite fill={Colors.red1} width={20} height={20} />
                )}
                titleStyle={styles.icon}
              />
              {type === 'recipe' && (
                <>
                  <Divider style={styles.divider} />
                  <Menu.Item
                    onPress={() => {
                      closeMenu();
                    }}
                    title="Calendar"
                    leadingIcon={() => (
                      <CalendarIcon width={20} height={20} fill={Colors.red1} />
                    )}
                    titleStyle={styles.icon}
                  />
                </>
              )}
              {type !== 'recipe' && (
                <>
                  <Divider style={styles.divider} />
                  <Menu.Item
                    onPress={closeMenu}
                    title="Shared"
                    leadingIcon={() => (
                      <ArrowShare fill={Colors.red1} width={20} height={20} />
                    )}
                    titleStyle={styles.icon}
                  />
                </>
              )}
            </Menu>
          )}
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
  smartScale: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
  },
  divider: {
    height: 0.5,
    backgroundColor: Colors.gray,
  },
  contentMenu: {
    borderRadius: moderateScale(12),
    overflow: 'hidden',
    marginTop: Sizes.large2,
  },
});

export default CommonHeaderNewsContents;
