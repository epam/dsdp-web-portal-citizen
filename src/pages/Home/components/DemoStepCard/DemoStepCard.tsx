import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import { ArrowRightIcon } from '@phosphor-icons/react';
import Typography from '#web-components/components/Typography';
import Button, { ButtonVariants } from '#web-components/components/Button';
import IconButton from '#web-components/components/IconButton';
import { DemoStep } from 'api/cms';
import styles from './DemoStepCard.styles';

export type DemoStepCardProps = {
  step: DemoStep;
  order: number;
  // without it the card is informational: no button, not clickable
  onClick?: () => void;
  featured?: boolean;
  buttonLabel?: string;
  buttonAriaLabel?: string;
  className?: string;
  'data-xpath'?: string;
};

const useStyles = makeStyles(styles, { name: 'DemoStepCard' });

export default function DemoStepCard({
  step,
  order,
  onClick,
  featured,
  buttonLabel,
  buttonAriaLabel,
  className,
  'data-xpath': dataXpath,
}: Readonly<DemoStepCardProps>) {
  const classes = useStyles();

  const renderButton = () => {
    if (!onClick) return null;
    if (buttonLabel) {
      return (
        <Button
          variant={ButtonVariants.primary}
          fullWidth
          className={clsx(classes.button, classes.labelButton)}
        >
          {buttonLabel}
        </Button>
      );
    }
    return (
      <IconButton
        className={clsx(classes.button, classes.iconButton)}
        aria-label={buttonAriaLabel}
      >
        <ArrowRightIcon size={24} />
      </IconButton>
    );
  };

  return (
    <Box
      className={clsx(classes.root, onClick && classes.clickable, featured && classes.rootFeatured, className)}
      data-xpath={dataXpath}
      onClick={onClick}
    >
      <Box className={classes.content}>
        <Box className={classes.header}>
          <Typography variant="h2Landing" component="span" className={classes.order}>
            {String(order).padStart(2, '0')}
          </Typography>
          <Box className={classes.textBlock}>
            <Typography variant="h2" className={classes.title}>
              {step.title}
            </Typography>
            {step.subtitle && (
              <Typography variant="accentBig" className={classes.subtitle}>
                {step.subtitle}
              </Typography>
            )}
            {step.description && (
              <Typography variant="textBig" className={classes.descriptionText}>
                {step.description}
              </Typography>
            )}
          </Box>
        </Box>

        {renderButton()}
      </Box>
    </Box>
  );
}
