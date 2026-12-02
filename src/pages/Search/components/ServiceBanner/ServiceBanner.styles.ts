import { createStyles, Theme } from '@material-ui/core';
import bannerBg from 'assets/service-banner-bg.png';

const styles = ({
  spacing, colors, borders, breakpoints,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing(4),
    padding: spacing(5, 4),
    backgroundImage: `url(${bannerBg})`,
    backgroundSize: '100% 100%',
    backgroundRepeat: 'no-repeat',
    borderRadius: borders.radius3,
  },
  title: {
    paddingTop: spacing(16),
    color: colors.text.highlight,
    [breakpoints.down('tabletL')]: {
      paddingTop: spacing(8),
    },
  },
  description: {
    color: colors.text.primary,
    fontSize: 18,
    lineHeight: '30px',
  },
  action: {
    '& .MuiButton-root': {
      borderRadius: 24,
      minWidth: 120,
      height: 48,
    },
    '& .MuiButton-label': {
      padding: spacing(2, 5),
    },
  },
});

export default styles;
