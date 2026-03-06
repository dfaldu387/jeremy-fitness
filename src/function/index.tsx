import { AppAlert } from "@components/shared";
import { Linking, Platform, Share } from "react-native";

export function formatDate(date: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  return `${month} - ${day} - ${year}`;
}

export function emailValidation(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export const getAlphabeticalSections = (data: any) => {
  const grouped: any = {};
  data.forEach((item: any) => {
    const letter = item.name[0].toUpperCase();
    if (!grouped[letter]) grouped[letter] = [];
    grouped[letter].push(item);
  });

  return Object.keys(grouped).sort().map((letter) => ({
    title: letter,
    data: grouped[letter].sort((a: any, b: any) => a.name.localeCompare(b.name)),
  }));
};

export const formatThreeDividerDate = (inputDate: any) => {
  const date = new Date(inputDate);

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const month = months[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();

  return `${month} - ${day} - ${year}`;
};

export const onShare = async (shareDetails: any) => {
  try {
    const messageParts = [
      shareDetails?.title || 'News',
      shareDetails?.details || '',
      shareDetails?.link ? `Read more: ${shareDetails.link}` : ''
    ];

    const message = messageParts.filter(Boolean).join('\n\n');

    const result = await Share.share({
      message,
      title: shareDetails?.title || 'News',
      url: shareDetails?.link || undefined,
    });

    if (result.action === Share.sharedAction) {
      if (result.activityType) {
        console.log('Shared with activity type: ', result.activityType);
      } else {
        console.log('Shared successfully');
      }
    } else if (result.action === Share.dismissedAction) {
      console.log('Share dismissed');
    }
  } catch (error: any) {
    console.log('Error sharing:', error.message);
  }
};

export const formatDateDayAndMonth = (dateString: string | null) => {
  if (!dateString) return null;
  const date = new Date(dateString);

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');

  return `${day}.${month}`;
};

export const shareViaSocials = async (referralLink: string) => {
  if (!referralLink) return;

  const message = `Join Sapient Eleven using my referral link: ${referralLink}`;

  try {
    const result = await Share.share({
      message,
      title: 'Join Sapient Eleven',
      url: referralLink,
    });

    if (result.action === Share.sharedAction) {
      if (result.activityType) {
        console.log('Shared with activity type: ', result.activityType);
      } else {
        console.log('Shared successfully');
      }
    } else if (result.action === Share.dismissedAction) {
      console.log('Share dismissed');
    }
  } catch (err: any) {
    console.log('Error sharing via socials:', err.message);
  }
};


export const shareViaEmail = async (referralLink: string) => {
  if (!referralLink) return;

  const message = `Join Sapient Eleven using my referral link: ${referralLink}`;
  const emailUrl = `mailto:?subject=${encodeURIComponent('Join Sapient Eleven')}&body=${encodeURIComponent(message)}`;

  const canOpen = await Linking.canOpenURL(emailUrl);
  if (canOpen) {
    await Linking.openURL(emailUrl);
  } else {
    AppAlert.show('error', 'No email client found!');
  }
};

export const shareViaSMS = async (referralLink: string) => {
  if (!referralLink) return;

  const message = `Join Sapient Eleven using my referral link: ${referralLink}`;
  const smsUrl = Platform.OS === 'ios'
    ? `sms:&body=${encodeURIComponent(message)}`
    : `sms:?body=${encodeURIComponent(message)}`;

  const canOpen = await Linking.canOpenURL(smsUrl);
  if (canOpen) {
    await Linking.openURL(smsUrl);
  } else {
    AppAlert.show('error', 'No SMS client found!');
  }
};

export const maskEmail = (email: string) => {
  if (!email) return '';
  const [name, domain] = email.split('@');
  if (!name || !domain) return email;
  const firstChar = name[0];
  const domainName = domain.split('.')[0];
  const domainExt = domain.split('.')[1] || '';
  return `${firstChar}---${domainName}.${domainExt}`;
};

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);

  const formattedDate = date.toLocaleString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return formattedDate.replace(',', ' @');
}

export function getShareText(recipe: any) {
  if (!recipe) {
    return "Check out this recipe from Sapien Eleven App";
  }

  const ingredients = recipe.ingredients && Array.isArray(recipe.ingredients)
    ? recipe.ingredients.map((i: any) => `• ${i.name || ''} - ${i.quantity || ''}`).join("\n")
    : "No ingredients available";

  const steps = recipe.cooking_steps_instructions && Array.isArray(recipe.cooking_steps_instructions)
    ? recipe.cooking_steps_instructions.map((s: any) => `${s.step}. ${s.description}`).join("\n")
    : "No cooking steps available";

  let message = `🍽 ${recipe.dish_name || 'Recipe'}`;

  if (recipe.description) {
    message += `\n\n${recipe.description}`;
  }

  if (recipe.servings) {
    message += `\n\nServings: ${recipe.servings}`;
  }

  if (recipe.total_time_minutes) {
    message += `\nTotal Time: ${recipe.total_time_minutes} min`;
  }

  message += `\n\nIngredients:\n${ingredients}`;
  message += `\n\nSteps:\n${steps}`;

  if (recipe.nutrition_facts) {
    message += `\n\nNutrition (per serving):`;
    if (recipe.nutrition_facts.calories) message += `\nCalories: ${recipe.nutrition_facts.calories}`;
    if (recipe.nutrition_facts.protein_g) message += `\nProtein: ${recipe.nutrition_facts.protein_g}g`;
    if (recipe.nutrition_facts.fat_g) message += `\nFat: ${recipe.nutrition_facts.fat_g}g`;
  }

  message += `\n\nShared via Sapien Eleven App`;

  return message;
};

export const transformAiFoodToEntry = (
  aiResponse: any,
  foodType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
) => {
  const data = aiResponse.data;

  return {
    id: Date.now(), // or backend id
    dish_name: data.dish_name,
    food_time: new Date().toLocaleTimeString('en-GB'), // HH:mm:ss
    food_type: foodType,
    total_weight_grams: data.total_weight_grams,
    water_content_ml: data.water_content_ml,
    food_image: data.saved_image_path,
    food_entry_source: 'AI',
    calories: data.nutritional_info?.calories?.amount_g ?? 0,
    nutritional_info: data.nutritional_info,
    ingredients_detected: data.ingredients_detected,
    grocery_items: data.grocery_items,
  };
};
