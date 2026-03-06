import React, { useState } from 'react';
import { View, Image, ScrollView, TouchableOpacity, StyleSheet, Modal, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { AppAlert, AppBackClose, AppIcons, AppLoader, AppText, AppView } from '@components/shared';
import { Colors, Fonts, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import images from '@images/index';
import { LocalGetHelper, LocalSetHelper } from '@helper';
import ProfileMenuItem from '@components/custom/CustomProfileMenu';
import ImagePicker from 'react-native-image-crop-picker';
import { PROFILE_IMAGE_PATH } from '../../../config';
import { moderateScale } from 'react-native-size-matters';
import { useProfilePicture } from '@customHooks';
import { DeviceSync, Giveaways, Information, Invite, Star, Lock, Membership, Notification, Reminders, UserProfile, Wallet, MenuCoachingPortal } from '@svgs/index';

const Profile = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme, mode } = useTheme();
  const [user, setUser] = useState<any>({});
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { loading, error, fetchProfilePicture, uploadProfilePicture } = useProfilePicture();

  const loadProfileData = async () => {
    const profile = LocalGetHelper.getUserProfile();
    setUser(profile);

    try {
      const filename = await fetchProfilePicture();
      setProfileImage(filename);
    } catch (err) {
      console.log('Error fetching profile picture:', err);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadProfileData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfileData();
    setRefreshing(false);
  };

  const handlePickImage = () => {
    setImageModalVisible(true);
  };

  const openCamera = async () => {
    try {
      const image = await ImagePicker.openCamera({
        width: 300,
        height: 300,
        cropping: true,
        compressImageQuality: 0.5,
      });
      if (image) {
        await handleUpload(image);
      }
    } catch (err) {
      setImageModalVisible(false);
    }
  };

  const openGallery = async () => {
    ImagePicker.openPicker({
      width: 300,
      height: 300,
      cropping: true,
      compressImageQuality: 0.5,
    }).then((image) => {
      if (image) {
        handleUpload(image);
      }
    })
      .catch(err => {
        setImageModalVisible(false)
      });
  };

  const handleUpload = async (image: any) => {
    setImageModalVisible(false);
    try {
      await uploadProfilePicture(image);
      AppAlert.show("Success", "Profile picture uploaded!");
      setTimeout(async () => {
        const filename = await fetchProfilePicture();
        setProfileImage(filename);
      }, 100);
    } catch (err: any) {
      const message = typeof err === 'string' ? err : err.message || JSON.stringify(err);
      AppAlert.show("Error", message);
    }
  };

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      LocalSetHelper.delete();
      navigation.reset({ index: 0, routes: [{ name: 'IntroScreen' }] });
    } catch (err) {
      console.log(err);
    } finally {
      setTimeout(() => {
        setLogoutLoading(false);
      }, 1000);
    }
  }

  const menuItems = [
    {
      id: 1,
      title: "Account Info",
      subtitle: "Edit your account information",
      icon: <UserProfile fill={theme.text} height={30} width={30} />,
      onPress: () => navigation.navigate("AccountInfo"),
    },
    {
      id: 2,
      title: "Personl Health Information",
      subtitle: "Edit your health history",
      icon: <Information fill={theme.text} height={30} width={30} />,
      onPress: () => { },
    },
    {
      id: 3,
      title: "Password",
      subtitle: "Change your password",
      icon: <Lock fill={theme.text} height={30} width={30} />,
      onPress: () => navigation.navigate("PasswordSetting"),
    },
    {
      id: 4,
      title: "Wallet",
      subtitle: "Change your Bitcoin wallet",
      icon: <Wallet fill={theme.text} height={25} width={25} />,
      onPress: () => navigation.navigate("Wallet"),
    },
    {
      id: 5,
      title: "Notifications",
      subtitle: "Edit notification preferences",
      icon: <Notification fill={theme.text} height={22} width={22} />,
      onPress: () => navigation.navigate("NotificationsSetting"),
    },
    {
      id: 6,
      title: "Invite Friends",
      subtitle: "Change a life",
      icon: <Invite fill={theme.text} height={24} width={24} />,
      onPress: () => navigation.navigate("InviteFriends"),
    },
    {
      id: 7,
      title: "Giveaways",
      subtitle: "Enter giveaways",
      icon: <Giveaways fill={theme.text} height={28} width={28} />,
      onPress: () => navigation.navigate("Giveaways"),
    },
    {
      id: 8,
      title: "Reminders",
      subtitle: "Turn on and off reminders",
      icon: <Reminders fill={theme.text} height={30} width={30} />,
      onPress: () => navigation.navigate("Reminders"),
    },
    {
      id: 9,
      title: "Legend MP",
      subtitle: "Enter MP Code",
      icon: <Star fill={theme.text} height={30} width={30} />,
      onPress: () => navigation.navigate("LegendMP"),
    },
    {
      id: 10,
      title: "Membership",
      subtitle: "Manage Membership / Subscription",
      icon: <Membership fill={theme.text} height={30} width={30} />,
      onPress: () => navigation.navigate("Membership"),
    },
    {
      id: 11,
      title: "Device Sync",
      subtitle: "Sync to Mobile and Wearable Devices",
      icon: <DeviceSync fill={theme.text} height={30} width={30} />,
      onPress: () => navigation.navigate("DeviceSync"),
    },
  ];

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <AppLoader visible={logoutLoading} />
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={[styles.headerIcon, { backgroundColor: theme.profileIconBg }]}
          onPress={() => navigation.goBack()}>
          <AppIcons type="Entypo" name="chevron-left" size={25} color={Colors.red1} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.headerIcon, { backgroundColor: theme.profileIconBg }]}
          onPress={() => navigation.navigate('HomeMenuDrawer')}>
          <MenuCoachingPortal fill={theme.icons} height={19} width={19} />
        </TouchableOpacity>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <AppText style={[styles.profileName, styles.profileText]}>Profile</AppText>
        <View style={styles.profileSection}>
          <View style={styles.badgeContainer}>
            <View style={styles.profileImageWrapper} >
              <Image
                source={
                  profileImage
                    ? { uri: PROFILE_IMAGE_PATH + profileImage }
                    : images.profileDefault
                }
                onError={() => setProfileImage(null)}
                style={styles.profileImage}
              />
            </View>
            <TouchableOpacity
              onPress={handlePickImage}
              style={[styles.addImageButton, { backgroundColor: theme.appBackground }]}>
              <View style={styles.addImageIconContainer}>
                <AppIcons type="MaterialIcons" name="add" size={23} color={Colors.white} />
              </View>
            </TouchableOpacity>
          </View>
          <AppText style={[styles.profileName, styles.profileNameSpacing]}>{user?.name}</AppText>
          <AppText style={styles.profileEmail}>{user?.email}</AppText>
        </View>

        {/* <View style={styles.levelContainer}>
          <View style={styles.levelImageTopContainer}>
            <Image source={images.Level} style={styles.levelImage} />
          </View>
          <View style={styles.levelBadge}>
            <AppText style={styles.levelText}>Level 2</AppText>
          </View>
          <LevelSVG fill1={theme.appBackground3} fill2={theme.level1} fill3={theme.level2} width={Sizes.Width - 15} />
          <View style={styles.levelPointBottomContainer}>
            <LevelPoint1 />
          </View>
        </View> */}

        <View style={styles.menuSection}>
          {menuItems.map((item) => (
            <ProfileMenuItem
              key={item.id}
              icon={item.icon}
              title={item.title}
              subtitle={item.subtitle}
              onPress={item.onPress}
            // iconBgColor={item.iconBgColor}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <AppIcons type="FontAwesome" name="power-off" size={24} color={Colors.white} />
          <AppText style={styles.logoutText}>Logout</AppText>
        </TouchableOpacity>

        <View style={styles.bottomSpacing} />
      </ScrollView>
      <Modal
        animationType="slide"
        transparent={true}
        visible={imageModalVisible}
        onRequestClose={() => setImageModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: theme.appBackground }]}>
            <AppText style={styles.modalTitle}>Select Image</AppText>

            <TouchableOpacity
              style={[styles.modalButton, styles.modalButtonWithIcon, { backgroundColor: theme.level2 }]}
              onPress={() => {
                openCamera();
              }}>
              <AppIcons type="FontAwesome" name="camera" size={20} color={Colors.red1} />
              <AppText style={styles.modalButtonText}>Camera</AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.modalButtonWithIcon, { backgroundColor: theme.level2 }]}
              onPress={() => {
                openGallery();
              }}>
              <AppIcons type="FontAwesome" name="image" size={20} color={Colors.red1} />
              <AppText style={styles.modalButtonText}>Gallery</AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.modalCancelButton]}
              onPress={() => setImageModalVisible(false)}>
              <AppText style={[styles.modalButtonText, styles.modalCancelButtonText]}>Cancel</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <AppLoader visible={loading} />
    </AppView>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Sizes.padding2,
    paddingTop: Sizes.padding3,
  },
  headerIcon: {
    padding: moderateScale(6),
    borderRadius: moderateScale(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  profileText: {
    textAlign: 'center',
    marginTop: Sizes.padding2
  },
  closeButton: {
    borderRadius: Sizes.radius,
    height: 35,
    width: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Sizes.padding1
  },
  profileSection: {
    alignItems: 'center',
    marginTop: Sizes.padding1
  },
  badgeContainer: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  badgeImage: {
    width: 110,
    height: 110,
    position: 'absolute',
    zIndex: 1
  },
  profileImageWrapper: {
    borderWidth: 3,
    borderColor: Colors.red1,
    borderRadius: 80,
    overflow: 'hidden',
    marginTop: 14,
    marginBottom: 4,
    height: 150,
    width: 150
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 31
  },
  profileName: {
    fontWeight: 'bold',
    fontSize: 20,
    marginTop: 6,
    fontFamily: Fonts.SyneBold
  },
  profileEmail: {
    color: Colors.gray14,
    fontSize: 14,
    fontFamily: Fonts.OutfitMedium,
    marginTop: 5
  },
  levelContainer: {
    alignItems: 'center',
    marginTop: Sizes.padding1
  },
  levelBadge: {
    position: 'absolute',
    top: 20,
    zIndex: 20,
    left: 90
  },
  levelText: {
    fontWeight: '900',
    fontSize: 13,
    fontFamily: Fonts.DrukWideBold,
  },
  menuSection: {
    marginVertical: Sizes.padding1,
    paddingHorizontal: Sizes.padding2,
    gap: moderateScale(4)
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: Sizes.padding2,
    gap: Sizes.padding2
  },
  logoutButton: {
    backgroundColor: Colors.red1,
    borderRadius: 16,
    margin: 16,
    paddingVertical: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Sizes.padding2
  },
  logoutText: {
    fontSize: moderateScale(17),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.black17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '80%',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    marginBottom: moderateScale(20),
    color: Colors.red1,
  },
  modalButton: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
    marginVertical: 5,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  addImageButton: {
    padding: 3,
    borderRadius: 30,
    position: 'relative',
    top: -7,
  },
  addImageIconContainer: {
    backgroundColor: Colors.red1,
    padding: 3,
    borderRadius: Sizes.padding1,
  },
  profileNameSpacing: {
    paddingTop: Sizes.padding3,
  },
  bottomSpacing: {
    paddingBottom: 100,
  },
  modalButtonWithIcon: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  modalCancelButton: {
    backgroundColor: Colors.gray3,
  },
  modalCancelButtonText: {
    color: Colors.black,
  },
  levelImageTopContainer: {
    position: 'absolute',
    top: 14,
    left: 27,
  },
  levelImage: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
  },
  levelPointBottomContainer: {
    position: 'absolute',
    bottom: 26,
    left: 60,
  },
});
