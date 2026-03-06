import { SUGGESTIONS_ID } from "../../constants";

export interface UserData {
    id?: number;
    name?: string;
    email?: string;
    gender?: string;
    profile_image?: string;
    phone?: string;
    date_of_birth?: string;
    height?: number;
    weight?: number;
    fitness_goal?: string;
    activity_level?: string;
    dietary_preferences?: string;
    health_conditions?: string;
    [key: string]: any; 
}

export interface ProviderState {
    AppLogin: PropsLogin;
    suggestionVisible: boolean;
    currentSuggestion: number;
    onPressTryAgain: () => any;
    user: UserData | null;
    isAuthenticated: boolean;
}

export interface PropsLogin{
    isEmail: string,
    isRole: string,
    isName: string,
    isUserID: string,
    isProfile: string,
}

export interface AppAction{
    type: string;
    payload: any;
}

export const initialState: ProviderState = {
    AppLogin: { isEmail:'', isRole: '', isName: '', isProfile:'', isUserID: '' },
    currentSuggestion: 0,
    suggestionVisible: false,
    onPressTryAgain: () => {},
    user: null,
    isAuthenticated: false,
}