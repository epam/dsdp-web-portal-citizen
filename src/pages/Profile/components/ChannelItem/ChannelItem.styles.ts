import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  colors, spacing, breakpoints, borders,
}: Theme) => createStyles({
  root: {
    paddingBottom: spacing(5) - 2,
    marginBottom: spacing(5),
  },
  label: {
    color: colors.text.secondary,
    marginBottom: spacing(1),
  },
  box: {
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid',
    borderRadius: borders.radius3,
    borderColor: colors.base.blueTransparent300,
    marginTop: spacing(1),
    padding: spacing(4, 4, 4, 5),
  },
  boxChannel: {
    width: '100%',
  },
  icon: {
    marginRight: spacing(1),
    '& svg': {
      width: `${spacing(6)}px !important;`,
      height: `${spacing(6)}px !important;`,
    },
  },
  editButton: {
    display: 'flex',
    position: 'absolute',
    height: spacing(4),
    width: spacing(4),
    textAlign: 'center',
    placeContent: 'center',
    lineHeight: 0,
    padding: 0,
    borderRadius: borders.radius1,
    right: 0,
    top: 0,
    '& span': {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
  },
  channel: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: spacing(2),
    position: 'relative',
  },
  channelName: {
    display: 'flex',
    wordBreak: 'break-all',
  },
  hint: {
    marginBottom: spacing(4) - 4,
    [breakpoints.down('tabletL')]: {
      marginLeft: spacing(-7),
    },
  },
  contentBlock: {
    display: 'flex',
    flexDirection: 'column',
    flexWrap: 'wrap',
    padding: spacing(3),
    marginTop: spacing(2),
    borderRadius: borders.radius3,
    justifyContent: 'flex-start',
    columnGap: spacing(4),
    backgroundColor: colors.base.jetGrey50,
  },
  actionsBlock: {
    display: 'flex',
    alignItems: 'center',
    paddingTop: spacing(2),
    borderTop: `2px solid ${colors.layout.divider300}`,
  },
  notificationLabel: {
    marginLeft: spacing(2),
  },
});

export default styles;
