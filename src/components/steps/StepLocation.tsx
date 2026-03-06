import { StyleSheet, View } from 'react-native';
import React from 'react';
import { AppText } from '../shared';
import { Colors, Fonts } from '../../styles';
import { moderateScale } from 'react-native-size-matters';
import { CountryPicker } from '../custom';

interface StepLocationProps {
  selectedCountry: string;
  setSelectedCountry: (country: string) => void;
}

const StepLocation = ({ setSelectedCountry }: StepLocationProps) => {

  const handleCountrySelect = (country: any) => {
    if (country && country.name) {
      setSelectedCountry(country.name);
    } else {
      setSelectedCountry('');
    }
  };

  return (
    <View style={styles.container}>
      <AppText style={[styles.description, { color: Colors.gray5 }]}>
        Your location helps us:{'\n'}
        • Show region-specific features{'\n'}
        • Apply local rules and availability
      </AppText>

      <CountryPicker openCountry={handleCountrySelect} />
    </View>
  );
};

export default StepLocation;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  description: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoRegular,
    textAlign: 'center',
    marginBottom: moderateScale(20),
    lineHeight: moderateScale(20),
  },
});
