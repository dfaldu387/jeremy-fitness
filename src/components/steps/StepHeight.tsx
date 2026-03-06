import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native'
import React, { useMemo, useRef, useState } from 'react'
import { Colors, Fonts, screenWidth, Sizes } from '../../styles'
import { AppText } from '../shared'
import { useTheme } from '../../context/ThemeContext';
import { moderateScale } from 'react-native-size-matters';

const ITEM_WIDTH = 20;

interface Props {
  setHeight: (height: any) => void;
}

const StepHeight: React.FC<Props> = ({ setHeight }) => {
  const [unit, setUnit] = useState<'cm' | 'ft'>('ft');
  const [selectedHeight, setSelectedHeight] = useState(5.5);
  const flatListRef = useRef<FlatList>(null);
  const { theme } = useTheme();

  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / ITEM_WIDTH);
    const value = rulerData[index];
    if (value !== undefined) {
      const rounded = Number(value.toFixed(unit === 'ft' ? 2 : 0));
      setSelectedHeight(rounded);
      setHeight({ value: rounded, unit });
    }
  };

  const rulerData = useMemo(() => {
    if (unit === 'ft') {
      const data: number[] = [];
      for (let ft = 4; ft <= 8; ft++) {
        for (let i = 0; i < 10; i++) {
          data.push(ft + i / 10);
        }
      }
      return data;
    } else {
      return Array.from({ length: 124 }, (_, i) => 121 + i);
    }
  }, [unit]);

  const handleCm = () => {
    setUnit('cm');
    setSelectedHeight(170);
    setHeight({ value: 170, unit: 'cm' });
  };

  const handleFt = () => {
    setUnit('ft');
    setSelectedHeight(5.5);
    setHeight({ value: 5.5, unit: 'ft' });
  };


  return (
    <View style={styles.container}>
      <AppText style={[styles.description, { color: Colors.gray5 }]}>
        Height helps personalize wellness insights like nutrition and fitness suggestions.
      </AppText>

      <View style={styles.toggleContainer}>
        <TouchableOpacity style={[styles.toggleButton,
        unit === 'cm' && styles.toggleButtonSelected,
        { backgroundColor: theme.appBackground3 }]} onPress={handleCm}>
          <AppText style={styles.toggleText}>cm</AppText>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toggleButton,
        unit === 'ft' && styles.toggleButtonSelected,
        { backgroundColor: theme.appBackground3 }]} onPress={handleFt}>
          <AppText style={styles.toggleText}>ft</AppText>
        </TouchableOpacity>
      </View>

      <View style={styles.heightDisplay}>
        <AppText style={styles.heightText}>
          {selectedHeight.toFixed(1)}
        </AppText>
        <AppText style={styles.unitText}>{unit}</AppText>
      </View>

      <View style={styles.rulerContainer}>
        <View style={styles.indicator} />
        <FlatList
          ref={flatListRef}
          data={rulerData}
          horizontal
          bounces={false}
          alwaysBounceHorizontal={false}
          showsHorizontalScrollIndicator={false}
          snapToInterval={ITEM_WIDTH}
          snapToAlignment="start"
          decelerationRate="fast"
          contentContainerStyle={styles.flatListContent}
          keyExtractor={(_, index) => index.toString()}
          getItemLayout={(_, index) => ({
            length: ITEM_WIDTH,
            offset: ITEM_WIDTH * index,
            index,
          })}
          renderItem={({ item }) => {
            if (unit === 'ft') {
              const feet = Math.floor(item);
              const decimal = Math.round((item - feet) * 10);
              const isMajor = decimal === 0;
              const displayLabel = isMajor ? `${feet}` : '';
              return (
                <View style={styles.rulerMark}>
                  <View style={[isMajor ? styles.rulerMarkMajor : styles.rulerMarkMinor, { backgroundColor: theme.level4 }]} />
                  {displayLabel !== '' && <AppText style={[styles.rulerLabel, styles.rulerLabelFeet]}>{displayLabel}</AppText>}
                </View>
              );
            } else {
              const isMajor = item % 10 === 0;
              const displayLabel = isMajor ? item.toFixed(0) : '';
              return (
                <View style={styles.rulerMark}>
                  <View style={[isMajor ? styles.rulerMarkMajor : styles.rulerMarkMinor, { backgroundColor: theme.level4 }]} />
                  {displayLabel !== '' && <AppText style={[styles.rulerLabel, styles.rulerLabelCm]}>{displayLabel}</AppText>}
                </View>
              );
            }
          }}
          onMomentumScrollEnd={handleScroll}
          onScrollEndDrag={handleScroll}
          scrollEventThrottle={16}
        />
      </View>
    </View>
  )
}

export default StepHeight

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(31),
    fontFamily: Fonts.DrukWideBold,
    paddingTop: Sizes.base
  },
  subtitle: {
    fontSize: Sizes.h5,
    fontFamily: Fonts.RobotoBold,
    color: Colors.redFF0029,
  },
  description: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoRegular,
    textAlign: 'center',
    lineHeight: moderateScale(22),
    marginBottom: moderateScale(20),
  },
  toggleContainer: {
    flexDirection: 'row',
    gap: moderateScale(10),
  },
  toggleButton: {
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(20),
    borderRadius: 20,
  },
  toggleButtonSelected: {
    borderColor: Colors.redFF0029,
    borderWidth: 1.5
  },
  heightDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: moderateScale(40),
    marginBottom: moderateScale(30),
  },
  heightText: {
    fontSize: moderateScale(48),
    fontFamily: Fonts.RobotoBold,
  },
  rulerContainer: {
    width: '100%',
  },
  rulerMark: {
    width: ITEM_WIDTH,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: moderateScale(4),
  },
  rulerLabel: {
    fontSize: moderateScale(14),
    marginTop: moderateScale(6),
  },
  indicator: {
    position: 'absolute',
    height: 80,
    width: 4,
    backgroundColor: Colors.redFF0029,
    top: 0,
    left: screenWidth / 2 - 2,
    zIndex: 1,
  },
  unitText: {
    fontSize: moderateScale(30),
    fontFamily: Fonts.RobotoRegular,
    marginLeft: moderateScale(2),
  },
  toggleText: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoRegular
  },
  flatListContent: {
    paddingHorizontal: screenWidth / 2 - ITEM_WIDTH / 2,
  },
  rulerMarkMajor: {
    height: 105,
    width: 2,
  },
  rulerMarkMinor: {
    height: 50,
    width: 2,
  },
  rulerLabelFeet: {
    width: 20,
  },
  rulerLabelCm: {
    minWidth: moderateScale(35),
    textAlign: 'center',
  },

})