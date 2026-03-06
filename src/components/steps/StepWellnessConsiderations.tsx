import { StyleSheet, View, TouchableOpacity, TextInput, Modal, ScrollView, Keyboard, Pressable, TouchableWithoutFeedback } from 'react-native';
import React, { useState } from 'react';
import { AppIcons, AppText } from '../shared';
import { Colors, Fonts } from '../../styles';
import { moderateScale } from 'react-native-size-matters';
import { useTheme } from '../../context/ThemeContext';

interface StepWellnessConsiderationsProps {
  selectedConsiderations: string[];
  setSelectedConsiderations: (considerations: string[]) => void;
}

const WELLNESS_OPTIONS = [
  'Cardiovascular considerations',
  'Joint or mobility considerations',
  'Metabolic considerations',
  'Neurological considerations',
  'Mental wellness considerations',
  'Prefer not to say',
  'None',
];

const StepWellnessConsiderations = ({ selectedConsiderations, setSelectedConsiderations }: StepWellnessConsiderationsProps) => {
  const { theme } = useTheme();
  const [otherText, setOtherText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const toggleOption = (option: string) => {
    if (option === 'None' || option === 'Prefer not to say') {
      setSelectedConsiderations([option]);
      return;
    }

    const filtered = selectedConsiderations.filter(
      item => item !== 'None' && item !== 'Prefer not to say'
    );

    if (filtered.includes(option)) {
      setSelectedConsiderations(filtered.filter(item => item !== option));
    } else {
      setSelectedConsiderations([...filtered, option]);
    }
  };

  const handleCloseModal = () => {
    Keyboard.dismiss();
    setOtherText('');
    setModalVisible(false);
  };

  const [customOptions, setCustomOptions] = useState<string[]>([]);

  const handleAddOtherItem = () => {
    Keyboard.dismiss();
    if (otherText.trim()) {
      const newItem = otherText.trim();
      if (!customOptions.includes(newItem)) {
        setCustomOptions([...customOptions, newItem]);
      }
      const filtered = selectedConsiderations.filter(
        item => item !== 'None' && item !== 'Prefer not to say'
      );
      if (!filtered.includes(newItem)) {
        setSelectedConsiderations([...filtered, newItem]);
      }
      setOtherText('');
      setModalVisible(false);
    } else {
      setModalVisible(false);
    }
  };

  const toggleCustomOption = (option: string) => {
    if (selectedConsiderations.includes(option)) {
      setSelectedConsiderations(selectedConsiderations.filter(item => item !== option));
    } else {
      const filtered = selectedConsiderations.filter(
        item => item !== 'None' && item !== 'Prefer not to say'
      );
      setSelectedConsiderations([...filtered, option]);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}>
      <AppText style={[styles.description, { color: Colors.gray5 }]}>
        Are there any health-related considerations you'd like us to be aware of when providing general wellness information?
      </AppText>

      <View style={styles.optionsContainer}>
        {WELLNESS_OPTIONS.map((option, index) => {
          const isSelected = selectedConsiderations.includes(option);
          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.optionItem,
                {
                  backgroundColor: theme.level2,
                  borderColor: isSelected ? Colors.redFF0029 : theme.level5,
                }
              ]}
              onPress={() => toggleOption(option)}
              activeOpacity={0.7}>
              <AppIcons
                type="MaterialCommunityIcons"
                color={isSelected ? Colors.redFF0029 : theme.text1}
                size={24}
                name={isSelected ? 'check-circle-outline' : 'close-circle-outline'}
              />
              <AppText style={[styles.optionText, { color: theme.text1 }]}>
                {option}
              </AppText>
            </TouchableOpacity>
          );
        })}

        {customOptions.map((option, index) => {
          const isSelected = selectedConsiderations.includes(option);
          return (
            <TouchableOpacity
              key={`custom-${index}`}
              style={[
                styles.optionItem,
                {
                  backgroundColor: theme.level2,
                  borderColor: isSelected ? Colors.redFF0029 : theme.level5,
                }
              ]}
              onPress={() => toggleCustomOption(option)}
              activeOpacity={0.7}>
              <AppIcons
                type="MaterialCommunityIcons"
                color={isSelected ? Colors.redFF0029 : theme.text1}
                size={24}
                name={isSelected ? 'check-circle-outline' : 'close-circle-outline'}
              />
              <AppText style={[styles.optionText, { color: theme.text1 }]}>
                {option}
              </AppText>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          style={[
            styles.optionItem,
            {
              backgroundColor: theme.level2,
              borderColor: theme.level5,
            }
          ]}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <AppIcons
            type="MaterialCommunityIcons"
            color={theme.text1}
            size={24}
            name="plus-circle-outline"
          />
          <AppText style={[styles.optionText, { color: theme.text1 }]}>
            Add Other...
          </AppText>
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCloseModal}>
        <TouchableWithoutFeedback onPress={handleCloseModal}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback onPress={() => {}}>
              <View style={[styles.modalContent, { backgroundColor: theme.level2 }]}>
                <AppText style={[styles.modalTitle, { color: theme.text }]}>
                  Add Custom Consideration
                </AppText>

                <TextInput
                  style={[styles.modalInput, { color: theme.text, borderColor: theme.level5 }]}
                  placeholder="Enter your consideration..."
                  placeholderTextColor={Colors.gray5}
                  value={otherText}
                  onChangeText={setOtherText}
                  autoFocus={false}
                  multiline={false}
                />

                <View style={styles.modalButtons}>
                  <Pressable
                    style={[styles.modalButton, styles.cancelButton, { backgroundColor: theme.level3 }]}
                    onPress={handleCloseModal}
                  >
                    <AppText style={[styles.buttonText, { color: theme.text }]}>Cancel</AppText>
                  </Pressable>

                  <Pressable
                    style={[styles.modalButton, styles.addButton, { backgroundColor: Colors.redFF0029 }]}
                    onPress={handleAddOtherItem}
                  >
                    <AppText style={[styles.buttonText, { color: Colors.white }]}>Add</AppText>
                  </Pressable>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </ScrollView>
  );
};

export default StepWellnessConsiderations;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: moderateScale(20),
  },
  description: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoRegular,
    textAlign: 'center',
    marginBottom: moderateScale(20),
    lineHeight: moderateScale(20),
  },
  optionsContainer: {
    width: '100%',
    gap: moderateScale(10),
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(25),
    borderWidth: 1,
  },
  optionText: {
    flex: 1,
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoRegular,
    paddingLeft: moderateScale(10),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(20),
  },
  modalContent: {
    width: '100%',
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
  },
  modalTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoMedium,
    textAlign: 'center',
    marginBottom: moderateScale(20),
  },
  modalInput: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.RobotoRegular,
    borderWidth: 1,
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(14),
    marginBottom: moderateScale(20),
  },
  modalButtons: {
    flexDirection: 'row',
    gap: moderateScale(12),
  },
  modalButton: {
    flex: 1,
    paddingVertical: moderateScale(14),
    borderRadius: moderateScale(25),
    alignItems: 'center',
  },
  cancelButton: {},
  addButton: {},
  buttonText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.RobotoMedium,
  },
});
