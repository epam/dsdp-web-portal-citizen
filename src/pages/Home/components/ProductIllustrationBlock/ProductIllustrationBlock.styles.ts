import { createStyles, Theme } from '@material-ui/core';
import { sectionInner } from '../../HomePage.styles';

const styles = ({
  spacing, spacing2, breakpoints,
}: Theme) => createStyles({
  section: sectionInner({ spacing, spacing2, breakpoints }),
  image: {
    display: 'block',
    width: '100%',
    height: 'auto',
  },
});

export default styles;
