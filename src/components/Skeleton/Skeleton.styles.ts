import { createStyles, Theme } from '@material-ui/core';

const styles = ({ colors }: Theme) => {
  const { jetGrey150 } = colors.base;
  const highlight = colors.layout.backgroundTertiary;

  return createStyles({
    '@keyframes shimmer': {
      '0%': { backgroundPosition: '0% 50%', opacity: 0.75 },
      '50%': { opacity: 1 },
      '100%': { backgroundPosition: '260% 50%', opacity: 0.75 },
    },
    root: {
      flexShrink: 0,
      width: '100%',
      height: 16,
      maxWidth: '100%',
      background: `linear-gradient(135deg, ${jetGrey150} 0%, ${highlight} 40%, ${jetGrey150} 55%, ${jetGrey150} 100%)`,
      backgroundSize: '260% 100%',
      animation: '$shimmer 1.35s ease-in-out infinite',
      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
      },
    },
  });
};

export default styles;
