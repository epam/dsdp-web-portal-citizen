import React from 'react';
import { makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import { Link as RouterLink } from 'react-router';
import Link from '#web-components/components/Link';
import Typography from '#web-components/components/Typography';
import ArrowLeftIcon from '#web-components/assets/icons/arrowLeft.svg?react';

import styles from './LinkBack.styles';

const useStyles = makeStyles(styles, { name: 'Link' });

interface Props {
  to: string;
  title?: string;
  classNameLink?: string;
  classNameTitle?: string;
}

const LinkBack: React.FC<Props> = ({
  to,
  title,
  classNameLink,
  classNameTitle,
}) => {
  const classes = useStyles();
  return (
    <Link to={to} className={clsx(classes.link, classNameLink)} component={RouterLink}>
      <ArrowLeftIcon width={24} height={24} />
      <Typography variant="textSmall" className={classNameTitle}>
        {title}
      </Typography>
    </Link>
  );
};

export default LinkBack;
