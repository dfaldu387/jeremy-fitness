import React, { useEffect, useState } from 'react'
import { useNavigation } from '@react-navigation/native';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { AppAlert, AppBackClose, AppIcons, AppInputText, AppLoader, AppText, AppView } from '@components/shared'
import { LocalGetHelper, LocalSetHelper, StorageAuthKey } from '@helper';
import { moderateScale } from 'react-native-size-matters';
import { useUpdateNameOrEmail } from '@customHooks';

const AccountInfo = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { theme } = useTheme();

  const user = LocalGetHelper.getUserProfile();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isNameEditable, setIsNameEditable] = useState(false);
  const [isEmailEditable, setIsEmailEditable] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const { updateNameOrEmail, loading } = useUpdateNameOrEmail();

  useEffect(() => {
    setHasChanges(name !== user?.name || email !== user?.email);
  }, [name, email]);

  const handleBackPress = () => navigation.goBack();
  const handleEditName = () => setIsNameEditable(true);
  const handleEditEmail = () => setIsEmailEditable(true);

  const handleSaveChanges = async () => {
    if (!hasChanges) return;

    try {
      const payload: { name?: string; email?: string } = {};
      if (name !== user?.name) payload.name = name;
      if (email !== user?.email) payload.email = email;

      const response = await updateNameOrEmail(payload);

      if (response?.error === 'Invalid token' || response?.status === 401) {
        AppAlert.show('error', 'Session expired. Please login again.');
        LocalSetHelper.removeKey(StorageAuthKey.Login);
        setTimeout(() => {
          navigation.reset({ index: 0, routes: [{ name: 'IntroScreen' }] });
        }, 2000);
        return;
      }

      AppAlert.show('success', 'Profile updated successfully!');
      await LocalSetHelper.userProfile(response.data.user);
      setIsNameEditable(false);
      setIsEmailEditable(false);
      setHasChanges(false);
      handleBackPress();

    } catch (err: any) {
      AppAlert.show('error', err?.message || 'Failed to update profile.');
    }
  };

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <AppLoader visible={loading} />
      <AppBackClose onPress={handleBackPress} onClose={handleBackPress} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <AppText style={styles.title}>Account Info</AppText>

        <View style={styles.dividerTopView}>
          <View style={styles.nameView}>
            <View style={styles.iconContainer}>
              <AppIcons name='user' size={25} color={Colors.red1} type='FontAwesome' />
            </View>
            <AppText style={styles.texts}>
              {user?.name}
            </AppText>
          </View>

          <View style={styles.emailView}>
            <View style={styles.iconContainer}>
              <AppIcons name='email' size={25} color={Colors.red1} type='MaterialIcons' />
            </View>
            <AppText style={styles.texts}>
              {user?.email}
            </AppText>
          </View>
        </View>

        <View style={styles.inputMainView}>
          <AppInputText
            value={name}
            onChangeText={setName}
            placeholder='Change Name...'
            icon='user'
            iconType='FontAwesome'
            onEdit={handleEditName}
            editable={isNameEditable}
            inputStyle={{
              color: isNameEditable ? Colors.white : Colors.gray,
              borderRadius: 10,
              paddingHorizontal: Sizes.padding2,
            }}
          />
          <AppInputText
            value={email}
            onChangeText={setEmail}
            placeholder='Change Email...'
            icon='email'
            onEdit={handleEditEmail}
            editable={isEmailEditable}
            inputStyle={{
              color: isEmailEditable ? Colors.white : Colors.gray,
              borderRadius: 10,
              paddingHorizontal: Sizes.padding2,
            }}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.btn,
            {
              backgroundColor: hasChanges ? Colors.red1 : theme.appBackground1,
              opacity: loading ? 0.7 : 1
            }
          ]}
          onPress={handleSaveChanges}
          disabled={!hasChanges || loading}>

          <AppText style={styles.saveBtn}>
            Save Changes
          </AppText>

        </TouchableOpacity>
      </ScrollView>
    </AppView>
  )
}

export default AccountInfo;

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginTop: Sizes.padding2
  },
  btn: {
    borderWidth: 2.3,
    borderColor: Colors.red1,
    borderRadius: 13,
    padding: Sizes.padding2,
    margin: Sizes.padding1
  },
  saveBtn: {
    textAlign: 'center',
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(17)
  },
  dividerTopView: {
    paddingHorizontal: Sizes.large2,
    marginVertical: Sizes.large2
  },
  iconContainer: {
    width: moderateScale(30),
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Sizes.padding2
  },
  emailView: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  texts: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(15),
    marginLeft: Sizes.padding2
  },
  inputMainView: {
    paddingHorizontal: Sizes.padding1,
    marginBottom: Sizes.padding2
  }
})