import { createStyles, Theme } from '@material-ui/core';
// eslint-disable-next-line import/extensions
import iStockImage from 'assets/iStock_000055982050_XXXLarge_2.png';

const styles = ({ spacing, borders, colors }: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: spacing(4),
    borderRadius: borders.radius3,
    border: `1px solid ${colors.pageElements.table.mobileCard.border}`,
    height: spacing(61),
    padding: spacing(3),
    backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.85)), url(${iStockImage})`,
    backgroundSize: 'cover',
  },
  button: {
    '& .MuiButton-label': {
      backgroundColor: 'unset',
    },
  },
});

export default styles;
