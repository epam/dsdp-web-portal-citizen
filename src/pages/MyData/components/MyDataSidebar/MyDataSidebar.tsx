import React from 'react';
import { Box } from '@material-ui/core';
import Typography from '#web-components/components/Typography';
import Button from '#web-components/components/Button';
import { MyDataSidebar as MyDataSidebarType } from 'api/cms';

import clsx from 'clsx';
import { useStyles } from './MyDataSidebar.styles';

export interface MyDataSidebarProps {
  sidebar: MyDataSidebarType;
  onViewMyDataClick: () => void;
  className?: string;
}

export default function MyDataSidebar({ sidebar, onViewMyDataClick, className }: Readonly<MyDataSidebarProps>) {
  const classes = useStyles();

  return (
    <Box className={clsx(classes.wrapper, className)}>
      {sidebar.ctaButton && (
        <Button fullWidth onClick={onViewMyDataClick} data-disable-in-preview>
          {sidebar.ctaButton}
        </Button>
      )}
      {sidebar.ctaButtonDescription && (
        <Typography align="center" variant="textSmall" className={classes.description}>
          {sidebar.ctaButtonDescription}
        </Typography>
      )}
    </Box>
  );
}
