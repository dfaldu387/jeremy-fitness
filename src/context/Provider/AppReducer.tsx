import { AppAction, initialState, ProviderState } from "./AppProviderInterface";
import { ProviderType } from "./ProviderType";

export const AppReducer = (appState: ProviderState, action: AppAction): ProviderState => {
    switch (action.type) {
      case ProviderType.onTryAgain:
        return { ...appState, onPressTryAgain: action.payload };
      case ProviderType.AppLogin:
        return { ...appState, AppLogin: action.payload };
      case ProviderType.SuggestionVisible:
        return { ...appState, suggestionVisible: action.payload };
      case ProviderType.CurrentSuggestion:
        return { ...appState, currentSuggestion: action.payload };
      case ProviderType.SetUser:
        return {
          ...appState,
          user: action.payload,
          isAuthenticated: !!action.payload,
        };
      case ProviderType.Logout:
        return {
          ...initialState,
          user: null,
          isAuthenticated: false,
        };
      default:
        return appState;
    }
  };
  