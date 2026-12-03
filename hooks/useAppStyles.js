import { useMemo } from 'react';

import { useTheme } from '../context/ThemeContext';
import { createStyles } from '../styles';

export default function useAppStyles() {
  const { theme } = useTheme();

  const styles = useMemo(() => {
    return createStyles(theme);
  }, [theme]);

  return styles;
}