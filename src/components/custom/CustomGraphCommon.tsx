
import { AppText } from '@components/shared';
import { Colors, Fonts, screenWidth } from '@styles';
import React from 'react';
import {
    View,
    StyleSheet,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { moderateScale } from 'react-native-size-matters';

const CustomGraphCommon = ({
    title,
    value,
    unit,
    change,
    kcal,
    chartData,
    chartConfig,
    lineColor,
    theme,
    onDataPointClick,
    xAxisLabels,
}: {
    title: string;
    value: string;
    unit: string;
    change: string;
    kcal: string;
    chartData: any;
    chartConfig: any;
    lineColor: string;
    theme: any;
    onDataPointClick: (data: any) => void;
    xAxisLabels: { day: string; date: string }[];
}) => {
    const dataPointCount = xAxisLabels.length || 1;
    const chartWidth = screenWidth - moderateScale(32);

    const getChartPadding = () => {
        switch (dataPointCount) {
            case 2:
                return { left: 70, right: 165 };
            case 3:
                return { left: 65, right: 110 };
            case 4:
                return { left: 70, right: 85 };
            case 6:
                return { left: 60, right: 55 };
            case 7:
                return { left: 60, right: 45 };
            case 12:
                return { left: 65, right: 25 };
            default:
                return { left: 60, right: 45 };
        }
    };

    const { left: chartPaddingLeft, right: chartPaddingRight } = getChartPadding();
    const plotAreaWidth = chartWidth - chartPaddingLeft - chartPaddingRight;

    const getXPosition = (index: number) => {
        if (dataPointCount <= 1) {
            return chartPaddingLeft + (plotAreaWidth / 2);
        }
        return chartPaddingLeft + ((index / (dataPointCount - 1)) * plotAreaWidth);
    };

    const getSpacing = () => {
        if (dataPointCount <= 1) return plotAreaWidth;
        return plotAreaWidth / (dataPointCount - 1);
    };

    const getDayFontSize = () => {
        if (dataPointCount <= 2) return moderateScale(11);
        if (dataPointCount <= 4) return moderateScale(10);
        if (dataPointCount <= 7) return moderateScale(9);
        return moderateScale(7);
    };

    const getDateFontSize = () => {
        if (dataPointCount <= 2) return moderateScale(9);
        if (dataPointCount <= 4) return moderateScale(8);
        if (dataPointCount <= 7) return moderateScale(7);
        return moderateScale(6);
    };

    const getLabelWidth = () => {
        const spacing = getSpacing();
        if (dataPointCount <= 2) return Math.min(70, spacing);
        if (dataPointCount <= 4) return Math.min(60, spacing);
        if (dataPointCount <= 7) return Math.min(45, spacing);
        return Math.min(30, spacing);
    };

    return (
        <View style={[styles.macroChartCard, { backgroundColor: theme.homeSubBg }]}>
            <View style={styles.macroChartHeader}>
                <View style={styles.macroChartTitleRow}>
                    <View style={[styles.macroIndicator, { backgroundColor: lineColor }]} />
                    <AppText style={[styles.macroChartTitle, { color: theme.text }]}>
                        {title}
                    </AppText>
                </View>
                <View style={styles.macroChartValueContainer}>
                    <View style={styles.macroChartValueRow}>
                        <AppText style={[styles.macroChartValue, { color: lineColor }]}>
                            {value}
                        </AppText>
                        <AppText style={[styles.macroChartUnit, { color: lineColor }]}>{unit}</AppText>
                    </View>
                    <View style={styles.macroChartSubRow}>
                        <AppText style={[styles.macroChartChange, { color: Colors.tertiary9 }]}>
                            {change}
                        </AppText>
                        <AppText style={[styles.macroChartKcal, { color: lineColor }]}>
                            {kcal}
                        </AppText>
                    </View>
                </View>
            </View>

            <View style={styles.chartWrapper}>
                <View style={[styles.chartCenterContainer, { width: chartWidth }]}>
                    <LineChart
                        data={{
                            ...chartData,
                            labels: chartData.labels.map(() => ''),
                            datasets: [
                                {
                                    ...chartData.datasets[0],
                                    color: () => lineColor,
                                },
                            ],
                        }}
                        width={chartWidth}
                        height={140}
                        chartConfig={{
                            ...chartConfig,
                            propsForDots: {
                                r: '5',
                                strokeWidth: '2',
                                stroke: lineColor,
                            },
                        }}
                        withInnerLines={false}
                        withVerticalLabels={false}
                        withHorizontalLabels={true}
                        withShadow={false}
                        withVerticalLines={false}
                        withHorizontalLines={false}
                        bezier
                        style={styles.chart}
                        onDataPointClick={onDataPointClick}
                        fromZero={true}
                        segments={4}
                    />

                    <View style={[styles.xAxisContainer, { width: chartWidth }]}>
                        {xAxisLabels.map((label, index) => {
                            const xPos = getXPosition(index);
                            const labelWidth = getLabelWidth();

                            return (
                                <View
                                    key={index}
                                    style={[
                                        styles.xAxisLabelWrapper, {
                                            left: xPos - (labelWidth / 2),
                                            width: labelWidth,
                                        }]}>
                                    <AppText
                                        style={[
                                            styles.xAxisDay,
                                            { color: theme.text, fontSize: getDayFontSize() },
                                        ]}
                                        numberOfLines={1}>
                                        {label.day}
                                    </AppText>
                                    <AppText
                                        style={[
                                            styles.xAxisDate,
                                            { color: theme.text1, fontSize: getDateFontSize() },
                                        ]}
                                        numberOfLines={1}>
                                        {label.date}
                                    </AppText>
                                </View>
                            );
                        })}
                    </View>
                </View>
            </View>
        </View>
    );
};

export default CustomGraphCommon;

const styles = StyleSheet.create({
    macroChartCard: {
        borderRadius: moderateScale(19),
        padding: moderateScale(12),
        paddingBottom: moderateScale(16),
        marginBottom: moderateScale(16),
        alignItems: 'center',
    },
    macroChartHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: moderateScale(8),
        width: '100%',
    },
    macroChartTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    macroIndicator: {
        width: moderateScale(4),
        height: moderateScale(18),
        borderRadius: moderateScale(2),
        marginRight: moderateScale(8),
    },
    macroChartTitle: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(18),
    },
    macroChartValueContainer: {
        alignItems: 'flex-end',
    },
    macroChartValueRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    macroChartValue: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(22),
    },
    macroChartUnit: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(12),
        marginLeft: moderateScale(2),
    },
    macroChartSubRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: moderateScale(2),
    },
    macroChartChange: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(11),
        marginRight: moderateScale(8),
    },
    macroChartKcal: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(12),
    },
    chartWrapper: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    chartCenterContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
    },
    chart: {
        borderRadius: moderateScale(8),
        alignSelf: 'center',
    },
    xAxisContainer: {
        position: 'relative',
        height: moderateScale(32),
        marginTop: moderateScale(8),
        alignSelf: 'center',
    },
    xAxisLabelWrapper: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    xAxisDay: {
        fontFamily: Fonts.OutfitMedium,
        textAlign: 'center',
    },
    xAxisDate: {
        fontFamily: Fonts.OutfitRegular,
        marginTop: moderateScale(1),
        textAlign: 'center',
    },
});
