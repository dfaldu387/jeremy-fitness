import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, SafeAreaView, TouchableOpacity, Platform, KeyboardAvoidingView } from 'react-native';
import { Colors, Fonts } from '../../styles';
import { useTheme } from '../../context/ThemeContext';
import { AppAlert, AppLoader, AppText } from '../../components/shared';
import Logo from "../../asset/svgs/LogoAuthFlow.svg"
import { useNavigation } from '@react-navigation/native';
import { LocalGetHelper, LocalSetHelper } from '@helper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUserDataCollection } from '@customHooks';
import { moderateScale } from 'react-native-size-matters';
import {
  StepName,
  StepWellnessGoals,
  StepContentPreference,
  StepAgeConfirmation,
  StepGender,
  StepLocation,
  StepActivityLevel,
  StepWorkoutEnvironment,
  StepMovementPreference,
  StepHeight,
  StepWeight,
  StepWellnessConsiderations,
  StepAllergies,
  StepNutritionStyle,
  StepDietaryPreference,
  StepSleepPreference,
  StepNotificationPreferences
} from '../../components/steps';

const stepConfig = [
  {
    mainStep: 1, title: 'Getting Started', screens: [
      { id: 'name', subtitle: 'Your', title: 'Name', optional: false },
      { id: 'wellnessGoals', subtitle: 'Your', title: 'Wellness Goals', optional: true },
      { id: 'contentPreference', subtitle: 'Content Delivery', title: 'Preference', optional: true },
    ]
  },
  {
    mainStep: 2, title: 'About You', screens: [
      { id: 'age', subtitle: 'Age', title: 'Confirmation', optional: true },
      { id: 'gender', subtitle: 'Your', title: 'Gender', optional: true },
      { id: 'location', subtitle: 'Your', title: 'Location', optional: true },
    ]
  },
  {
    mainStep: 3, title: 'Activity & Lifestyle', screens: [
      { id: 'activityLevel', subtitle: 'Daily', title: 'Activity Level', optional: true },
      { id: 'workoutEnvironment', subtitle: 'Workout Environment', title: 'Preference', optional: true },
      { id: 'movementPreference', subtitle: 'Movement', title: 'Preference', optional: true },
    ]
  },
  {
    mainStep: 4, title: 'Personal Considerations', screens: [
      { id: 'height', subtitle: 'Your', title: 'Height', optional: true },
      { id: 'weight', subtitle: 'Your', title: 'Weight', optional: true },
      { id: 'wellnessConsiderations', subtitle: 'Wellness', title: 'Considerations', optional: true },
      { id: 'allergies', subtitle: 'Allergies &', title: 'Sensitivities', optional: true },
    ]
  },
  {
    mainStep: 5, title: 'Final Touches', screens: [
      { id: 'nutritionStyle', subtitle: 'Nutrition', title: 'Style', optional: true },
      { id: 'dietaryPreference', subtitle: 'Dietary', title: 'Preference', optional: true },
      { id: 'sleepPreference', subtitle: 'Sleep', title: 'Preference', optional: true },
      { id: 'notificationPreferences', subtitle: 'Notification', title: 'Preferences', optional: true },
    ]
  },
];

const allSteps = stepConfig.flatMap((group) =>
  group.screens.map((screen) => ({
    ...screen,
    mainStep: group.mainStep,
    mainTitle: group.title,
  }))
);

const TOTAL_MAIN_STEPS = 5;

const WelcomeStep = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [name, setName] = useState('');
  const [gender, setGender] = useState('');
  const [date, setDate] = useState(new Date());
  const [wellnessGoals, setWellnessGoals] = useState<string[]>([]);
  const [contentPreference, setContentPreference] = useState<string[]>([]);
  const [location, setLocation] = useState('');
  const [activityLevel, setActivityLevel] = useState('');
  const [workoutEnvironment, setWorkoutEnvironment] = useState('');
  const [movementPreference, setMovementPreference] = useState<string[]>([]);
  const [height, setHeight] = useState(0);
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm');
  const [weight, setWeight] = useState(0);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [wellnessConsiderations, setWellnessConsiderations] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [nutritionStyle, setNutritionStyle] = useState('');
  const [dietaryPreference, setDietaryPreference] = useState<string[]>([]);
  const [sleepPreference, setSleepPreference] = useState('');
  const [notificationPreferences, setNotificationPreferences] = useState('');
  const [pressedNext, setPressedNext] = useState(false);

  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { addUserDataCollection, loading } = useUserDataCollection();

  const user = LocalGetHelper.getUserProfile();
  const email = user?.email || '';

  useEffect(() => {
    const step = LocalGetHelper.getOnboardingStep();
    const data = LocalGetHelper.getOnboardingData();

    if (step > 0) {
      setActiveStep(step);
      if (data.name) setName(data.name);
      if (data.gender) setGender(data.gender);
      if (data.date) setDate(new Date(data.date));
      if (data.wellnessGoals) setWellnessGoals(data.wellnessGoals);
      if (data.contentPreference) setContentPreference(data.contentPreference);
      if (data.location) setLocation(data.location);
      if (data.activityLevel) setActivityLevel(data.activityLevel);
      if (data.workoutEnvironment) setWorkoutEnvironment(data.workoutEnvironment);
      if (data.movementPreference) setMovementPreference(data.movementPreference);
      if (data.height) setHeight(data.height);
      if (data.heightUnit) setHeightUnit(data.heightUnit);
      if (data.weight) setWeight(data.weight);
      if (data.weightUnit) setWeightUnit(data.weightUnit);
      if (data.wellnessConsiderations) setWellnessConsiderations(data.wellnessConsiderations);
      if (data.allergies) setAllergies(data.allergies);
      if (data.nutritionStyle) setNutritionStyle(data.nutritionStyle);
      if (data.dietaryPreference) setDietaryPreference(data.dietaryPreference);
      if (data.sleepPreference) setSleepPreference(data.sleepPreference);
      if (data.notificationPreferences) setNotificationPreferences(data.notificationPreferences);
    }
  }, []);

  const currentStep = allSteps[activeStep];

  const formatBirthdate = (d: Date) => {
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${year}-${month}-${day}`;
  };

  const stepFieldMap: Record<string, () => any> = {
    name: () => ({ email, prefferedName: name }),
    wellnessGoals: () => ({ email, wellnessGoals: wellnessGoals.join(",") }),
    contentPreference: () => ({ email, contentDeliveryPreference: contentPreference.join(",") }),
    age: () => ({ email, birthdate: formatBirthdate(date) }),
    gender: () => ({ email, gender }),
    location: () => ({ email, country: location }),
    activityLevel: () => ({ email, dailyActivityLevel: activityLevel }),
    workoutEnvironment: () => ({ email, workoutEnvironmentPreference: workoutEnvironment }),
    movementPreference: () => ({ email, movementPreference: movementPreference.join(",") }),
    height: () => ({ email, height: `${height} ${heightUnit}` }),
    weight: () => ({ email, weight: `${weight} ${weightUnit}` }),
    wellnessConsiderations: () => ({ email, wellnessConsiderations: wellnessConsiderations.join(",") }),
    allergies: () => ({ email, allergiesAndSensitivities: allergies.join(",") }),
    nutritionStyle: () => ({ email, nutritionStyle }),
    dietaryPreference: () => ({ email, dietaryPreference: dietaryPreference.join(",") }),
    sleepPreference: () => ({ email, sleepPreference }),
    notificationPreferences: () => ({ email, notificationPreferences }),
  };

  const skipApiSteps: string[] = [];

  const handleStepChange = async (step: number, isSkip = false) => {
    try {
      const shouldSkipApi = skipApiSteps.includes(currentStep.id);

      if (!isSkip && !shouldSkipApi) {
        const payloadFn = stepFieldMap[currentStep.id];
        if (payloadFn) {
          const payload = payloadFn();
          const response = await addUserDataCollection(payload);
          if (response && !response.status) {
            AppAlert.show("Error", response.message || "Something went wrong");
            return;
          }
        }
      }

      await LocalSetHelper.setOnboardingStep(step);
      await LocalSetHelper.setOnboardingData({
        name,
        gender,
        date,
        wellnessGoals,
        contentPreference,
        location,
        activityLevel,
        workoutEnvironment,
        movementPreference,
        height,
        heightUnit,
        weight,
        weightUnit,
        wellnessConsiderations,
        allergies,
        nutritionStyle,
        dietaryPreference,
        sleepPreference,
        notificationPreferences,
      });

      if (step >= allSteps.length) {
        await LocalSetHelper.clearOnboardingProgress();
        navigation.navigate("WelcomeAnimation");
      } else {
        setActiveStep(step);
      }
    } catch (err: any) {
      AppAlert.show("Error", err?.message || "Unable to save user data.");
    }
  };

  const handleNext = () => {
    setPressedNext(true);
    setTimeout(() => {
      setPressedNext(false);
      handleStepChange(activeStep + 1);
    }, 200);
  };

  const handleSkip = () => {
    handleStepChange(activeStep + 1, true);
  };

  const isStepFilled = () => {
    switch (currentStep?.id) {
      case 'name': return name.trim().length > 0;
      case 'wellnessGoals': return wellnessGoals.length > 0;
      case 'contentPreference': return contentPreference.length > 0;
      case 'age': return !!date;
      case 'gender': return !!gender;
      case 'location': return !!location;
      case 'activityLevel': return !!activityLevel;
      case 'workoutEnvironment': return !!workoutEnvironment;
      case 'movementPreference': return movementPreference.length > 0;
      case 'height': return height > 0;
      case 'weight': return weight > 0;
      case 'wellnessConsiderations': return wellnessConsiderations.length > 0;
      case 'allergies': return allergies.length > 0;
      case 'nutritionStyle': return !!nutritionStyle;
      case 'dietaryPreference': return dietaryPreference.length > 0;
      case 'sleepPreference': return !!sleepPreference;
      case 'notificationPreferences': return !!notificationPreferences;
      default: return false;
    }
  };

  const renderStepContent = () => {
    switch (currentStep?.id) {
      case 'name':
        return (
          <StepName
            name={name}
            setName={(text: string) => setName(text)}
            isFilled={name.trim().length > 0}
          />
        );
      case 'wellnessGoals':
        return (
          <StepWellnessGoals
            selectedGoals={wellnessGoals}
            setSelectedGoals={setWellnessGoals}
          />
        );
      case 'contentPreference':
        return (
          <StepContentPreference
            selectedPreferences={contentPreference}
            setSelectedPreferences={setContentPreference}
          />
        );
      case 'age':
        return (
          <StepAgeConfirmation
            date={date}
            setDate={setDate}
          />
        );
      case 'gender':
        return (
          <StepGender
            gender={gender}
            setGender={setGender}
          />
        );
      case 'location':
        return (
          <StepLocation
            selectedCountry={location}
            setSelectedCountry={setLocation}
          />
        );
      case 'activityLevel':
        return (
          <StepActivityLevel
            selectedLevel={activityLevel}
            setSelectedLevel={setActivityLevel}
          />
        );
      case 'workoutEnvironment':
        return (
          <StepWorkoutEnvironment
            selectedEnvironment={workoutEnvironment}
            setSelectedEnvironment={setWorkoutEnvironment}
          />
        );
      case 'movementPreference':
        return (
          <StepMovementPreference
            selectedMovements={movementPreference}
            setSelectedMovements={setMovementPreference}
          />
        );
      case 'height':
        return (
          <StepHeight
            setHeight={(data: { value: number; unit: 'cm' | 'ft' }) => {
              setHeight(data.value);
              setHeightUnit(data.unit);
            }}
          />
        );
      case 'weight':
        return (
          <StepWeight
            setWeight={(data: { value: number; unit: 'kg' | 'lbs' }) => {
              setWeight(data.value);
              setWeightUnit(data.unit);
            }}
          />
        );
      case 'wellnessConsiderations':
        return (
          <StepWellnessConsiderations
            selectedConsiderations={wellnessConsiderations}
            setSelectedConsiderations={setWellnessConsiderations}
          />
        );
      case 'allergies':
        return (
          <StepAllergies
            selectedAllergies={allergies}
            setSelectedAllergies={setAllergies}
          />
        );
      case 'nutritionStyle':
        return (
          <StepNutritionStyle
            selectedStyle={nutritionStyle}
            setSelectedStyle={setNutritionStyle}
          />
        );
      case 'dietaryPreference':
        return (
          <StepDietaryPreference
            selectedPreferences={dietaryPreference}
            setSelectedPreferences={setDietaryPreference}
          />
        );
      case 'sleepPreference':
        return (
          <StepSleepPreference
            selectedPreference={sleepPreference}
            setSelectedPreference={setSleepPreference}
          />
        );
      case 'notificationPreferences':
        return (
          <StepNotificationPreferences
            selectedPreference={notificationPreferences}
            setSelectedPreference={setNotificationPreferences}
          />
        );
      default:
        return null;
    }
  };

  const renderPaginationDots = () => {
    return (
      <View style={styles.dotsContainer}>
        {Array.from({ length: TOTAL_MAIN_STEPS }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              {
                backgroundColor: currentStep?.mainStep > index
                  ? Colors.redFF0029
                  : currentStep?.mainStep === index + 1
                    ? Colors.redFF0029
                    : theme.appBackground3
              }
            ]}
          />
        ))}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.appBackground }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <SafeAreaView style={[styles.safeArea, { paddingTop: insets.top }]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logoContainer}>
            <Logo width={50} height={50} />
          </View>

          <AppText style={[styles.stepIndicator, { color: theme.text }]}>
            Step {currentStep?.mainStep} of {TOTAL_MAIN_STEPS} - {currentStep?.mainTitle}
          </AppText>

          {renderPaginationDots()}

          <View style={styles.titleContainer}>
            <AppText style={styles.subtitle}>{currentStep?.subtitle}</AppText>
            <AppText style={[styles.title, { color: theme.text }]}>{currentStep?.title}</AppText>
            {currentStep?.optional && (
              <AppText style={styles.optionalText}>(optional)</AppText>
            )}
          </View>

          <View style={styles.contentContainer}>
            {renderStepContent()}
          </View>

          <View style={styles.buttonWrapper}>
            <TouchableOpacity
              onPress={handleNext}
              disabled={!isStepFilled()}
              style={[
                styles.button,
                {
                  backgroundColor: theme.appBackground3,
                  borderColor: (isStepFilled() || pressedNext) ? Colors.redFF0029 : 'transparent',
                  borderWidth: (isStepFilled() || pressedNext) ? 1 : 0,
                }
              ]}>
              <AppText style={[styles.buttonText, { color: theme.text }]}>NEXT</AppText>
            </TouchableOpacity>

            {currentStep?.optional && (
              <TouchableOpacity onPress={handleSkip}>
                <AppText style={[styles.skipText, { color: theme.text }]}>Skip for now</AppText>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>

        <AppLoader visible={loading} />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

export default WelcomeStep;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
    paddingBottom: moderateScale(20),
  },
  logoContainer: {
    alignItems: 'center',
    paddingTop: moderateScale(20),
  },
  stepIndicator: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitBold,
    textAlign: 'center',
    marginTop: moderateScale(15),
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(10),
    gap: moderateScale(6),
  },
  dot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
  },
  titleContainer: {
    alignItems: 'center',
    marginTop: moderateScale(20),
  },
  subtitle: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.RobotoBold,
    color: Colors.redFF0029,
  },
  title: {
    fontSize: moderateScale(31),
    fontFamily: Fonts.DrukWideBold,
    marginTop: moderateScale(7),
    textAlign: 'center'
  },
  optionalText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.RobotoRegular,
    color: Colors.gray5,
    marginTop: moderateScale(4),
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(20),
  },
  buttonWrapper: {
    paddingHorizontal: moderateScale(30),
    paddingVertical: moderateScale(20),
    alignItems: 'center',
  },
  button: {
    paddingVertical: moderateScale(14),
    borderRadius: moderateScale(13),
    alignItems: 'center',
    justifyContent: 'center',
    width: moderateScale(180),
  },
  buttonText: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoRegular,
  },
  skipText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.RobotoRegular,
    marginTop: moderateScale(15),
    textDecorationLine: 'underline',
  },
});
