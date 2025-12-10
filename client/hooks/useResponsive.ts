import { Platform, useWindowDimensions } from "react-native";

export const BREAKPOINTS = {
  mobile: 480,
  tablet: 768,
  desktop: 1024,
};

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  
  const isWeb = Platform.OS === "web";
  const isMobile = width < BREAKPOINTS.tablet;
  const isTablet = width >= BREAKPOINTS.tablet && width < BREAKPOINTS.desktop;
  const isDesktop = width >= BREAKPOINTS.desktop;
  
  const maxContentWidth = isDesktop ? 600 : isTablet ? 500 : undefined;
  const containerPadding = isDesktop ? 40 : isTablet ? 32 : 16;
  
  return {
    width,
    height,
    isWeb,
    isMobile,
    isTablet,
    isDesktop,
    maxContentWidth,
    containerPadding,
  };
}
