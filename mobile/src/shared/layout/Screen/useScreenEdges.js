import { useNavigation } from '@react-navigation/native';

export default function useScreenEdges({ hasHeader, hasFooter, override }) {
  const navigation = useNavigation();
  const state = navigation.getState?.();
  const isInsideTab = state?.type === 'tab';

  if (Array.isArray(override)) {
    return {
      top: override.includes('top'),
      bottom: override.includes('bottom'),
    };
  }

  return {
    top: !hasHeader,
    bottom: !hasFooter && !isInsideTab,
  };
}
