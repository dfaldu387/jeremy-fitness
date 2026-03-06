import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native'
import React, { useMemo, useRef, useState } from 'react'
import { Colors, Fonts, screenWidth } from '../../styles'
import { AppText } from '../shared'
import { useTheme } from '../../context/ThemeContext';
import { moderateScale } from 'react-native-size-matters';

const ITEM_WIDTH = 20;

interface Props {
  setWeight: (weight: any) => void;
}

const StepWeight: React.FC<Props> = ({ setWeight }) => {
  const [unit, setUnit] = useState<'kg' | 'lbs'>('kg');
  const [selectedWeight, setSelectedWeight] = useState(75);
  const flatListRef = useRef<FlatList>(null);
  const { theme } = useTheme();

  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / ITEM_WIDTH);
    const value = rulerData[index];
    if (value !== undefined) {
      setSelectedWeight(value);
      setWeight({ value, unit });
    }
  };

  const rulerData = useMemo(() => {
    if (unit === 'kg') {
      return Array.from({ length: 171 }, (_, i) => 30 + i);
    } else {
      return Array.from({ length: 375 }, (_, i) => 66 + i);
    }
  }, [unit]);

  const handleKg = () => {
    setUnit('kg');
    setSelectedWeight(75);
    setWeight({ value: 75, unit: 'kg' });
  };

  const handleLbs = () => {
    setUnit('lbs');
    setSelectedWeight(155);
    setWeight({ value: 155, unit: 'lbs' });
  };

  return (
    <View style={styles.container}>
      <AppText style={[styles.description, { color: Colors.gray5 }]}>
        Your weight can help personalize general wellness and fitness insights.
      </AppText>

      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            unit === 'kg' && styles.toggleButtonSelected,
            { backgroundColor: theme.appBackground3 }
          ]}
          onPress={handleKg}>
          <AppText style={styles.toggleText}>kg</AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            unit === 'lbs' && styles.toggleButtonSelected,
            { backgroundColor: theme.appBackground3 }
          ]}
          onPress={handleLbs}>
          <AppText style={styles.toggleText}>lbs</AppText>
        </TouchableOpacity>
      </View>

      <View style={styles.weightDisplay}>
        <AppText style={styles.weightText}>
          {selectedWeight}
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
            const isMajor = item % 10 === 0;
            const displayLabel = isMajor ? item.toString() : '';
            return (
              <View style={styles.rulerMark}>
                <View style={[
                  isMajor ? styles.rulerMarkMajor : styles.rulerMarkMinor,
                  { backgroundColor: theme.level4 }
                ]} />
                {displayLabel !== '' && (
                  <AppText style={[styles.rulerLabel, styles.rulerLabelWeight]}>
                    {displayLabel}
                  </AppText>
                )}
              </View>
            );
          }}
          onMomentumScrollEnd={handleScroll}
          onScrollEndDrag={handleScroll}
          scrollEventThrottle={16}
        />
      </View>
    </View>
  )
}

export default StepWeight

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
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
  weightDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: moderateScale(40),
    marginBottom: moderateScale(30),
  },
  weightText: {
    fontSize: moderateScale(48),
    fontFamily: Fonts.RobotoBold,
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
  rulerContainer: {
    width: '100%',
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
  flatListContent: {
    paddingHorizontal: screenWidth / 2 - ITEM_WIDTH / 2,
  },
  rulerMark: {
    width: ITEM_WIDTH,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: moderateScale(4),
  },
  rulerMarkMajor: {
    height: 105,
    width: 2,
  },
  rulerMarkMinor: {
    height: 50,
    width: 2,
  },
  rulerLabel: {
    fontSize: moderateScale(14),
    marginTop: moderateScale(6),
  },
  rulerLabelWeight: {
    minWidth: moderateScale(35),
    textAlign: 'center',
  },
});
