import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import { useNavigate } from 'react-router';
import Typography from '#web-components/components/Typography';
import Button from '#web-components/components/Button';
import { GuideCta } from 'api/cms';
import { ROUTES } from 'constants/routes';
import ctaBg from 'assets/cta-bg.png';
import styles from './GuideSidebar.styles';

interface GuideSidebarProps {
  tocItems: string[];
  onScrollTo: (title: string) => () => void;
  cta?: GuideCta | null;
  className?: string;
  activeItem?: string;
}

const useStyles = makeStyles(styles, { name: 'GuideSidebar' });

const GuideSidebar: React.FC<GuideSidebarProps> = ({
  tocItems, onScrollTo, cta, className, activeItem: activeItemProp,
}) => {
  const classes = useStyles();
  const navigate = useNavigate();
  const activeItem = activeItemProp || tocItems[0] || '';

  const handleTocClick = (item: string) => () => {
    onScrollTo(item)();
  };

  return (
    <Box className={clsx(classes.root, className)}>
      {cta && (
        <Box className={classes.nextStepBox}>
          <img src={ctaBg} alt="" aria-hidden="true" className={classes.nextStepBg} />
          <Box className={classes.nextStepContent}>
            <Box className={classes.nextStepText}>
              <Typography variant="h4Landing" component="div" className={classes.nextStepTitle}>
                {cta.title}
              </Typography>
              {cta.description && (
                <Typography variant="textBig" component="div" className={classes.nextStepDescription}>
                  {cta.description}
                </Typography>
              )}
            </Box>
            {cta.buttonLabel && (
              <Box className={classes.ctaButton}>
                <Button
                  onClick={() => {
                    if (cta.service) {
                      navigate(ROUTES.SERVICE_DESCRIPTION.replace(':serviceId', cta.service.documentId));
                    }
                  }}
                >
                  {cta.buttonLabel}
                </Button>
              </Box>
            )}
          </Box>
        </Box>
      )}

      {tocItems.length > 0 && (
        <Box className={classes.tocBox}>
          {tocItems.map((item) => (
            <Box
              key={item}
              className={clsx(classes.tocItem, activeItem === item && classes.tocItemActive)}
              onClick={handleTocClick(item)}
            >
              <Typography
                variant="accentRegular"
                component="div"
                className={clsx(classes.tocItemText, activeItem === item && classes.tocItemTextActive)}
              >
                {item}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default GuideSidebar;
