import { createStyles, Theme } from '@material-ui/core';

type StyleProps = { objectPosition: string | undefined };

const styles = (_theme: Theme) => createStyles({
  image: ({ objectPosition }: StyleProps) => ({
    ...(objectPosition && { objectPosition }),
  }),
});

export default styles;
