import React from 'react';
import { ButtonBase } from '@material-ui/core';
import clsx from 'clsx';
import { CaretDownIcon, CaretUpIcon } from '@phosphor-icons/react';
import Button, { ButtonVariants } from '#web-components/components/Button';
import Typography from '#web-components/components/Typography';

import { useStyles } from './SeeMoreToggleButton.styles';

export interface SeeMoreToggleButtonProps {
  expanded: boolean;
  expandedLabel: string;
  collapsedLabel: string;
  className?: string;
  // link: underlined text without a caret
  variant?: 'button' | 'link';
  onClick: () => void;
}

export default function SeeMoreToggleButton({
  expanded,
  expandedLabel,
  collapsedLabel,
  className,
  variant = 'button',
  onClick,
}: Readonly<SeeMoreToggleButtonProps>) {
  const classes = useStyles();
  const label = expanded ? expandedLabel : collapsedLabel;

  if (variant === 'link') {
    return (
      <ButtonBase
        disableRipple
        aria-expanded={expanded}
        className={clsx(classes.link, className)}
        onClick={onClick}
      >
        <Typography variant="linkMedium">{label}</Typography>
      </ButtonBase>
    );
  }

  return (
    <Button
      variant={ButtonVariants.text}
      className={clsx(classes.root, className)}
      onClick={onClick}
      endIcon={expanded ? <CaretUpIcon size={24} /> : <CaretDownIcon size={24} />}
    >
      {label}
    </Button>
  );
}
