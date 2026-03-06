# Fitness App

This is a React Native mobile application designed for fitness enthusiasts. It combines fitness tracking with social features, rewards, and cryptocurrency integration.

## Features

*   **User Authentication:** Secure sign-up and login with OTP verification.
*   **Onboarding:** A guided process to set up the user's profile and preferences.
*   **Fitness Tracking:** (Assumed) Tracking of fitness activities like steps, workouts, and nutrition.
*   **Social & Community:**
    *   **News Feed:** Stay updated with the latest news and articles.
    *   **Invite Friends:** Share the app with friends.
*   **Rewards & Gamification:**
    *   **Giveaways:** Participate in giveaways and win prizes.
    *   **Legend MP:** (Assumed) A rewards or loyalty point system.
*   **Crypto Integration:**
    *   **WalletConnect:** Connect to a crypto wallet.
    *   **Stripe:** (Assumed) For in-app purchases or subscriptions.
*   **AI-Powered Features:**
    *   **OpenAI:** (Assumed) Integration with OpenAI for features like personalized recommendations or a chatbot.
*   **User Profile:**
    *   Manage account information.
    *   Customize notification and reminder settings.
    *   Change password.
*   **Device Sync:** Sync with other devices.

## Tech Stack

*   **Core:** React Native, TypeScript
*   **Navigation:** React Navigation
*   **State Management:** React Context
*   **UI:** React Native Paper, React Native Vector Icons, and other UI components
*   **Payments:** Stripe
*   **Crypto:** WalletConnect, Ethers
*   **Storage:** AsyncStorage, MMKV
*   **Linting & Formatting:** ESLint, Prettier

## Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

### 1. Install Dependencies

```sh
npm install
# or
yarn install
```

### 2. Configure Environment Variables

Create a `.env` file in the root of the project and add the necessary environment variables. You can use the `.env.example` file as a template.

### 3. Start Metro

```sh
npm start
# or
yarn start
```

### 4. Run the App

#### Android

```sh
npm run android
# or
yarn android
```

#### iOS

```sh
cd ios && pod install && cd ..
npm run ios
# or
yarn ios
```

## Folder Structure

```
FitnessApp/
├── android/          # Android native project
├── ios/              # iOS native project
├── src/
│   ├── asset/        # Images, fonts, and other static assets
│   ├── components/   # Reusable UI components
│   ├── constants/    # App-wide constants
│   ├── context/      # React context providers
│   ├── customHooks/  # Custom React hooks
│   ├── function/     # Utility functions
│   ├── helper/       # Helper functions and classes
│   ├── navigation/   # Navigation stacks and configurations
│   ├── screens/      # Application screens
│   ├── styles/       # Global styles and themes
│   └── utils/        # Utility functions and endpoints
├── .env              # Environment variables
├── App.tsx           # Main application component
└── package.json      # Project dependencies and scripts
```