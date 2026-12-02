import { createStyles, Theme } from '@material-ui/core';

const styles = ({ colors, spacing }: Theme) => createStyles({
  infoItem: {
    marginTop: spacing(2),
  },
  emailInfo: {
    marginTop: spacing(4),
  },
  name: {
    marginBottom: spacing(3),
    textTransform: 'uppercase',
  },
  linkButton: {
    padding: spacing(1, 0),
    borderRadius: spacing(1),
    '& span': {
      display: 'flex',
      alignItems: 'center',
    },
  },
  settingsTitle: {
    marginTop: spacing(7),
    marginBottom: spacing(3),
    display: 'flex',
    alignItems: 'center',
  },
  emailMessage: {
    opacity: 0.25,
  },
  profileBox: {
    marginTop: spacing(6),
  },
  link: {
    color: colors.text.primary,
    marginLeft: spacing(1),
  },
  borderBottom: {
    marginBottom: spacing(5),
  },
  mt4: {
    marginTop: spacing(4),
  },
});

export default styles;
