import { StyleSheet, View, TouchableOpacity, TextInput, ScrollView, Modal } from 'react-native';
import React, { useState } from 'react';
import { AppIcons, AppText } from '../shared';
import { Colors, Fonts } from '../../styles';
import { moderateScale } from 'react-native-size-matters';
import { useTheme } from '../../context/ThemeContext';
import { COMMON_STRINGS } from '@constants/strings';

interface StepAllergiesProps {
  selectedAllergies: string[];
  setSelectedAllergies: (allergies: string[]) => void;
}

const ALLERGY_OPTIONS = [
  'Peanuts',
  'Shellfish',
  'Tree Nuts',
  'Gluten',
  'Dairy',
  'Eggs',
  'None',
];

const StepAllergies = ({ selectedAllergies, setSelectedAllergies }: StepAllergiesProps) => {
  const { theme } = useTheme();
  const [otherText, setOtherText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [customOptions, setCustomOptions] = useState<string[]>([]);

  const toggleOption = (option: string) => {
    if (option === 'None') {
      setSelectedAllergies(['None']);
      return;
    }

    const filtered = selectedAllergies.filter(item => item !== 'None');

    if (filtered.includes(option)) {
      setSelectedAllergies(filtered.filter(item => item !== option));
    } else {
      setSelectedAllergies([...filtered, option]);
    }
  };

  const handleCloseModal = () => {
    setOtherText('');
    setModalVisible(false);
  };

  const handleAddOtherItem = () => {
    if (otherText.trim()) {
      const newItem = otherText.trim();
      if (!customOptions.includes(newItem)) {
        setCustomOptions([...customOptions, newItem]);
      }
      const filtered = selectedAllergies.filter(item => item !== 'None');
      if (!filtered.includes(newItem)) {
        setSelectedAllergies([...filtered, newItem]);
      }
      setOtherText('');
      setModalVisible(false);
    }
  };

  const toggleCustomOption = (option: string) => {
    if (selectedAllergies.includes(option)) {
      setSelectedAllergies(selectedAllergies.filter(item => item !== option));
    } else {
      const filtered = selectedAllergies.filter(item => item !== 'None');
      setSelectedAllergies([...filtered, option]);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
      <AppText style={[styles.description, { color: Colors.gray5 }]}>
        {COMMON_STRINGS.ALLERGIES_HELP}
      </AppText>

      <View style={styles.optionsContainer}>
        {ALLERGY_OPTIONS.map((option, index) => {
          const isSelected = selectedAllergies.includes(option);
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
              <AppText style={[styles.optionText, { color: isSelected ? theme.text : theme.text1 }]}>
                {option}
              </AppText>
            </TouchableOpacity>
          );
        })}

        {customOptions.map((option, index) => {
          const isSelected = selectedAllergies.includes(option);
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
          activeOpacity={0.7}>
          <AppIcons
            type="MaterialCommunityIcons"
            color={theme.text1}
            size={24}
            name="plus-circle-outline"
          />
          <AppText style={[styles.optionText, { color: theme.text1 }]}>
            {COMMON_STRINGS.ADD_OTHER}
          </AppText>
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCloseModal}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.level2 }]}>
            <AppText style={[styles.modalTitle, { color: theme.text }]}>
              {COMMON_STRINGS.ADD_CUSTOM_ALLERGY}
            </AppText>

            <TextInput
              style={[styles.modalInput, { color: theme.text, borderColor: theme.level5 }]}
              placeholder="Enter your allergy..."
              placeholderTextColor={Colors.gray5}
              value={otherText}
              onChangeText={setOtherText}
              autoFocus={true}
              multiline={false}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { backgroundColor: theme.level3 }]}
                onPress={handleCloseModal}>
                <AppText style={[styles.buttonText, { color: theme.text }]}>{COMMON_STRINGS.CANCEL}</AppText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.addButton, { backgroundColor: Colors.redFF0029 }]}
                onPress={handleAddOtherItem}>
                <AppText style={[styles.buttonText, { color: Colors.white }]}>{COMMON_STRINGS.ADD}</AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export default StepAllergies;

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
    paddingVertical: moderateScale(10),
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
    backgroundColor: Colors.blackOverlay70,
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
