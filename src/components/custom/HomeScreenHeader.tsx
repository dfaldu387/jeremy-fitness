import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Logo from "../../asset/svgs/LogoAuthFlow.svg";
import SmartScale from "../../asset/svgs/SmartScale.svg";
import Notification from "../../asset/svgs/notification.svg";
import AiIconHome from "../../asset/svgs/HaiAiHome.svg";
import FemalIconDashboard from "../../asset/svgs/femalIconDashboard.svg";
import MenuCoachingPortal from "../../asset/svgs/menuCoachingPortal.svg";
import { Colors, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { ProviderType, useAppContext } from '@context/index';
import { RectButton } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import { useAuthMe } from '@customHooks';

interface Props {
  isSuggestions?: boolean;
  suggestionsID?: string;
}

const HomeHeader: React.FC<Props> = ({ isSuggestions }) => {
  const { theme } = useTheme();
  const { appState, dispatch } = useAppContext();
  const navigation = useNavigation<any>();
  const { getStoredUserData } = useAuthMe();
  const [isFemale, setIsFemale] = useState(false);

  useEffect(() => {
    const checkGender = async () => {
      const storedUserData = await getStoredUserData();
      const gender = storedUserData?.data?.user?.gender;
      if (gender?.toLowerCase() === 'female') {
        setIsFemale(true);
      }
    };
    checkGender();
  }, []);

  const handleHai = () => {
    if (isSuggestions) {
      dispatch({ type: ProviderType.CurrentSuggestion, payload: 1 });
    } else {
      // navigation.navigate('AiHome');
      navigation.navigate('HealthAIDashboard');
    }
  };

  const handleNotification = () => {
    if (isSuggestions) {
      dispatch({ type: ProviderType.CurrentSuggestion, payload: 3 });
    }
  };

  const handleLogo = () => {
    if (isSuggestions) {
      dispatch({ type: ProviderType.CurrentSuggestion, payload: 6 });
    }
  };

  const handleScale = () => {
    if (isSuggestions) {
      dispatch({ type: ProviderType.SuggestionVisible, payload: false });
    }
  };

  const handleMenuPress = () => {
    console.log('MenuCoachingPortal pressed - navigating to HomeMenuDrawer');
    navigation.navigate('HomeMenuDrawer');
  };

  return (
    <View style={styles.headerContainer}>

      <View style={styles.leftIcons}>
        <RectButton
          onPress={handleHai}
          // disabled={isSuggestions ? appState.currentSuggestion !== 0 : false}
          rippleColor={Colors.white}>
          <AiIconHome height={38} width={38} />
        </RectButton>

        {isFemale && (
          <TouchableOpacity
            disabled={isSuggestions ? appState.currentSuggestion !== 0 : false}
            style={styles.icon2}>
            <View style={styles.svgWrapper}>
              <FemalIconDashboard height={32} width={32} />
            </View>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity onPress={handleLogo}
        style={styles.centerIcon}>
        <View style={styles.svgWrapper}>
          <Logo width={50} height={50} />
        </View>
      </TouchableOpacity>

      <View style={styles.rightIcons}>
        {/* <TouchableOpacity
          onPress={handleScale}
          style={[styles.icon, { backgroundColor: theme.homeSubBg }]}>
          <SmartScale fill={theme.icons} height={19} width={19} />
        </TouchableOpacity> */}

        <TouchableOpacity
          onPress={handleNotification}
          disabled={isSuggestions ? appState.currentSuggestion < 2 : false}
          style={[styles.icon, { backgroundColor: theme.homeSubBg }]}>
          <Notification fill={theme.icons} height={19} width={19} />
        </TouchableOpacity>

        <RectButton
          onPress={handleMenuPress}
          rippleColor={Colors.white}
          style={[styles.icon, { backgroundColor: theme.homeSubBg }]}>
          <MenuCoachingPortal fill={theme.icons} height={19} width={19} />
        </RectButton>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Sizes.padding1,
    paddingTop: Sizes.padding3,
    justifyContent: 'space-between',
  },
  leftIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 1,
  },
  centerIcon: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 1,
  },
  icon2: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  svgWrapper: {
    width: 35,
    height: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    padding: Sizes.padding3,
    borderRadius: Sizes.padding3,
  },
});

export default HomeHeader;
