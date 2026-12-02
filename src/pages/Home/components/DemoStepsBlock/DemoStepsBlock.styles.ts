import { createStyles, Theme } from '@material-ui/core';
import { sectionInner } from '../../HomePage.styles';

const styles = ({
  spacing, spacing2, breakpoints, colors,
}: Theme) => createStyles({
  section: sectionInner({ spacing, spacing2, breakpoints }),
  root: {
    marginTop: spacing(8.25),
  },
  sectionHeader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    textAlign: 'left',
    whiteSpace: 'pre-line',
    marginBottom: spacing2(5),
  },
  sectionTitle: {
    marginBottom: spacing2(2),
  },
  sectionDescription: {
    color: colors.text.primary,
  },
  carouselContainer: {
    marginBottom: spacing(6),
  },
  stepsContainer: {
    display: 'flex',
    flexDirection: 'row',
    // flex-start: centred flex content that overflows would be clipped on the left and unreachable by scroll
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: spacing2(3),

    overflowX: 'auto',
    marginBottom: spacing2(5),
    marginLeft: 'auto',
    marginRight: 'auto',
    width: '100%',
  },
  header: {
    marginBottom: spacing(2.25),
  },
  exploreLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing(0.75),
    color: colors.navigation.textLink.enabled.text,
    textDecoration: 'none',
    '&:hover': {
      color: colors.navigation.textLink.hovered.text,
    },
  },
});

export default styles;
