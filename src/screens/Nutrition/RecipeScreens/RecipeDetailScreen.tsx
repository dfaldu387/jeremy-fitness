import React from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { AppIcons, AppText, AppView } from '@components/shared';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fonts, Colors } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getShareText, onShare } from '../../../function';
import { ArrowDown, CalendarIcon, ShareIcon } from '@svgs/index';

export default function RecipeDetailScreen() {
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const data = route.params?.recipe || {};
    const recipe = data.recipe || data;

    const handleShare = async () => {
        if (!recipe || !recipe.dish_name) {
            return;
        }

        try {
            const shareText = getShareText(recipe);
            await onShare({
                title: recipe.dish_name,
                details: shareText,
            });
        } catch (error) {
            console.log('Error sharing recipe:', error);
        }
    };

    const formattedIngredients = (() => {
        if (!recipe.ingredients) return null;

        const list = recipe.ingredients.map(
            item => `${item.quantity} ${item.name}`
        );

        const mid = Math.ceil(list.length / 2);

        return {
            left: list.slice(0, mid),
            right: list.slice(mid),
        };
    })();

    return (
        <AppView style={[styles.container, { paddingTop: insets.top }]}>
            <CommonHeaderNewsContents menuIconPressScreen="NutritionDashboard" />

            <AppText style={styles.title}>Recipe Book</AppText>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.contentWrapper}>

                    <View style={styles.mealRow}>
                        <AppText style={[styles.mealType, { color: theme.text }]}>
                            {data.mealType || "Recipe"}
                        </AppText>

                        <View style={styles.topIcons}>
                            <AppIcons type="FontAwesome" name="heart" size={18} color={recipe.is_favorite ? Colors.red1 : theme.text1} />

                            <TouchableOpacity onPress={handleShare}>
                                <ShareIcon width={18} height={18} color={theme.text} />
                            </TouchableOpacity>

                            <CalendarIcon width={18} height={18} fill={theme.text} />
                        </View>
                    </View>

                    <View style={[styles.card, { backgroundColor: theme.appBackground3 }]}>

                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={styles.cardHeader}>
                            <AppText
                                style={[styles.recipeName, { color: theme.text }]}
                                numberOfLines={1}>
                                {recipe.dish_name || "Recipe"}
                            </AppText>
                            <ArrowDown width={16} height={16} color={Colors.red1} />
                        </TouchableOpacity>

                        <AppText style={[styles.description, { color: theme.text1 }]}>
                            {recipe.description || "No description available"}
                        </AppText>

                        {formattedIngredients && (
                            <View style={styles.section}>
                                <AppText style={[styles.sectionHeader, { color: theme.text }]}>
                                    Ingredients
                                </AppText>

                                <View style={styles.ingredientsRow}>
                                    <View style={styles.ingredientColumn}>
                                        {formattedIngredients.left.map((item, index) => (
                                            <AppText
                                                key={index}
                                                style={[styles.ingredientText, { color: theme.text1 }]}>
                                                • {item}
                                            </AppText>
                                        ))}
                                    </View>

                                    <View style={styles.ingredientColumnRight}>
                                        {formattedIngredients.right.map((item, index) => (
                                            <AppText
                                                key={index}
                                                style={[styles.ingredientText, { color: theme.text1 }]}>
                                                • {item}
                                            </AppText>
                                        ))}
                                    </View>
                                </View>
                            </View>
                        )}

                        {recipe.cooking_steps_instructions && (
                            <View style={styles.section}>
                                <AppText style={[styles.sectionHeader, { color: theme.text }]}>
                                    Cooking Instructions
                                </AppText>

                                {recipe.cooking_steps_instructions.map((step, index) => (
                                    <AppText
                                        key={index}
                                        style={[styles.stepText, { color: theme.text1 }]}>
                                        {index + 1}. {step.description}
                                    </AppText>
                                ))}
                            </View>
                        )}
                    </View>
                </View>
            </ScrollView>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 120,
    },
    contentWrapper: {
        marginTop: 20,
    },
    title: {
        fontFamily: Fonts.DrukWideBold,
        fontSize: 18,
        textAlign: 'center',
        marginTop: 10,
    },
    mealRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 10,
    },
    mealType: {
        fontSize: 16,
        fontFamily: Fonts.SyneBold,
    },
    topIcons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    card: {
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    recipeName: {
        fontSize: 18,
        fontFamily: Fonts.SyneBold,
        flex: 1,
        paddingRight: 8,
    },
    description: {
        fontSize: 14,
        fontFamily: Fonts.SyneRegular,
        marginBottom: 12,
    },
    sectionHeader: {
        fontSize: 15,
        fontFamily: Fonts.SyneBold,
        marginBottom: 8,
    },
    ingredientsRow: {
        flexDirection: 'row',
        marginTop: 6,
    },
    ingredientText: {
        fontSize: 13,
        fontFamily: Fonts.SyneRegular,
        marginBottom: 6,
    },
    stepText: {
        fontSize: 13,
        fontFamily: Fonts.SyneRegular,
        marginBottom: 8,
    },
    section: {
        marginTop: 18,
    },
    ingredientColumn: {
        flex: 1,
        paddingRight: 8,
    },
    ingredientColumnRight: {
        flex: 1,
    },
});
