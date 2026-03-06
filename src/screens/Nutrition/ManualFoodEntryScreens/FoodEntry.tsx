import { AppAlert, AppButton, AppLoader, AppText, AppView, ListFooterLoader } from '@components/shared';
import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Image,
  Platform,
  Linking,
  Switch,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useTheme } from '@context/ThemeContext';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { Colors, Fonts, screenHeight } from '@styles';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import gifs from '@gifs/index';
import { useFoodEntry } from '@customHooks';
import FastImage from 'react-native-fast-image';
import { CameraIcon } from '@svgs/index';

const FoodEntry = () => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(true);
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [advancedHaiMode, setAdvancedHaiMode] = useState(false);
  const [showHaiModeModal, setShowHaiModeModal] = useState(false);
  const [accuracyPercentage] = useState(88);
  const [showAnalyzingModal, setShowAnalyzingModal] = useState(false);

  const { loading, analyzeFoodImage } = useFoodEntry();

  const camera = useRef<Camera>(null);
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();

  useEffect(() => {
    checkPermission();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      setIsCameraActive(true);
      return () => {
        setIsCameraActive(false);
      };
    }, [])
  );

  const checkPermission = async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) {
        AppAlert.show(
          'Permission Required',
          'Camera permission is required to capture food images. Please enable it in settings.'
        );
      }
    }
  };

  const openSettings = () => {
    Linking.openSettings();
  };

  const capturePhoto = async () => {
    if (camera.current) {
      try {
        const photo = await camera.current.takePhoto({
          qualityPrioritization: 'balanced',
        });
        const imagePath = Platform.OS === 'ios' ? photo.path : `file://${photo.path}`;
        setCapturedImage(imagePath);
        setShowManual(false);
      } catch (err) {
        AppAlert.show('Error', 'Failed to capture image. Please try again.');
      }
    }
  };

  const handleBackPress = () => {
    setCapturedImage(null);
    setShowManual(true);
  };

  const handleAcceptImage = async () => {
    if (!capturedImage) return;

    if (advancedHaiMode) {
      navigation.navigate('AIScreenFromImageFoodRecognition', {
        image: capturedImage,
      });
      return;
    }

    setShowAnalyzingModal(true);
    const data = await analyzeFoodImage(capturedImage);
    setShowAnalyzingModal(false);
    if (data) {
      navigation.navigate('ConfirmFoodEntry', {
        image: capturedImage,
        result: data,
      });
    }
  };

  const handleRetakeImage = () => {
    setCapturedImage(null);
    setShowManual(true);
  };

  const handleHaiModeToggle = (value: boolean) => {
    if (value) {
      setShowHaiModeModal(true);
    } else {
      setAdvancedHaiMode(false);
    }
  };

  const handleConfirmHaiMode = () => {
    setAdvancedHaiMode(true);
    setShowHaiModeModal(false);
  };

  const renderCameraView = () => {
    if (!hasPermission) {
      return (
        <View style={styles.placeholderBox}>
          <AppText style={[styles.permissionText, { color: theme.text }]}>
            Camera permission is required
          </AppText>
          <TouchableOpacity style={styles.settingsButton} onPress={openSettings}>
            <AppText style={styles.settingsButtonText}>Open Settings</AppText>
          </TouchableOpacity>
        </View>
      );
    }

    if (!device) {
      return (
        <View style={styles.placeholderBox}>
          <ListFooterLoader size="large" />
          <AppText style={[styles.loadingText, { color: theme.text }]}>
            Loading camera...
          </AppText>
        </View>
      );
    }

    return (
      <View style={styles.cameraContainer}>
        <Camera
          ref={camera}
          style={styles.camera}
          device={device}
          isActive={isCameraActive && showManual}
          photo={true}
        />
        <View style={styles.overlayContainer}>
          <View style={styles.redSquare} />
        </View>
      </View>
    );
  };

  return (
    <AppView style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
      <CommonHeaderNewsContents
        type={'calories'}
        onBackPress={handleBackPress}
        menuIconPressScreen="NutritionDashboard"
      />

      <AppText style={[styles.title, { color: theme.text }]}>
        {!showManual ? 'Food Entry via Image' : 'Food Entry'}
      </AppText>

      <View style={styles.imageContainer}>
        {capturedImage ? (
          <Image
            source={{ uri: capturedImage }}
            style={styles.imagePreview}
            resizeMode="cover"
          />
        ) : (
          renderCameraView()
        )}
      </View>

      {showManual && (
        <AppText style={styles.infoText}>
          Center food  or water in red square. Then hit the red capture button.
        </AppText>
      )}

      {showManual ? (
        <>
          <AppButton
            title="Switch to Manual Entry"
            onPress={() => {
              navigation.navigate('ManualFoodEntry');
            }}
            bgColor={theme.level2}
            textColor={theme.text}
            style={styles.button}
          />
          <AppButton
            title="HAi Food Entry"
            onPress={() => {
              navigation.navigate('HaiFoodEntry');
            }}
            bgColor={theme.level2}
            textColor={theme.text}
            style={styles.button}
          />
        </>
      ) : (
        <View style={styles.actionButtonsContainer}>
          <View style={styles.accuracyIndicatorContainer}>
            <View style={styles.accuracyTopRow}>
              <AppText style={[styles.accuracyTitle, { color: theme.text }]}>Accuracy Confidence Indicator</AppText>
              <View style={styles.haiModeContainer}>
                <AppText style={[styles.advancedLabel, { color: theme.text }]}>Advanced HAi Mode</AppText>
                <Switch
                  value={advancedHaiMode}
                  onValueChange={handleHaiModeToggle}
                  trackColor={{ false: Colors.gray, true: Colors.red1 }}
                  thumbColor={Colors.white}
                  style={styles.haiSwitch}
                />
              </View>
            </View>
            <View style={styles.accuracyMiddleRow}>
              <View style={styles.accuracyLeftContent}>
                <AppText style={[styles.accuracyLabel, { color: theme.text }]}>Estimated Accuracy</AppText>
                <AppText style={[styles.accuracyPercentage, { color: theme.text }]}>{accuracyPercentage}%</AppText>
              </View>

            </View>
            <AppText style={[styles.accuracyHint, { color: theme.text }]}>
              Answer a few questions to improve accuracy. Toggle on Advanced HAi Mode
            </AppText>
          </View>

          <View style={styles.buttonViewStyles}>
            <AppButton
              title="Accept Image"
              onPress={handleAcceptImage}
              bgColor={Colors.red1}
              textColor={Colors.white}
              style={styles.actionButton}
            />
            <AppButton
              title="Retake Image"
              onPress={handleRetakeImage}
              bgColor={Colors.red1}
              textColor={Colors.white}
              style={styles.actionButton}
            />
          </View>
        </View>
      )}

      {showManual && hasPermission && device && (
        <TouchableOpacity
          style={[styles.cameraButton, { bottom: screenHeight * 0.12 }]}
          onPress={capturePhoto}>
          <CameraIcon fill={Colors.black} height={30} width={30} />
        </TouchableOpacity>
      )}

      <Modal
        visible={showAnalyzingModal}
        transparent
        animationType="fade"
        onRequestClose={() => { }}>
        <View style={styles.modalOverlay}>
          <View style={[styles.analyzingModalContent, { backgroundColor: theme.appBackground2 }]}>
            <FastImage
              source={gifs.Loading}
              style={styles.loadingGif}
              resizeMode={FastImage.resizeMode.contain}
            />
            <View style={styles.analyzingTextBox}>
              <AppText style={[styles.analyzingText, { color: theme.text }]}>
                Analyzing.. Preparing to log.{'\n'}This may take a minute
              </AppText>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showHaiModeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowHaiModeModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.haiModeModalContent, { backgroundColor: theme.appBackground2 }]}>
            <AppText style={[styles.haiModeModalTitle, { color: theme.text }]}>
              Enable Advanced HAi Mode?
            </AppText>
            <AppText style={[styles.haiModeModalMessage, { color: theme.text }]}>
              Advanced HAi Mode provides improved accuracy by asking you a few questions about your food. Do you want to enable it?
            </AppText>
            <View style={styles.haiModeModalButtonRow}>
              <TouchableOpacity
                style={[styles.haiModeModalButton, styles.haiModeCancelButton, { backgroundColor: theme.appBackground4 }]}
                onPress={() => setShowHaiModeModal(false)}>
                <AppText style={[styles.haiModeModalButtonText, { color: theme.text }]}>
                  Cancel
                </AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.haiModeModalButton, styles.haiModeConfirmButton]}
                onPress={handleConfirmHaiMode}>
                <AppText style={[styles.haiModeModalButtonText, { color: Colors.white }]}>
                  Enable
                </AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <AppLoader visible={loading} />
    </AppView>
  );
};

export default FoodEntry;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontFamily: Fonts.DrukWideBold,
    fontSize: moderateScale(18),
    textAlign: 'center',
    marginVertical: moderateScale(10),
  },
  infoText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(10),
    textAlign: 'center',
    marginTop: moderateScale(5),
  },
  imageContainer: {
    width: '100%',
    height: moderateScale(310),
    marginTop: moderateScale(15),
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  cameraContainer: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  camera: {
    width: '100%',
    height: '100%',
  },
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  redSquare: {
    width: '70%',
    height: '70%',
    borderWidth: 5,
    borderColor: Colors.gray,
    borderRadius: 33,
  },
  placeholderBox: {
    width: '90%',
    height: '100%',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.red1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
    textAlign: 'center',
    marginBottom: moderateScale(16),
  },
  settingsButton: {
    backgroundColor: Colors.red1,
    paddingHorizontal: moderateScale(20),
    paddingVertical: moderateScale(10),
    borderRadius: 8,
  },
  settingsButtonText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
  },
  loadingText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
    marginTop: moderateScale(12),
  },
  button: {
    width: '70%',
    alignSelf: 'center',
    marginTop: moderateScale(20),
    paddingVertical: moderateScale(12)
  },
  actionButtonsContainer: {
    flexDirection: 'column',
    justifyContent: 'space-around',
    marginTop: moderateScale(5),
    width: '100%',
    alignSelf: 'center',
  },
  buttonViewStyles: {
    paddingHorizontal: '8%',
  },
  actionButton: {
    width: '100%',
    alignSelf: 'center',
    marginVertical: moderateScale(12),
  },
  accuracyIndicatorContainer: {
    marginBottom: moderateScale(20),
    paddingHorizontal: moderateScale(8),
  },
  accuracyTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accuracyMiddleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: moderateScale(-10),
  },
  accuracyLeftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: '25%'
  },
  haiModeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  accuracyTitle: {
    fontFamily: Fonts.OutfitLight,
    fontSize: moderateScale(12),
  },
  accuracyLabel: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(9),
    marginRight: moderateScale(6),
  },
  accuracyPercentage: {
    fontFamily: Fonts.OutfitExtraBold,
    fontSize: moderateScale(16),
  },
  accuracyHint: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(7),
    marginTop: moderateScale(-4),
    marginLeft: '25%'
  },
  advancedLabel: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(8),
    width: 50
  },
  haiSwitch: {
    transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
  },
  cameraButton: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: Colors.red10,
    padding: moderateScale(18),
    borderRadius: 100,
    height: moderateScale(62),
    width: moderateScale(62),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.blackOverlay40,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  loaderBox: {
    width: moderateScale(120),
    height: moderateScale(120),
    backgroundColor: Colors.white,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.black18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  haiModeModalContent: {
    width: '85%',
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
    alignItems: 'center',
  },
  haiModeModalTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    marginBottom: moderateScale(10),
    textAlign: 'center',
  },
  haiModeModalMessage: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
    textAlign: 'center',
    marginBottom: moderateScale(20),
  },
  haiModeModalButtonRow: {
    flexDirection: 'row',
    gap: moderateScale(12),
  },
  haiModeModalButton: {
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(30),
    borderRadius: moderateScale(10),
  },
  haiModeCancelButton: {
    backgroundColor: Colors.gray,
  },
  haiModeConfirmButton: {
    backgroundColor: Colors.red1,
  },
  haiModeModalButtonText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
  },
  analyzingModalContent: {
    width: '80%',
    borderRadius: moderateScale(16),
    padding: moderateScale(24),
    alignItems: 'center',
  },
  analyzingLoader: {
    marginBottom: moderateScale(20),
  },
  analyzingTextBox: {
    width: '100%',
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    alignItems: 'center',
  },
  analyzingText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
    textAlign: 'center',
    lineHeight: moderateScale(22),
  },
  loadingGif: {
    width: moderateScale(60),
    height: moderateScale(60),
    justifyContent: 'center'
  },
});
