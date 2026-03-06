import { SafeAreaView, StyleSheet, View } from 'react-native'
import React from 'react'
import { AppBack, AppText } from '../../components/shared'
import { useTheme } from '../../context/ThemeContext'
import { useNavigation } from '@react-navigation/native'
import { Fonts, Sizes } from '../../styles'
import LinkIcon from '../../asset/svgs/link.svg';

const Connecting = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.appBackground }]}>
      <AppBack onPress={() => navigation.goBack()} />
      <View style={styles.header}>
        <LinkIcon width={85} height={85} />
        <AppText style={styles.title}>{'Connect\nWallet'}</AppText>
        <AppText style={styles.description}>You will be directed to your wallets mobile app to approve the connection.After the transaction is approved you can close that app and continue in Sapien Eleven.</AppText>
      </View>
    </SafeAreaView>
  )
}

export default Connecting

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Sizes.padding1,
    justifyContent: 'center',
  },
  title: {
    fontSize: Sizes.h1,
    fontFamily: Fonts.SyneBold,
    paddingTop: Sizes.padding1,
    textAlign: 'center',
  },
  description: {
    fontSize: Sizes.h5,
    fontFamily: Fonts.SyneBold,
    paddingTop: Sizes.padding1,
    textAlign: 'center',
  },
});