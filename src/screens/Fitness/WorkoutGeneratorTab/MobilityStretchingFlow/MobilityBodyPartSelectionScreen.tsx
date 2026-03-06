import React, { useState } from 'react';
import {
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import AppAlert from '@components/shared/AppAlert';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import { useNavigation, useRoute } from '@react-navigation/native';
import images from '@images/index';
import Svg, { Path } from 'react-native-svg';
import LinearGradient from 'react-native-linear-gradient';
import { StartButtonSvgs } from '@svgs/index';
import { useGenerateWorkoutFlow } from '@customHooks';

type BodyPart =
  | 'Shoulders'
  | 'Triceps'
  | 'Biceps'
  | 'Neck'
  | 'Chest'
  | 'Abs'
  | 'Back'
  | 'Legs'
  | 'Upper Body'
  | 'Lower Body';

const bodyParts: BodyPart[] = [
  'Shoulders',
  'Triceps',
  'Biceps',
  'Neck',
  'Chest',
  'Abs',
  'Back',
  'Legs',
  'Upper Body',
  'Lower Body',
];

const ShoulderHighlight = ({ isSelected }: { isSelected: boolean }) => {
  if (!isSelected) return null;

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 300 600"
      style={styles.svgOverlay}>
      <Path
        d="M 80 100 L 60 120 L 60 140 L 80 130 Z"
        fill={Colors.orangeFF8036}
        opacity={0.6}
      />
      <Path
        d="M 220 100 L 240 120 L 240 140 L 220 130 Z"
        fill={Colors.orangeFF8036}
        opacity={0.6}
      />
    </Svg>
  );
};

export default function MobilityBodyPartSelectionScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const selectedDuration = route.params?.selectedDuration;
  const [selectedBodyParts, setSelectedBodyParts] = useState<BodyPart[]>([]);
  const { generateWorkoutFlow, loading } = useGenerateWorkoutFlow();

  // Theme-aware colors
  const isDarkMode = mode === 'dark';
  const optionBgColor = isDarkMode ? 'rgba(31, 41, 55, 0.80)' : '#F8FAFC';
  const textColor = isDarkMode ? Colors.white : '#1F2937';

  const handleBodyPartSelect = (bodyPart: BodyPart) => {
    setSelectedBodyParts(prev => {
      if (prev.includes(bodyPart)) {
        return prev.filter(part => part !== bodyPart);
      } else {
        return [...prev, bodyPart];
      }
    });
  };

  const handleLetsStretch = () => {
    if (selectedBodyParts.length > 0) {
      const timeNumber = selectedDuration
        ? parseInt(selectedDuration.replace('min', ''), 10)
        : 20;

      const targetAreas = selectedBodyParts.map((part) =>
        part.replace(/\s+/g, '_').toLowerCase()
      );

      const payload = {
        workout_type: 'mobility_stretching',
        time: timeNumber,
        target_body_areas: targetAreas,
      };

      console.log('Mobility Stretching Payload:', payload);

      generateWorkoutFlow(payload)
        .then((response: any) => {
          AppAlert.show('Success', 'Workout generated successfully!');
          setTimeout(() => {
            navigation.navigate('StretchingExecutionScreen', {
              ...route.params,
              selectedBodyParts,
              workoutData: response,
            });
          }, 2000);
        })
        .catch((err: any) => {
          AppAlert.show('Error', err?.message || 'Failed to generate stretching session. Please try again.');
        });
    }
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <FitnessToolsHeader />
      <AppText style={[styles.title, { color: theme.text }]}>Personalized Mobility</AppText>
      <AppText style={[styles.subtitle]}>
        A simple stretch can change your life.
      </AppText>

      <View style={styles.contentContainer}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          <View style={styles.selectionContainer}>
            <View style={styles.bodyPartsContainer}>
              {bodyParts.map(bodyPart => {
                const isSelected = selectedBodyParts.includes(bodyPart);
                return (
                  <TouchableOpacity
                    key={bodyPart}
                    style={styles.bodyPartWrapper}
                    onPress={() => handleBodyPartSelect(bodyPart)}
                    activeOpacity={0.7}>
                    <View
                      style={[
                        styles.bodyPartCard,
                        { backgroundColor: optionBgColor },
                        isSelected && { borderWidth: 1.6, borderColor: Colors.red1 },
                      ]}>
                      <AppText
                        style={[
                          styles.bodyPartText,
                          { color: textColor },
                        ]}>
                        {bodyPart}
                      </AppText>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.bodyImageContainer}>
              <Image
                source={images.Body}
                style={styles.bodyImage}
                resizeMode="contain"
              />
              {selectedBodyParts.includes('Shoulders') && (
                <ShoulderHighlight isSelected={true} />
              )}
            </View>
          </View>
        </ScrollView>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.buttonWrapper,
            (selectedBodyParts.length === 0 || loading) && styles.buttonDisabled,
          ]}
          onPress={handleLetsStretch}
          disabled={selectedBodyParts.length === 0 || loading}
          activeOpacity={0.8}>
          <View style={styles.buttonGradientWrapper}>
            <LinearGradient
              colors={['#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.buttonContent}>
              {loading ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <>
                  <View style={styles.playIcon}>
                    <StartButtonSvgs width={moderateScale(20)} height={moderateScale(20)} />
                  </View>
                  <AppText style={styles.buttonText}>Start Workout</AppText>
                </>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </View>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
    paddingTop: moderateScale(10),
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(20),
  },
  scrollContent: {
    paddingTop: moderateScale(20),
    paddingBottom: moderateScale(20),
  },
  selectionContainer: {
    flexDirection: 'row',
    gap: moderateScale(20),
    justifyContent: 'space-between',
  },
  bodyPartsContainer: {
    flex: 1,
    gap: moderateScale(8),
    marginTop: moderateScale(30),
  },
  bodyPartWrapper: {
    borderRadius: moderateScale(6),
  },
  bodyPartCard: {
    borderRadius: moderateScale(6),
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyPartText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneSemiBold,
    textAlign: 'center',
  },
  bodyImageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bodyImage: {
    width: '100%',
    height: moderateScale(400),
  },
  svgOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  buttonContainer: {
    paddingBottom: moderateScale(70),
    paddingHorizontal: moderateScale(20),
  },
  buttonWrapper: {
    width: '95%',
    alignSelf: 'center',
    marginBottom: moderateScale(30),
    borderRadius: moderateScale(16),
    shadowColor: 'rgba(16, 185, 129, 1)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  buttonGradientWrapper: {
    borderRadius: moderateScale(16),
    overflow: 'hidden',
  },
  buttonContent: {
    paddingVertical: moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  playIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(10),
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
    textAlign: 'center',
  },
});
