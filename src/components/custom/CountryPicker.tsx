import { FlatList, Platform, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useMemo, useRef, useState } from 'react'
import { AppIcons, AppText } from '../shared';
import { Colors, Fonts, screenHeight, Sizes } from '../../styles';
import { useTheme } from '../../context/ThemeContext';
import countries from '../../constants/CountryCodes.json';
import { moderateScale } from 'react-native-size-matters';

const CountryPicker = ({ openCountry }: any) => {
  const { theme } = useTheme();
  const [searchText, setSearchText] = useState<any>('');
  const [flag, setFlag] = useState<any>('');
  const [isShow, setIsShow] = useState(false);
  const listRef = useRef(null);

  const filteredCountries = useMemo(() => {
    const query = searchText.toLowerCase();
    return countries.filter((c) =>
      c.name.toLowerCase().includes(query) ||
      c.dial_code.toLowerCase().includes(query) ||
      c.code.toLowerCase().includes(query)
    );
  }, [searchText]);

  const handleCountry = (country: any) => {
    openCountry(country);
    setSearchText(country.name);
    setFlag(country.flag);
    setIsShow(false);
  }

  const handleSearch = (text: string) => {
    setSearchText(text);
    setIsShow(true);
    setFlag('');
  }

  const handleText = () => {
    setSearchText('');
    setFlag('');
    openCountry('');
  }

  return (
    <View>
      <View style={styles.row}>
        <AppIcons type='FontAwesome' name='search' size={25} color={theme.level4} />
        <View style={[styles.searchInput, styles.searchInputRow, { backgroundColor: theme.appBackground2 }]}>
          {flag ? <AppText style={styles.inputFlag}>{flag}</AppText> : null}
          <TextInput
            placeholder="Search"
            placeholderTextColor={theme.text}
            value={searchText}
            onFocus={() => setIsShow(true)}
            onChangeText={handleSearch}
            style={[styles.input, styles.inputFlex, { color: theme.text }]}
          />
        </View>
        <TouchableOpacity onPress={() => handleText()}>
          <AppIcons type='Ionicons' name='close-circle-outline' size={25} color={theme.level4} />
        </TouchableOpacity>
      </View>

      {isShow && <View style={styles.listContainer}>
        <FlatList
          ref={listRef}
          style={styles.FlatList}
          data={filteredCountries}
          keyExtractor={(item: any) => item.code}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }: any) => (
            <TouchableOpacity onPress={() => handleCountry(item)} style={styles.row2}>
              <AppText style={styles.flag}>{item.flag}</AppText>
              <AppText style={styles.countryText} numberOfLines={2}>{item.name}</AppText>
              <AppText style={styles.dialCodeText}>{item.dial_code}</AppText>
            </TouchableOpacity>
          )}
        />
      </View>}
    </View>
  )
}

export default CountryPicker;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Sizes.padding1,
    alignItems: 'center',
    width: '75%',
    marginTop: Sizes.padding1
  },
  row2: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Sizes.padding2
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: moderateScale(12),
    paddingVertical: Platform.OS === 'android' ? 0 : Sizes.padding3,
    borderRadius: 30,
  },
  input: {
    fontSize: moderateScale(16),
    paddingLeft: moderateScale(10),
    fontFamily: Fonts.RobotoRegular
  },
  inputFlag: {
    fontSize: moderateScale(22),
    lineHeight: 28,
    marginRight: moderateScale(5)
  },
  FlatList: {
    paddingTop: Sizes.large
  },
  flag: {
    fontSize: moderateScale(35),
    lineHeight: 35,
  },
  countryText: {
    flex: 1,
    color: Colors.gray,
    fontSize: moderateScale(16),
  },
  dialCodeText: {
    fontSize: moderateScale(16),
    color: Colors.gray,
  },
  searchInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputFlex: {
    flex: 1,
  },
  listContainer: {
    height: screenHeight / 3.5,
  },
});