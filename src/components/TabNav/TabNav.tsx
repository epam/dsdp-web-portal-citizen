import React from 'react';
import { makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import styles from './TabNav.styles';

export interface TabNavItem {
  key: string;
  label: string;
}

export interface TabNavProps {
  tabs: TabNavItem[];
  activeTab: string;
  onTabChange: (key: string) => void;
  className?: string;
}

const useStyles = makeStyles(styles, { name: 'TabNav' });

export default function TabNav({
  tabs, activeTab, onTabChange, className,
}: Readonly<TabNavProps>) {
  const classes = useStyles();

  return (
    <nav className={className}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={clsx(classes.tab, tab.key === activeTab && classes.tabSelected)}
          onClick={() => onTabChange(tab.key)}
        >
          <Typography variant="accentBig" component="span">
            {tab.label}
          </Typography>
        </button>
      ))}
    </nav>
  );
}