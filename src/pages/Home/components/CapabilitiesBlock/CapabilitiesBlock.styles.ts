import { createStyles, Theme } from '@material-ui/core';
import { sectionInner } from '../../HomePage.styles';

const styles = ({
  spacing, spacing2, breakpoints, colors,
}: Theme) => createStyles({
  section: sectionInner({ spacing, spacing2, breakpoints }),
  root: {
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
  cardsContainer: {
    width: '100%',
  },
  cardsRow: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing2(3),
  },
  closingStatement: {
    marginTop: spacing2(5),
    color: colors.text.primary,
    textAlign: 'left',
    whiteSpace: 'pre-line',
  },
  ctaButton: {
    // Figma mobile frame: no arrow on this button
    [breakpoints.down('tabletS')]: {
      '& .MuiButton-endIcon': {
        display: 'none',
      },
    },
  },
  ctaWrapper: {
    display: 'flex',
    justifyContent: 'flex-start',
    marginTop: spacing2(5),
    marginBottom: spacing(2.25),
  },
});

export default styles;
