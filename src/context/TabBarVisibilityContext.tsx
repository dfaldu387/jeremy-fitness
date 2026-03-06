import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

interface TabBarVisibilityContextType {
  isTabBarVisible: boolean;
  setTabBarVisible: (visible: boolean) => void;
  handleScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

const TabBarVisibilityContext = createContext<TabBarVisibilityContextType>({
  isTabBarVisible: true,
  setTabBarVisible: () => {},
  handleScroll: () => {},
});

export const TabBarVisibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isTabBarVisible, setTabBarVisible] = useState(true);
  const lastScrollY = useRef(0);
  const scrollThreshold = 10;

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentScrollY = event.nativeEvent.contentOffset.y;
    const diff = currentScrollY - lastScrollY.current;

    if (currentScrollY <= 0) {
      setTabBarVisible(true);
    } else if (diff > scrollThreshold) {
      setTabBarVisible(false);
    } else if (diff < -scrollThreshold) {
      setTabBarVisible(true);
    }

    lastScrollY.current = currentScrollY;
  }, []);

  return (
    <TabBarVisibilityContext.Provider value={{ isTabBarVisible, setTabBarVisible, handleScroll }}>
      {children}
    </TabBarVisibilityContext.Provider>
  );
};

export const useTabBarVisibility = () => useContext(TabBarVisibilityContext);
