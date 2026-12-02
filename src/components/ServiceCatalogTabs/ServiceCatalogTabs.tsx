import React, { useState } from 'react';
import {
  makeStyles, useMediaQuery, useTheme, withStyles,
} from '@material-ui/core';
import clsx from 'clsx';
import { CaretDownIcon } from '@phosphor-icons/react';
import BottomSheet from '#web-components/components/BottomSheet';
import MenuList from '#web-components/components/MenuList';
import MenuItem from '#web-components/components/MenuList/components/MenuItem';
import Typography from '#web-components/components/Typography';
import { TabPanel } from '#web-components/components/Tabs';
import TabsBase from '#web-components/components/Tabs/Tabs';
import tabsStyles from '#web-components/components/Tabs/Tabs.styles';
import { CatalogTab, CatalogTabType } from 'api/cms';
import styles from './ServiceCatalogTabs.styles';

export interface ServiceCatalogTabsProps {
  tabs: CatalogTab[];
  activeTab: CatalogTabType;
  onTabChange: (type: CatalogTabType) => void;
}

// The shared Tabs collapse into a dropdown below tabletL, while the tablet frame keeps the tab row.
// Only the mobile frame uses a dropdown, and it is drawn here as the selected tab with a chevron.
const Tabs = withStyles(tabsStyles)(TabsBase);

const useStyles = makeStyles(styles, { name: 'ServiceCatalogTabs' });

export default function ServiceCatalogTabs({
  tabs,
  activeTab,
  onTabChange,
}: Readonly<ServiceCatalogTabsProps>) {
  const classes = useStyles();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('tabletS'));

  const [isOpen, setIsOpen] = useState(false);

  if (tabs.length === 0) {
    return null;
  }

  const activeIndex = Math.max(tabs.findIndex((tab) => tab.type === activeTab), 0);

  if (isMobile) {
    return (
      <>
        <button
          type="button"
          className={clsx(classes.dropdown, { [classes.dropdownOpen]: isOpen })}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(true)}
        >
          <Typography variant="accentBig" component="span">{tabs[activeIndex].label}</Typography>
          <CaretDownIcon size={20} className={classes.dropdownIcon} />
        </button>

        <BottomSheet open={isOpen} onToggleDrawer={setIsOpen}>
          <MenuList>
            {tabs.map((tab, index) => (
              <MenuItem
                key={tab.type}
                selected={index === activeIndex}
                onClick={() => {
                  setIsOpen(false);
                  onTabChange(tab.type);
                }}
              >
                {tab.label}
              </MenuItem>
            ))}
          </MenuList>
        </BottomSheet>
      </>
    );
  }

  return (
    <Tabs
      classes={{ tabs: classes.tabs, tabRoot: classes.tabRoot, mediumSize: classes.mediumSize }}
      activeIndex={activeIndex}
      handleIndexChange={(index) => onTabChange(tabs[index].type)}
      hidePanels
      isLessThanTabletL={false}
      isLessThanTabletS={false}
    >
      {tabs.map((tab) => (
        <TabPanel key={tab.type} title={tab.label} code={tab.type} />
      ))}
    </Tabs>
  );
}
