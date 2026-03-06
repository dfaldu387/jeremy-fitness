import React from 'react';
import { View, Modal, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { Colors, Fonts, screenWidth, Sizes } from '@styles';
import { AppText } from '@components/shared';
import { useTheme } from '@context/ThemeContext';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeHeader from '@components/custom/HomeScreenHeader';
import icons from '@icons/index';
import { SUGGESTIONS_ID } from '../../constants';
import { ProviderType, useAppContext } from '@context/index';
import { Arrow1, Arrow2, Arrow3, Arrow4, Arrow5, Arrow6, Arrow7, Dashboard, HomePopupMenu, Profile } from '@svgs/index';
import { COMMON_STRINGS } from '@constants/strings';

const SuggestionsModal = ({ visible, suggestion }) => {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const { appState, dispatch } = useAppContext();

  if (!suggestion) return null;

  const showSvgIcons = () => {
    switch (suggestion.id) {
      case SUGGESTIONS_ID.PlatformHai: {
        return <View style={styles.arrow1Container}>
          <Arrow1 fill={Colors.red1} height={150} />
        </View>
      };
      case SUGGESTIONS_ID.PlatformSetting: {
        return <View style={styles.arrow2Container}>
          <Arrow2 fill={Colors.red1} height={170} />
        </View>
      };
      case SUGGESTIONS_ID.PlatformNotification: {
        return <View style={styles.arrow3Container}>
          <Arrow3 fill={Colors.red1} height={160} />
        </View>
      };
      case SUGGESTIONS_ID.PlatformCoaching: {
        return <View style={styles.arrow4Container}>
          <Arrow4 fill={Colors.red1} height={180} />
        </View>
      };
      case SUGGESTIONS_ID.PlatformHome: {
        return <View style={styles.arrow5Container}>
          <Arrow5 fill={Colors.red1} height={180} width={150} />
        </View>
      };
      case SUGGESTIONS_ID.PlatformTools: {
        return <View style={styles.arrow6Container}>
          <Arrow6 fill={Colors.red1} height={150} />
        </View>
      };
      case SUGGESTIONS_ID.PlatformDashboard: {
        return <View style={styles.arrow7Container}>
          <Arrow7 fill={Colors.red1} height={110} />
        </View>
      };
      default:
        break;
    }
  }

  const handleUser = () => {
    dispatch({ type: ProviderType.CurrentSuggestion, payload: 2 });
  }

  const handleCoaching = () => {
    dispatch({ type: ProviderType.CurrentSuggestion, payload: 4 });
  }

  const handleHome = () => {
    dispatch({ type: ProviderType.CurrentSuggestion, payload: 5 });
  }

  return (
    <Modal visible={visible} transparent={true} animationType="fade">
      <View style={styles.modalContainer}>
        <View style={[styles.headerContainer, { top: insets.top }]}>
          <HomeHeader isSuggestions={true} />
        </View>
        <BlurView style={[styles.blurContainer, { bottom: -30 }]} blurType={mode === 'dark' ? "dark" : "light"} blurAmount={4} reducedTransparencyFallbackColor={theme.appBackground} />
        {showSvgIcons()}
        <View style={[styles.contentWrapper, { marginTop: appState.currentSuggestion > 5 ? 50 : 100 }]}>
          <View style={[styles.suggestionCard, { backgroundColor: theme.appBackground3, shadowColor: theme.text, }]}>
            <View style={styles.iconContainer}>
              {/* <Navigation fill={Colors.red1} width={35} height={35} /> */}
              <HomePopupMenu fill={Colors.red1} width={35} height={35} />
            </View>
            <AppText style={styles.suggestionTitle}>{COMMON_STRINGS.PLATFORM_NAVIGATION}</AppText>
            <AppText style={[styles.suggestionDescription]}>{suggestion.description}</AppText>
          </View>
        </View>
      </View>
      <View style={styles.bottomNavigation}>
        <TouchableOpacity onPress={handleCoaching} style={styles.coachingButton}>
          <Image source={icons.Coaching} style={styles.coachingImage} />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleHome} style={styles.dashboardButton}>
          <Dashboard fill={appState.currentSuggestion >= 4 ? theme.appBackground2 : Colors.gray} />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleUser} style={styles.profileButton}>
          <Profile fill={appState.currentSuggestion > 1 ? theme.appBackground2 : Colors.gray} height={30} width={30} />
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContainer: {
    zIndex: 10,
    position: 'absolute',
    width: Sizes.screenWidth,
  },
  blurContainer: {
    position: 'absolute',
    left: 0,
    right: 0, bottom: 0, top: 0,
    width: screenWidth,
  },
  contentWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionCard: {
    width: screenWidth * 0.85,
    borderRadius: 20,
    padding: Sizes.padding1,
    alignItems: 'center',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  iconContainer: {
    marginBottom: Sizes.padding2,
  },
  suggestionTitle: {
    fontSize: Sizes.h3,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: Sizes.padding3,
  },
  suggestionDescription: {
    fontSize: Sizes.h7,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  arrow1Container: {
    position: 'absolute',
    top: 110,
    left: 50,
  },
  arrow2Container: {
    position: 'absolute',
    bottom: 0,
    right: 70,
  },
  arrow3Container: {
    position: 'absolute',
    top: 120,
    right: 20,
  },
  arrow4Container: {
    position: 'absolute',
    bottom: 0,
  },
  arrow5Container: {
    position: 'absolute',
    bottom: -40,
    left: 80,
  },
  arrow6Container: {
    position: 'absolute',
    top: 90,
  },
  arrow7Container: {
    position: 'absolute',
    top: 115,
    right: 70,
  },
  bottomNavigation: {
    position: 'relative',
    alignItems: 'center',
    bottom: 0,
  },
  coachingButton: {
    backgroundColor: Colors.error5,
    justifyContent: 'center',
    alignItems: 'center',
    width: 62,
    height: 62,
    borderRadius: 50,
    zIndex: 2,
    marginBottom: 33,
  },
  coachingImage: {
    height: 55,
    width: 55,
    resizeMode: 'cover',
  },
  dashboardButton: {
    position: 'absolute',
    left: 55,
    top: 45,
  },
  profileButton: {
    position: 'absolute',
    right: 50,
    top: 45,
  },
  linesContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
  svgLines: {
    position: 'absolute',
    bottom: 0,
  },
});

export default SuggestionsModal;