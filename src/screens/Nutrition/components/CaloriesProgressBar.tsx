import React, { useState, useRef } from 'react';
import { View, FlatList, NativeSyntheticEvent, NativeScrollEvent, StyleSheet } from 'react-native';
import { screenWidth } from '@styles';
import ProgressCard from './ProgressCard';

const CARD_WIDTH = screenWidth * 0.88;
const CARD_MARGIN = 12;

interface CaloriesProgressBarProps {
  totalCalories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  saturatedFat?: number;
  fiber?: number;
  sugar?: number;
  waterIntake?: number;
  cholesterol?: number;
}

export default function CaloriesProgressScreen({
  totalCalories = 0,
  protein = 0,
  carbs = 0,
  fat = 0,
  saturatedFat = 0,
  fiber = 0,
  sugar = 0,
  waterIntake = 0,
  cholesterol = 0,
}: CaloriesProgressBarProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const toggleExpandAll = () => setExpanded(!expanded);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = event.nativeEvent.contentOffset.x;
    const index = Math.round(x / (CARD_WIDTH + CARD_MARGIN * 2));
    setActiveIndex(index);
  };

  const proteinCals = protein * 4;
  const carbsCals = carbs * 4;
  const fatCals = fat * 9;
  const totalMacroCals = proteinCals + carbsCals + fatCals || 1;

  const proteinPercent = Math.round((proteinCals / totalMacroCals) * 100);
  const carbsPercent = Math.round((carbsCals / totalMacroCals) * 100);
  const fatPercent = Math.round((fatCals / totalMacroCals) * 100);

  const ProgressCardsData = [
    { id: 'calories', title: 'Calories', type: 'calories', stats: { goal: 2400, intake: totalCalories, burned: 0, net: totalCalories, excess: totalCalories > 2400 ? totalCalories - 2400 : 0 } },
    { id: 'macros', title: 'Macronutrients', type: 'macros', stats: { fat: `${fatPercent}%`, carbs: `${carbsPercent}%`, protein: `${proteinPercent}%` } },
    { id: 'protein', title: 'Protein', type: 'nutrient', stats: { current: `${protein}g`, goal: '65g', diff: `${protein >= 65 ? '+' : ''}${(protein - 65).toFixed(0)}g` } },
    { id: 'carbs', title: 'Carbs', type: 'nutrient', stats: { current: `${carbs}g`, goal: '200g', diff: `${carbs >= 200 ? '+' : ''}${(carbs - 200).toFixed(0)}g` } },
    { id: 'fat', title: 'Fat', type: 'nutrient', stats: { current: `${fat}g`, goal: '60g', diff: `${fat >= 60 ? '+' : ''}${(fat - 60).toFixed(0)}g` } },
    { id: 'satfat', title: 'Saturated Fat', type: 'nutrient', stats: { current: `${saturatedFat}g`, goal: '10g', diff: `${saturatedFat >= 10 ? '+' : ''}${(saturatedFat - 10).toFixed(0)}g` } },
    { id: 'netcarbs', title: 'Net Carbohydrates', type: 'nutrient', stats: { current: `${Math.max(0, carbs - fiber)}g`, goal: '180g', diff: `${(carbs - fiber) >= 180 ? '+' : ''}${((carbs - fiber) - 180).toFixed(0)}g` } },
    { id: 'cholesterol', title: 'Cholesterol', type: 'nutrient', stats: { current: `${cholesterol}mg`, goal: '300mg', diff: `${cholesterol >= 300 ? '+' : ''}${(cholesterol - 300).toFixed(0)}mg` } },
    { id: 'fibre', title: 'Fibre', type: 'nutrient', stats: { current: `${fiber}g`, goal: '30g', diff: `${fiber >= 30 ? '+' : ''}${(fiber - 30).toFixed(0)}g` } },
    { id: 'sugar', title: 'Sugar', type: 'nutrient', stats: { current: `${sugar}g`, goal: '25g', diff: `${sugar >= 25 ? '+' : ''}${(sugar - 25).toFixed(0)}g` } },
    { id: 'water', title: 'Water', type: 'water', stats: { value: `${waterIntake} ml` } },
  ];

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={ProgressCardsData}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ProgressCard
            item={item}
            index={index}
            totalCards={ProgressCardsData.length}
            expanded={expanded}
            toggleExpand={toggleExpandAll}
            activeIndex={activeIndex}
          />
        )}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + CARD_MARGIN * 2}
        decelerationRate="fast"
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.contentContainer}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: (screenWidth - CARD_WIDTH) / 2,
  },
  separator: {
    width: CARD_MARGIN * 2,
  },
});
