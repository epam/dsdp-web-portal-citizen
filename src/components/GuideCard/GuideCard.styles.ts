import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, borders, colors, shadow,
}: Theme) => createStyles({
  root: ({ isEven }: { isEven?: boolean }) => ({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flex: '1 0 0',
    minWidth: 0,
    minHeight: 282,
    width: '100%',
    borderRadius: borders.radius3,
    border: `1px solid ${colors.layout.divider300}`,
    padding: spacing(5, 4),
    background: isEven
      ? `linear-gradient(294deg, ${colors.base.jetGrey100} 0%, ${colors.base.white} 60%)`
      : `linear-gradient(294deg, ${colors.base.white} 40.16%, ${colors.base.jetGrey100} 100%)`,
    cursor: 'pointer',
    transition: 'box-shadow 0.2s ease',
    userSelect: 'none',
    overflow: 'hidden',
    '&:hover': {
      boxShadow: shadow.dropShadow400,
    },
  }),
  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing(4),
    width: spacing(8),
    height: spacing(8),
    borderRadius: '50%',
    backgroundColor: colors.additional.royalBlue150,
    '& svg, & img': {
      width: spacing(4),
      height: spacing(4),
    },
    '& svg path': {
      fill: colors.additional.purple500,
      stroke: colors.additional.purple500,
    },
  },
  timeToRead: {
    marginBottom: spacing(1),
  },
  title: {
    marginBottom: spacing(2),
    color: colors.text.primary,
    transition: 'color 0.2s ease',
    '$root:hover &': {
      color: colors.navigation.textLink.hovered.text,
    },
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
  },
  categories: {
    width: '100%',
    minWidth: 0,
    paddingTop: spacing(3),
    justifyContent: 'flex-start',
  },
  actionButton: {
    marginTop: 'auto',
    alignSelf: 'flex-start',
    paddingLeft: 0,
    paddingRight: 0,
  },
});

export default styles;
