import React, { PropsWithChildren } from 'react'
import { View, Modal, TouchableOpacity, ViewStyle, StyleSheet } from 'react-native'
import { Colors, Fonts, Sizes } from '../../styles';
import AppText from './AppText';

type SectionProps = PropsWithChildren<{
  visible: boolean,
  isRightTitle?: boolean,
  setIsVisible: Function,
  height?: any | '50%',
  title?: string,
  style?: ViewStyle,
  leftTitle?: string,
  rightTitle?: string,
  leftPress?: Function | any,
  rightPress?: Function | any,
}>;

function AppModal({ children, visible, style, setIsVisible, isRightTitle, leftTitle, leftPress, rightTitle, rightPress, height, title }: SectionProps): React.JSX.Element {
  let isHeight = Boolean(height);
  return (
    <Modal visible={visible} animationType='slide' transparent={true} onRequestClose={() => setIsVisible()} >
      <TouchableOpacity style={styles.overlay} onPress={() => setIsVisible()} />
      <View style={[styles.modalContent, style, isHeight && { height: height }]}>
        <View style={[styles.header, { justifyContent: Boolean(leftTitle && rightTitle) ? 'space-between' : 'center' }]}>
          {Boolean(rightTitle) && <TouchableOpacity onPress={() => leftPress ? leftPress() : setIsVisible()}>
            <AppText style={styles.actionText}>{leftTitle}</AppText>
          </TouchableOpacity>}
          {Boolean(title) ? <AppText style={styles.titleText}>{title}</AppText> : <View style={styles.handleBar} />}
          {Boolean(rightTitle) && <TouchableOpacity onPress={() => rightPress ? rightPress() : setIsVisible()}>
            <AppText style={styles.actionText}>{rightTitle}</AppText>
          </TouchableOpacity>}
          {isRightTitle && <TouchableOpacity style={styles.cancelButton} onPress={() => setIsVisible()}>
            <AppText style={styles.actionText}>Cancel</AppText>
          </TouchableOpacity>}
        </View>
        {children}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.black16,
  },
  modalContent: {
    backgroundColor: Colors.white2,
    maxHeight: '90%',
    width: '100%',
    paddingVertical: Sizes.padding2,
    paddingBottom: Sizes.padding1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: Sizes.padding3,
    paddingHorizontal: Sizes.padding1,
  },
  actionText: {
    color: Colors.primary2,
    fontSize: Sizes.h3,
  },
  titleText: {
    fontSize: Sizes.h3,
    fontFamily: Fonts.OutfitBold,
  },
  handleBar: {
    width: 160,
    height: 2.3,
    borderRadius: 10,
    backgroundColor: Colors.white,
  },
  cancelButton: {
    position: 'absolute',
    right: 10,
    top: 0,
  },
});

export default AppModal