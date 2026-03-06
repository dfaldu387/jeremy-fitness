import React, { useState } from 'react';
import DatePicker from 'react-native-date-picker';
import { StyleSheet, View, TouchableOpacity, Modal } from 'react-native';

import AppText from './AppText';
import AppIcons from './AppIcons';
import { formatDate } from '../../function';
import { Colors, Fonts, Sizes } from '../../styles';
import { useTheme } from '../../context/ThemeContext';
import { moderateScale } from 'react-native-size-matters';

const AppDatePicker = ({ value, onChange, minimumDate, maximumDate, placeholder = 'Select Date', error = '', }: {
  value: string; onChange: (date: Date | null) => void; minimumDate?: Date; maximumDate?: Date; placeholder?: string; error?: string;
}) => {
  const { theme } = useTheme();
  const [show, setShow] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(new Date(value || new Date()));

  return (
    <>
      <View style={styles.wrapper}>
        <TouchableOpacity
          style={[
            styles.container,
            { backgroundColor: theme.appBackground2, borderColor: error ? Colors.red1 : 'transparent', borderWidth: 1 },
          ]}
          activeOpacity={0.7}
          onPress={() => setShow(true)}>
          <AppIcons
            type="MaterialCommunityIcons"
            name="calendar-month-outline"
            size={22}
            color={Colors.red1}
          />
          <AppText
            style={[
              styles.text,
              { color: value ? Colors.white : Colors.gray5 },
            ]}>
            {value ? formatDate(new Date(value)) : placeholder}
          </AppText>
          {value ? (
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => onChange(null)}>
              <AppIcons
                type="MaterialCommunityIcons"
                name="close"
                size={18}
                color={Colors.red1}
              />
            </TouchableOpacity>
          ) : null}
        </TouchableOpacity>

        {error ? (
          <AppText style={styles.errorText}>{error}</AppText>
        ) : null}
      </View>

      <DatePicker
        modal
        open={show}
        mode="date"
        date={tempDate}
        minimumDate={minimumDate}
        maximumDate={maximumDate}
        onConfirm={(date) => {
          setShow(false);
          onChange(date);
          setTempDate(date);
        }}
        onCancel={() => setShow(false)}
      />
    </>
  );
};

export default AppDatePicker;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
  },
  container: {
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 15,
    marginBottom: 15,
  },
  text: {
    fontSize: Sizes.h6,
    fontFamily: Fonts.OutfitBold,
    marginLeft: 10,
  },
  closeButton: {
    position: 'absolute',
    right: 10,
  },
  modalBg: {
    flex: 1,
    backgroundColor: Colors.black18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerContainer: {
    backgroundColor: Colors.white2,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    width: 320,
  },
  doneBtn: {
    marginTop: 0,
    marginHorizontal: 5,
    backgroundColor: Colors.red1,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  doneText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    fontSize: Sizes.h6,
    fontFamily: Fonts.OutfitRegular,
    top: moderateScale(-8),
    left: moderateScale(2)
  },
});