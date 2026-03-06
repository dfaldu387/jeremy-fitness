import React, { ReactNode, createContext, useReducer } from "react";
import { AppAction, ProviderState, initialState } from "./AppProviderInterface";
import { AppReducer } from "./AppReducer";

interface Props {
  children: ReactNode;
}

const AppContext = createContext<{ appState: ProviderState; dispatch: React.Dispatch<AppAction> }>({
  appState: initialState,
  dispatch: () => null,
});
  
export const useAppContext = () => React.useContext(AppContext);

export const AppProvider: React.FC<Props> = ({ children }) => {
  const [appState, dispatch] = useReducer(AppReducer, initialState);

  return (
    <AppContext.Provider value={{ appState, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};
  