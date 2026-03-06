import React, { useState } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '@context/ThemeContext';
import { AppText } from '@components/shared';
import { Colors, Fonts, screenWidth } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import LinearGradient from 'react-native-linear-gradient';
import { ArrowUpSmall } from '@svgs/index';

export default function ChartCard({ title, currentValue, changeValue, unit, data }) {
  const { theme } = useTheme();
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [tooltipOpacity] = useState(new Animated.Value(0));

  const handleDataPointClick = (dataPoint) => {
    setSelectedIndex(dataPoint.index);

    Animated.timing(tooltipOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(tooltipOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => setSelectedIndex(null));
      }, 1500);
    });
  };

  const chartConfig = {
    backgroundGradientFrom: theme.appBackground8 || Colors.black15,
    backgroundGradientTo: theme.appBackground8 || Colors.black15,
    color: (opacity = 1) => `rgba(70, 70, 70, ${opacity})`,
    strokeWidth: 2,
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: Colors.red1,
    },
    propsForBackgroundLines: {
      strokeWidth: 0,
    },
  };

  const chartData = {
    labels: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    datasets: [
      {
        data: data || [50, 60, 80, 70, 90, 75, 85],
        color: () => Colors.red1,
        strokeWidth: 2,
      },
    ],
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.appBackground8 || Colors.black15 }]}>
      <View style={styles.cardHeader}>
        <AppText style={[styles.cardTitle, { color: theme.text }]}>
          {title}
        </AppText>
        <View style={styles.valueContainer}>
          <AppText style={[styles.currentValue, { color: theme.text }]}>
            {currentValue} {unit}
          </AppText>
          <AppText style={[styles.changeValue, { color: Colors.tertiary9 }]}>
            {changeValue} {unit}
          </AppText>
          <ArrowUpSmall width={12} height={12} fill={Colors.tertiary9} />
        </View>
      </View>

      <View style={styles.chartContainer}>
        <LineChart
          data={chartData}
          width={screenWidth - moderateScale(64)}
          height={120}
          chartConfig={chartConfig}
          bezier
          withInnerLines={false}
          withOuterLines={false}
          withVerticalLabels={false}
          withHorizontalLabels={false}
          style={styles.chart}
          onDataPointClick={handleDataPointClick}
        />

        <LinearGradient
          colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.15)']}
          style={styles.shadowGradient}
          pointerEvents="none"
        />

        {selectedIndex !== null && (
          <Animated.View
            style={[
              styles.tooltip,
              {
                opacity: tooltipOpacity,
                left: `${(selectedIndex / 6) * 100}%`,
                backgroundColor: theme.text,
              }]}>
            <ArrowUpSmall width={10} height={10} fill={Colors.red1} />
            <AppText style={styles.tooltipText}>
              {chartData.datasets[0].data[selectedIndex]}
            </AppText>
          </Animated.View>
        )}
      </View>

      <View style={styles.weekLabels}>
        {chartData.labels.map((label, index) => (
          <AppText key={index} style={[styles.weekLabel, { color: theme.text1 }]}>
            {label}
          </AppText>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
    marginBottom: moderateScale(12),
    shadowColor: Colors.black,
    shadowOffset: {
      width: 0,
      height: 24,
    },
    shadowOpacity: 0.15,
    shadowRadius: 34,
    elevation: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(12),
  },
  cardTitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(6),
  },
  currentValue: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitBold,
  },
  changeValue: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitMedium,
  },
  chartContainer: {
    position: 'relative',
    height: 120,
    marginBottom: moderateScale(8),
    overflow: 'hidden',
  },
  shadowGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    zIndex: 1,
    pointerEvents: 'none',
  },
  chart: {
    marginLeft: moderateScale(-16),
  },
  tooltip: {
    position: 'absolute',
    top: 20,
    transform: [{ translateX: -25 }],
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(8),
    gap: moderateScale(4),
    zIndex: 10,
  },
  tooltipText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitBold,
    color: Colors.black,
  },
  weekLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: moderateScale(8),
  },
  weekLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
  },
});