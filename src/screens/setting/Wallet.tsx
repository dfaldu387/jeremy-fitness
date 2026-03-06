import { Keyboard, StyleSheet, TextInput, TouchableOpacity, View, Alert, ActivityIndicator } from 'react-native';
import React, { useState, useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTheme } from '@context/ThemeContext';
import { AppBackClose, AppText, AppView } from '@components/shared';
import { ScrollView } from 'react-native-gesture-handler';
import { Colors, Fonts, Sizes } from '@styles';
import { LocalGetHelper, LocalSetHelper } from '@helper';
import { useMetaMaskHandle } from '@customHooks';

const Wallet = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { theme, mode } = useTheme();
  const [wallet, setWallet] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const { walletAddress: mmAddress, balance, connecting, connectWallet, disconnectWallet } = useMetaMaskHandle();

  useFocusEffect(
    React.useCallback(() => {
      const loadWallet = async () => {
        const savedAddress = await LocalGetHelper.getWalletAddress();
        if (savedAddress) setWalletAddress(savedAddress);
      };
      loadWallet();
    }, [])
  );

  useEffect(() => {
    if (mmAddress) {
      LocalSetHelper.walletAddress(mmAddress);
    }
  }, [mmAddress]);

  const handleSaveWallet = async () => {
    setLoading(true);
    const finalWallet = wallet.trim() || mmAddress;

    try {
      if (!finalWallet) {
        await LocalSetHelper.walletAddress('');
        setWalletAddress('');
      } else {
        await LocalSetHelper.walletAddress(finalWallet);
        setWalletAddress(finalWallet);
      }
      setWallet('');
      navigation.goBack();
    } catch (err) {
      console.log("Error saving wallet:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleConnectNewWallet = async () => {
    setLoading(true);
    try {
      await connectWallet();
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnectWallet = async () => {
    setLoading(true);
    try {
      disconnectWallet?.();
      await LocalSetHelper.walletAddress('');
      setWalletAddress('');
      setWallet('');
    } catch (err) {
      console.log("Error disconnecting wallet:", err);
    } finally {
      setLoading(false);
    }
  };

  const finalWallet = wallet.trim() || mmAddress;
  const isSaveEnabled = finalWallet !== walletAddress;

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <AppBackClose onPress={() => navigation.goBack()} onClose={() => navigation.goBack()} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <AppText style={styles.title}>Wallet</AppText>

        {(walletAddress) && (
          <>
            <View style={[styles.statusBox, { backgroundColor: theme.appBackground3 }]}>
              <AppText style={styles.connectedText}>Connected</AppText>
              <AppText style={styles.walletText}>
                {walletAddress && `${walletAddress.slice(0, 6)}....${walletAddress.slice(-4)}`}
              </AppText>
            </View>

            <TouchableOpacity style={styles.disconnectBtn} onPress={handleDisconnectWallet} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <AppText style={styles.disconnectText}>Disconnect & Connect New Wallet</AppText>
              )}
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity
          style={[styles.walletInput, { backgroundColor: theme.appBackground3 }]}
          onPress={handleConnectNewWallet}
          disabled={loading}>
          {loading && connecting ? (
            <ActivityIndicator size="small" color={Colors.gray13} />
          ) : (
            <AppText style={styles.walletInputText}>
              {mmAddress ? `${mmAddress.slice(0, 6)}....${mmAddress.slice(-4)}` : 'New Wallet...'}
            </AppText>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.btn,
            {
              backgroundColor: !isSaveEnabled || loading
                ? theme.appBackground1
                : Colors.red1
            }
          ]}
          onPress={handleSaveWallet}
          disabled={!isSaveEnabled || loading}>
          {loading && !connecting ? (
            <ActivityIndicator color={mode === 'light' ? Colors.red1 : Colors.white} />
          ) : (
            <AppText
              style={[
                styles.saveText,
                { color: !isSaveEnabled || loading
                  ? (mode === 'light' ? Colors.gray8 : Colors.gray12)
                  : Colors.white }
              ]}>
              Save Changes
            </AppText>
          )}
        </TouchableOpacity>

        {balance && (
          <AppText style={styles.balanceText}>
            Balance: {balance} ETH
          </AppText>
        )}
      </ScrollView>
    </AppView>
  );
};

export default Wallet;

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  scrollContent: {
    padding: Sizes.padding1
  },
  title: {
    fontSize: 20,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginVertical: Sizes.padding2,
    marginBottom: 70
  },
  statusBox: {
    borderRadius: 12,
    padding: Sizes.padding2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Sizes.padding2
  },
  connectedText: {
    color: Colors.intakeGreen,
    fontFamily: Fonts.OutfitMedium,
    fontSize: 15
  },
  walletText: {
    color: Colors.placeholderGray,
    fontFamily: Fonts.OutfitMedium,
    fontSize: 15
  },
  balanceText: {
    color: Colors.placeholderGray,
    fontFamily: Fonts.OutfitMedium,
    fontSize: 15,
    textAlign: 'center',
    marginTop: Sizes.padding2
  },
  disconnectBtn: {
    backgroundColor: Colors.red8,
    borderRadius: 12,
    paddingVertical: Sizes.padding2,
    paddingHorizontal: Sizes.padding3,
    marginBottom: 70
  },
  disconnectText: {
    textAlign: 'center',
    fontSize: 16,
    fontFamily: Fonts.OutfitBold
  },
  walletInput: {
    borderRadius: 12,
    paddingHorizontal: Sizes.padding2,
    paddingVertical: Sizes.padding1,
    marginBottom: Sizes.padding2
  },
  walletInputText: {
    color: Colors.gray13,
  },
  btn: {
    borderWidth: 2,
    borderColor: Colors.red1,
    borderRadius: 13,
    padding: Sizes.padding2,
    marginTop: Sizes.large
  },
  saveText: {
    textAlign: 'center',
    fontFamily: Fonts.OutfitBold,
    fontSize: 17
  },
});
