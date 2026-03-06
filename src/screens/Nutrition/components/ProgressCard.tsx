import React, { useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { AppText } from '@components/shared';
import { Colors, Fonts, screenWidth } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useTheme } from '@context/ThemeContext';
import { ArrowDownn, ArrowUpp, EmptyGlass, FilledGlass } from '@svgs/index';

const CARD_WIDTH = screenWidth * 0.88;
const BASE_HEIGHT = moderateScale(100);
const EXPANDED_EXTRA_HEIGHT = moderateScale(80);

export default function ProgressCard({ item, index, totalCards, expanded, toggleExpand, activeIndex }: any) {
  const [animation] = useState(new Animated.Value(expanded ? 1 : 0));
  const { theme } = useTheme();

  useEffect(() => {
    Animated.timing(animation, {
      toValue: expanded ? 1 : 0,
      duration: 250,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start();
  }, [expanded]);

  const detailHeight = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, EXPANDED_EXTRA_HEIGHT],
  });
  const detailOpacity = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const getStatColor = (label: string) => {
    const normalizedLabel = label.toLowerCase();

    if (item.type === 'calories' || item.type === 'macros') {
      if (normalizedLabel === 'goal') return Colors.yellowF6D42E;
      if (normalizedLabel === 'intake') return Colors.intakeGreen;
      if (normalizedLabel === 'burned') return Colors.burnedOrange;
      if (normalizedLabel === 'net') return Colors.netRed;
      if (normalizedLabel === 'excess') return Colors.excessGray;
    }

    if (item.type === 'macros') {
      if (normalizedLabel === 'fat') return Colors.netRed;
      if (normalizedLabel === 'carbs') return Colors.burnedOrange;
      if (normalizedLabel === 'protein') return Colors.intakeGreen;
    }

    return Colors.white;
  };

  const renderDots = () => (
    <View style={styles.dotsContainer}>
      {Array.from({ length: totalCards }).map((_, idx) => (
        <View
          key={idx}
          style={[styles.dot, idx === activeIndex && { backgroundColor: Colors.red1, width: moderateScale(30) }]}
        />
      ))}
    </View>
  );

  if (item.type === 'water') {
    return (
      <View style={[styles.card, { height: BASE_HEIGHT + (expanded ? EXPANDED_EXTRA_HEIGHT : 0), backgroundColor: theme.appBackground1 }]}>
        <TouchableOpacity style={styles.headerRow} activeOpacity={0.7} onPress={toggleExpand}>
          <AppText style={[styles.title, { color: theme.text }]}>Water</AppText>
          {expanded ? (
            <ArrowUpp fill={Colors.red1} width={28} height={28} />
          ) : (
            <ArrowDownn fill={Colors.red1} width={28} height={28} />
          )}
        </TouchableOpacity>

        <View style={styles.glassRow}>
          {Array.from({ length: 9 }).map((_, idx) => (
            <FilledGlass key={`filled-${idx}`} width={moderateScale(18)} height={moderateScale(18)} fill={Colors.red1} />
          ))}
          <EmptyGlass width={moderateScale(18)} height={moderateScale(18)} />
        </View>

        {expanded && (
          <View style={styles.waterStatsContainer}>
            <View style={styles.waterStatItem}>
              <AppText style={[styles.waterStatLabel, { color: Colors.yellowF6D42E }]}>GOAL</AppText>
              <AppText style={[styles.waterStatValue, { color: theme.text }]}>125 fl oz</AppText>
            </View>
            <View style={styles.waterStatItem}>
              <AppText style={[styles.waterStatLabel, { color: Colors.intakeGreen }]}>INTAKE</AppText>
              <AppText style={[styles.waterStatValue, { color: theme.text }]}>120 fl oz</AppText>
            </View>
          </View>
        )}

        {renderDots()}
      </View>
    );
  }

  const calculateProgress = () => {
    if (item.type === 'calories') {
      const { goal, intake, burned } = item.stats;
      const intakePercent = (intake / goal) * 100;
      const burnedPercent = (burned / goal) * 100;

      return {
        intake: Math.min(intakePercent, 100),
        burned: Math.min(burnedPercent, 100),
      };
    } else if (item.type === 'macros') {
      return {
        intake: 80,
        burned: 20,
      };
    } else if (item.type === 'nutrient') {
      const current = parseFloat(item.stats.current.replace(/[^\d.]/g, ''));
      const goal = parseFloat(item.stats.goal.replace(/[^\d.]/g, ''));
      const intakePercent = (current / goal) * 100;
      const burnedPercent = 10;

      return {
        intake: Math.min(intakePercent, 100),
        burned: Math.min(burnedPercent, 100),
      };
    }
    return null;
  };

  const progressData = calculateProgress();

  const progress =
    item.type === 'calories'
      ? item.stats.intake / item.stats.goal
      : item.type === 'macros'
        ? 0.8
        : parseFloat(item.stats.current) / parseFloat(item.stats.goal);

  const getProgressBarColors = () => {
    if (item.type === 'calories') {
      return { intake: Colors.intakeGreen, burned: Colors.yellowF6D42E };
    } else if (item.type === 'macros') {
      return { intake: Colors.intakeGreen, burned: Colors.burnedOrange };
    } else if (item.type === 'nutrient') {
      const nutrientColors: { [key: string]: { intake: string; burned: string } } = {
        'protein': { intake: Colors.intakeGreen, burned: Colors.yellowF6D42E },
        'carbs': { intake: Colors.burnedOrange, burned: Colors.yellowF6D42E },
        'fat': { intake: Colors.netRed, burned: Colors.yellowF6D42E },
        'saturated fat': { intake: Colors.netRed, burned: Colors.burnedOrange },
        'net carbohydrates': { intake: Colors.intakeGreen, burned: Colors.burnedOrange },
        'sodium': { intake: Colors.excessGray, burned: Colors.yellowF6D42E },
        'cholesterol': { intake: Colors.netRed, burned: Colors.intakeGreen },
        'fibre': { intake: Colors.intakeGreen, burned: Colors.yellowF6D42E },
        'sugar': { intake: Colors.burnedOrange, burned: Colors.netRed },
      };
      const lowerTitle = item.title.toLowerCase();
      return nutrientColors[lowerTitle] || { intake: Colors.intakeGreen, burned: Colors.yellowF6D42E };
    }
    return { intake: Colors.intakeGreen, burned: Colors.yellowF6D42E };
  };

  const barColors = getProgressBarColors();

  return (
    <View style={[styles.card, { height: BASE_HEIGHT + (expanded ? EXPANDED_EXTRA_HEIGHT : 0), backgroundColor: theme.appBackground1 }]}>
      <TouchableOpacity style={styles.headerRow} activeOpacity={0.7} onPress={toggleExpand}>
        <AppText style={[styles.title, { color: theme.text }]}>{item.title}</AppText>
        {expanded ? (
          <ArrowUpp fill={Colors.red1} width={28} height={28} />
        ) : (
          <ArrowDownn fill={Colors.red1} width={28} height={28} />
        )}
      </TouchableOpacity>

      <View style={styles.progressWrapper}>
        <View style={styles.barBackground}>
          {progressData ? (
            <>
              <View style={styles.multiBarContainer}>
                <View style={[styles.barSegment, { width: `${progressData.intake}%`, backgroundColor: barColors.intake }]} />
                <View style={[styles.barSegment, { width: `${progressData.burned}%`, backgroundColor: barColors.burned, position: 'absolute' }]} />
              </View>
            </>
          ) : (
            <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
          )}
        </View>
      </View>

      {item.type === 'nutrient' && expanded && (
        <View style={styles.nutrientStatsRow}>
          <View style={styles.nutrientStatItem}>
            <AppText style={[styles.nutrientStatLabel, { color: Colors.yellowF6D42E }]}>GOAL</AppText>
            <AppText style={[styles.nutrientStatValue, { color: theme.text }]}>{item.stats.goal}</AppText>
          </View>
          <View style={styles.nutrientStatItem}>
            <AppText style={[styles.nutrientStatLabel, { color: Colors.intakeGreen }]}>INTAKE</AppText>
            <AppText style={[styles.nutrientStatValue, { color: theme.text }]}>{item.stats.current}</AppText>
          </View>
          <View style={styles.nutrientStatItem}>
            <AppText style={[styles.nutrientStatLabel, { color: Colors.excessGray }]}>EXCESS</AppText>
            <AppText style={[styles.nutrientStatValue, { color: theme.text }]}>{item.stats.diff}</AppText>
          </View>
        </View>
      )}

      <Animated.View style={[styles.detailsContainer, { height: detailHeight, opacity: detailOpacity }]}>
        {(item.type === 'calories' || item.type === 'macros') && (
          <View style={styles.statsRow}>
            {Object.entries(item.stats).map(([label, value]) => (
              <View style={styles.statItem} key={label}>
                <AppText style={[styles.statLabel, { color: getStatColor(label) }]}>{label.toUpperCase()}</AppText>
                <AppText style={[styles.statValue, { color: theme.text }]}>{String(value)}</AppText>
              </View>
            ))}
          </View>
        )}
      </Animated.View>

      <View style={styles.dotsContainer}>
        {Array.from({ length: totalCards }).map((_, idx) => (
          <View
            key={idx}
            style={[styles.dot, idx === index && { backgroundColor: Colors.red1, width: moderateScale(30) }]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    alignSelf: 'center',
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    marginVertical: moderateScale(8),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(16),
    color: Colors.white
  },
  progressWrapper: {
    marginTop: moderateScale(10),
  },
  barBackground: {
    height: moderateScale(12),
    backgroundColor: Colors.black9,
    borderRadius: moderateScale(8),
    overflow: 'hidden',
    position: 'relative'
  },
  barFill: {
    height: '100%',
    borderRadius: moderateScale(8),
    backgroundColor: Colors.red1
  },
  multiBarContainer: {
    height: '100%',
    width: '100%',
    position: 'relative'
  },
  barSegment: {
    height: '100%',
    borderRadius: moderateScale(8)
  },
  nutrientStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: moderateScale(10),
    paddingHorizontal: moderateScale(10),
    paddingBottom: moderateScale(20),
  },
  nutrientStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  nutrientStatLabel: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(10),
  },
  nutrientStatValue: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(12),
    marginTop: moderateScale(2),
  },
  detailsContainer: {
    overflow: 'hidden',
    marginTop: moderateScale(10),
    paddingBottom: moderateScale(20)
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  statItem: {
    alignItems: 'center'

  },
  statLabel: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(10)
  },
  statValue: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(12)
  },
  dotsContainer: {
    position: 'absolute',
    bottom: moderateScale(8),
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
    marginHorizontal: moderateScale(3),
    backgroundColor: Colors.gray4
  },
  glassRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(12),
    gap: moderateScale(4),
  },
  waterStatsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: moderateScale(12),
    paddingHorizontal: moderateScale(20),
    paddingBottom: moderateScale(20),
  },
  waterStatItem: {
    alignItems: 'center',
  },
  waterStatLabel: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(10),
  },
  waterStatValue: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(12),
    marginTop: moderateScale(2),
  },
});
