import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';
import { TextEncoder, TextDecoder } from 'text-encoding';
if (!global.TextEncoder) global.TextEncoder = TextEncoder;
if (!global.TextDecoder) global.TextDecoder = TextDecoder;

import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Alert,
  AppState,
  AppStateStatus,
  Linking,
  Modal,
  Text,
} from 'react-native';
import { AppBack, AppButton, AppLoader, AppText, AppView } from '../../components/shared';
import { Colors, Sizes, Fonts } from '../../styles';
import { useNavigation } from '@react-navigation/native';
import { moderateScale } from 'react-native-size-matters';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UniversalProvider } from '@walletconnect/universal-provider';
import { PROJECT_ID, RPC_URL } from '../../../config';
import { useTheme } from '@context/ThemeContext';
import { useMetaMaskHandle } from '@customHooks';

let globalProvider: any = null;

const ConnectWallet = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [wcUri, setWcUri] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const appState = useRef<AppStateStatus>(AppState.currentState);

  const { walletAddress, connecting, connectWallet, disconnectWallet } = useMetaMaskHandle();
  const activeAddress = walletAddress || address;

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, []);

  const handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
      setShowModal(false);
      await restoreSession();
    }
    appState.current = nextAppState;
  };

  const getProvider = async () => {
    if (!globalProvider) {
      globalProvider = await UniversalProvider.init({
        projectId: PROJECT_ID,
        metadata: {
          name: 'My RN Dapp',
          description: 'React Native WalletConnect v2',
          url: 'https://mydapp.com',
          icons: ['https://mydapp.com/icon.png'],
        },
        storageOptions: { asyncStorage: AsyncStorage },
      });

      globalProvider.on('display_uri', (uri: string) => {
        setWcUri(uri);
        setShowModal(true);
      });
    }
    return globalProvider;
  };

  const handleAccounts = (accounts?: string[] | undefined) => {
    if (accounts?.length > 0) {
      let acc = accounts[0];
      if (acc.includes(':')) acc = acc.split(':')[2];
      setAddress(acc);
    }
  };

  const restoreSession = async () => {
    try {
      const provider = await getProvider();
      if (provider.session) {
        const accounts = provider.session.namespaces?.eip155?.accounts;
        if (accounts && accounts.length > 0) {
          handleAccounts(accounts);
        }
      }
    } catch (e) {
      console.log('Restore session error:', e);
    }
  };

  const waitForAccounts = async (provider: any, maxTries = 10, delay = 1000) => {
    for (let i = 0; i < maxTries; i++) {
      try {
        const accounts = await provider.request({ method: 'eth_requestAccounts' });
        if (accounts?.length > 0) return accounts[0];
      } catch (error) {
        console.error('Error fetching accounts:', error);
      }
      await new Promise(res => setTimeout(res, delay));
    }
    return null;
  };

  const connectWalletMultiple = async () => {
    setLoading(true);
    try {
      const provider = await getProvider();

      await provider.connect({
        namespaces: {
          eip155: {
            methods: [
              "eth_sendTransaction",
              "eth_signTransaction",
              "eth_sign",
              "personal_sign",
              "eth_signTypedData",
            ],
            chains: [
              "eip155:1",     // Ethereum Mainnet
              "eip155:137",   // Polygon Mainnet
              "eip155:43114", // Avalanche C-Chain
              "eip155:80001", // Polygon Mumbai
              "eip155:56",    // BSC (VE)
            ],
            events: ["chainChanged", "accountsChanged"],
            rpcMap: {
              1: "https://rpc.ankr.com/eth",
              137: "https://polygon-rpc.com",
              43114: "https://api.avax.network/ext/bc/C/rpc",
              80001: RPC_URL, // Your Mumbai RPC
              56: "https://bsc-dataseed.binance.org",
            },
          },
        },
        skipPairing: false,
      });

      const acc = await waitForAccounts(provider);
      if (acc) setAddress(acc.includes(":") ? acc.split(":")[2] : acc);

    } catch (e: any) {
      Alert.alert("Failed to connect wallet");
    } finally {
      setLoading(false);
      setShowModal(false);
    }
  };

  const disconnectWalletMultiple = async () => {
    setLoading(true);
    try {
      const provider = await getProvider();
      await provider.disconnect();
      setAddress(null);
      setWcUri(null);
      setShowModal(false);
    } finally {
      setLoading(false);
    }
  };

  const openWallet = async (wallet: string) => {
    if (!wcUri) return;
    let deep = '';
    let universal = '';
    switch (wallet) {
      case 'metamask':
        deep = `metamask://wc?uri=${encodeURIComponent(wcUri)}`;
        universal = `https://metamask.app.link/wc?uri=${encodeURIComponent(wcUri)}`;
        break;
      case 'trust':
        deep = `trust://wc?uri=${encodeURIComponent(wcUri)}`;
        universal = `https://link.trustwallet.com/wc?uri=${encodeURIComponent(wcUri)}`;
        break;
      case 'rainbow':
        deep = `rainbow://wc?uri=${encodeURIComponent(wcUri)}`;
        universal = `https://rnbwapp.com/wc?uri=${encodeURIComponent(wcUri)}`;
        break;
      case 'zerion':
        deep = `zerion://wc?uri=${encodeURIComponent(wcUri)}`;
        universal = `https://wallet.zerion.io/wc?uri=${encodeURIComponent(wcUri)}`;
        break;
    }
    try {
      const canOpen = await Linking.canOpenURL(deep);
      if (canOpen) await Linking.openURL(deep);
      else await Linking.openURL(universal);
    } catch {
      Alert.alert('Error', `Unable to open ${wallet} wallet`);
    }
  };

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <AppLoader visible={loading} />
      <AppBack onPress={() => navigation.goBack()} />

      <View style={styles.header}>
        <AppText style={styles.title}>Connect{'\n'}Wallet</AppText>
      </View>

      <View style={styles.walletContainer}>
        <AppButton
          title={walletAddress ? 'MetaMask Connected' : 'MetaMask'}
          onPress={() => {
            walletAddress ? disconnectWallet() : connectWallet();
          }}
          textColor={Colors.white}
          align="left"
        />

        <AppButton
          title={address ? 'WalletConnect Connected' : 'WalletConnect'}
          onPress={connectWalletMultiple}
          textColor={Colors.white}
          align="left"
        />
      </View>

      {activeAddress && (
        <View style={styles.walletInfo}>
          <AppText style={styles.walletText}>
            Wallet Address: {activeAddress.slice(0, 6)}...{activeAddress.slice(-4)}
          </AppText>
        </View>
      )}

      <View style={styles.footer2}>
        <AppText style={[styles.footerText, { paddingHorizontal: Sizes.large }]}>
          {'Don’t See Your Wallet? Login With Email Below'}
        </AppText>
        <AppButton
          title="Login Using Email"
          onPress={() => {
            if (activeAddress) {
              navigation.navigate('LogInScreen', { walletAddress: activeAddress });
            } else {
              navigation.navigate('LogInScreen');
            }
          }}
          bgColor={Colors.red1}
          textColor={Colors.white}
        />
        <View style={[styles.footer, { paddingTop: Sizes.padding3 }]}>
          <AppText style={styles.footerText}>Don’t Have An Account?</AppText>
          <TouchableOpacity onPress={() => navigation.navigate('SignUpScreen')}>
            <AppText style={styles.footerTextLink}>Sign Up</AppText>
          </TouchableOpacity>
        </View>
      </View>
      <Modal visible={showModal} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalBackground}
          activeOpacity={1}
          onPress={() => setShowModal(false)}>
          <View style={styles.bottomModal}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Scan QR or Select Wallet</Text>
            {wcUri && <QRCode value={wcUri} size={150} style={styles.margin} />}
            {['metamask', 'trust', 'rainbow', 'zerion'].map(wallet => (
              <TouchableOpacity key={wallet} style={styles.walletBtn} onPress={() => openWallet(wallet)}>
                <Text style={[styles.btnText, { color: theme.text }]}>
                  {wallet === 'metamask'
                    ? '🦊  MetaMask'
                    : wallet === 'trust'
                      ? '🛡  Trust Wallet'
                      : wallet === 'rainbow'
                        ? '🌈  Rainbow'
                        : '📊  Zerion'}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.close} onPress={() => { setShowModal(false); setLoading(false) }}>
              <Text style={[styles.btnText, { color: theme.text }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </AppView>
  );
};

export default ConnectWallet;

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: Sizes.padding1,
    paddingTop: Sizes.large,
  },
  title: {
    fontSize: Sizes.h1,
    fontFamily: Fonts.SyneBold,
  },
  walletContainer: {
    paddingTop: Sizes.padding3,
    alignItems: 'center',
    gap: moderateScale(20),
    paddingHorizontal: Sizes.padding1,
  },
  walletInfo: {
    marginTop: Sizes.padding2,
    gap: moderateScale(15),
  },
  walletText: {
    fontSize: Sizes.h5,
    color: Colors.red1,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
  },
  footer2: {
    paddingHorizontal: Sizes.padding1,
    position: 'absolute',
    bottom: Sizes.large,
    gap: Sizes.padding1,
    width: '100%',
    alignItems: 'center',
  },
  footerText: {
    fontSize: Sizes.h6,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  footerTextLink: {
    fontSize: Sizes.h4,
    fontFamily: Fonts.SyneBold,
    color: Colors.red1,
    paddingTop: Sizes.base,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: Colors.black18,
    justifyContent: 'flex-end',
  },
  bottomModal: {
    backgroundColor: Colors.darkBg,
    paddingTop: moderateScale(20),
    paddingBottom: moderateScale(40),
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: moderateScale(18),
    marginBottom: moderateScale(20),
    fontFamily: Fonts.SyneBold,
  },
  walletBtn: {
    width: '60%',
    backgroundColor: Colors.red9,
    paddingVertical: moderateScale(14),
    borderRadius: 12,
    marginVertical: moderateScale(8),
    alignItems: 'center',
  },
  btnText: {
    fontSize: Sizes.h5,
    fontFamily: Fonts.SyneBold,
    fontWeight: '600'
  },
  close: {
    width: '90%',
    backgroundColor: Colors.gray12,
    paddingVertical: moderateScale(14),
    borderRadius: 12,
    marginTop: moderateScale(15),
    alignItems: 'center',
  },
  margin: {
    marginBottom: moderateScale(20)
  }
});
