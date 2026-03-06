import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native'
import React, { useState } from 'react'
import { AppAlert, AppBackClose, AppInputText, AppText, AppView } from '@components/shared'
import { Colors, Fonts, Sizes } from '@styles'
import { useNavigation } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '@context/ThemeContext'
import { LocalGetHelper } from '@helper'
import { useChangePassword } from '@customHooks'

const PasswordSetting = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { theme } = useTheme();
  const [oldPsw, setOldPsw] = useState('');
  const [newPsw, setNewPsw] = useState('');
  const [psw, setPsw] = useState('');

  const { updatePassword, loading } = useChangePassword();
  const handleBackPress = () => navigation.goBack();
  const user = LocalGetHelper.getUserProfile();

  const handleSaveChanges = async () => {
    if (!oldPsw || !newPsw || !psw) {
      AppAlert.show('error', 'Please fill all fields');
      return;
    }
    if (newPsw !== psw) {
      AppAlert.show('error', 'New password and confirm password do not match');
      return;
    }

    try {
      const response = await updatePassword(user?.email, oldPsw, newPsw);

      if (response?.status === true) {
        AppAlert.show('success', response?.message || 'Password updated successfully');
        setOldPsw('');
        setNewPsw('');
        setPsw('');
        navigation.goBack();
      } else {
        AppAlert.show('error', response?.message || 'Failed to update password');
      }

    } catch (err: any) {
      AppAlert.show('error', err?.message || 'Something went wrong');
    }
  };


  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <AppBackClose onPress={handleBackPress} onClose={handleBackPress} />

      <ScrollView showsVerticalScrollIndicator={false}>
        <AppText style={styles.title}>Password</AppText>
        <View style={styles.formContainer}>
          <AppInputText inputStyle={styles.inputStyle} value={oldPsw} onChangeText={setOldPsw} placeholder='Old Password . . .' isPassword={true} icon='lock' />
          <AppInputText inputStyle={styles.inputStyle} value={newPsw} onChangeText={setNewPsw} placeholder='NewPassword . . .' isPassword={true} icon='lock' />
          <AppInputText inputStyle={styles.inputStyle} value={psw} onChangeText={setPsw} placeholder='Confirm New Password . . .' isPassword={true} icon='lock' />
        </View>


        <TouchableOpacity
          style={[
            styles.btn,
            { backgroundColor: (!oldPsw || !newPsw || !psw) ? theme.appBackground1 : Colors.red1 }
          ]}
          onPress={handleSaveChanges}
          disabled={!oldPsw || !newPsw || !psw || loading}>
          <AppText style={styles.saveText}>Save Changes</AppText>
        </TouchableOpacity>

      </ScrollView>
    </AppView>
  )
}

export default PasswordSetting

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  title: {
    fontWeight: 'bold',
    fontSize: 20,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginTop: Sizes.padding2
  },
  formContainer: {
    paddingHorizontal: Sizes.padding1,
    marginTop: 75,
    marginBottom: Sizes.padding2
  },
  inputStyle: {
    color: Colors.gray
  },
  btn: {
    borderWidth: 2.3,
    borderColor: Colors.red1,
    borderRadius: 13,
    padding: Sizes.padding2,
    margin: Sizes.padding1
  },
  saveText: {
    textAlign: 'center',
    fontFamily: Fonts.OutfitBold,
    fontSize: 17
  }
})