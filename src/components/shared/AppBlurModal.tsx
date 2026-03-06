import React from 'react'
import { Modal, StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native'
import { Sizes, Colors } from '../../styles';
import { BlurView } from '@react-native-community/blur';

interface AppBlurModalProps {
  visible: boolean;
  setIsVisible: () => void;
  children: React.ReactNode;
  style?: ViewStyle;
}

const AppBlurModal = ({ children, visible, setIsVisible, style }: AppBlurModalProps) => {
  return (
    <Modal visible={visible} animationType='fade' transparent={true}>
      <View style={styles.absoluteFill}>
        {/* <BlurView blurType='dark' blurAmount={15} style={styles.absoluteFill} /> */}
        <View style={styles.touchableOverlay} />
        <View style={[styles.centeredView, style]}>{children}</View>
      </View>
    </Modal>
  );
};

export default AppBlurModal

const styles = StyleSheet.create({
  absoluteFill: {
    flex: 1,
    position: 'absolute',
    width: '100%',
    height: '100%',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  touchableOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.black16,
  },
  centeredView: {
    width: '100%',
    alignItems: 'center',
    zIndex: 2,
  },
});