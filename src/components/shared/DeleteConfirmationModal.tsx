import React from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts } from '../../styles';
import AppText from './AppText';
import AppIcons from './AppIcons';
import { useTheme } from '@context/ThemeContext';

interface DeleteConfirmationModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmButtonText?: string;
  loading?: boolean;
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  visible,
  onClose,
  onConfirm,
  title = 'Delete food item?',
  message = 'You will no longer be able to view this food item.',
  confirmButtonText = 'Confirm Delete',
  loading = false,
}) => {
  const { theme } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.modalContainer, { backgroundColor: theme.appBackground8 }]}>
              <TouchableOpacity style={[styles.backButton, { backgroundColor: theme.appBackground7 }]} onPress={onClose}>
                <View style={styles.iconWrapper}>
                  <AppIcons
                    type="MaterialIcons"
                    name="chevron-left"
                    size={24}
                    color={Colors.red1}
                  />
                </View>
              </TouchableOpacity>

              <AppText style={[styles.title, { color: theme.text }]}>{title}</AppText>
              <AppText style={[styles.message, { color: theme.text1 }]}>{message}</AppText>

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={onConfirm}
                disabled={loading}
                activeOpacity={0.8}>
                <AppText style={styles.confirmButtonText}>
                  {loading ? 'Deleting...' : confirmButtonText}
                </AppText>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(30),
    backgroundColor: Colors.black16
  },
  modalContainer: {
    borderRadius: moderateScale(16),
    paddingVertical: moderateScale(24),
    paddingHorizontal: moderateScale(20),
    width: '100%',
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: moderateScale(16),
    left: moderateScale(16),
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitBold,
    marginTop: moderateScale(10),
    marginBottom: moderateScale(12),
    textAlign: 'center',
  },
  message: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    marginBottom: moderateScale(24),
    lineHeight: moderateScale(25),
  },
  confirmButton: {
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(15),
    paddingVertical: moderateScale(18),
    paddingHorizontal: moderateScale(40),
    width: '80%',
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
});

export default DeleteConfirmationModal;
