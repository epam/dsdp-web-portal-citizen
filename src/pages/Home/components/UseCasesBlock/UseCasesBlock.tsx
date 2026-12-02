import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { ArrowRightIcon } from '@phosphor-icons/react';
import Typography from '#web-components/components/Typography';
import Button, { ButtonVariants } from '#web-components/components/Button';
import { UseCasesBlockData } from 'api/cms';
import useOpenCmsAction from 'hooks/useOpenCmsAction';
import useCtaButtonSize from '../../useCtaButtonSize';
import styles from './UseCasesBlock.styles';

export type UseCasesBlockProps = {
  block: UseCasesBlockData;
};

const useStyles = makeStyles(styles, { name: 'UseCasesBlock' });

export default function UseCasesBlock({ block }: Readonly<UseCasesBlockProps>) {
  const { title, cta } = block;
  const items = block.items ?? [];
  const classes = useStyles();
  const ctaButtonSize = useCtaButtonSize();
  const openCmsAction = useOpenCmsAction();

  const handleCtaClick = () => {
    if (cta) openCmsAction(cta);
  };

  return (
    <Box className={classes.section}>
      <div aria-hidden="true" className={classes.glow} />
      <Box className={classes.root} display="flex" flexDirection="column">
        <Box className={classes.sectionHeader}>
          <Typography variant="h1">
            {title}
          </Typography>
        </Box>

        {items.length > 0 && (
          <ul className={classes.list}>
            {items.map((item) => (
              <li key={item.id} className={classes.item} data-xpath={`use-case-${item.id}`}>
                <Typography variant="h4" className={classes.itemTitle}>
                  {item.title}
                </Typography>
                {item.description && (
                  <Typography variant="textBig" className={classes.itemDescription}>
                    {item.description}
                  </Typography>
                )}
              </li>
            ))}
          </ul>
        )}

        {cta?.link && cta.label && (
          <Box className={classes.ctaWrapper}>
            <Button
              size={ctaButtonSize}
              variant={ButtonVariants.secondary}
              endIcon={<ArrowRightIcon size={24} />}
              onClick={handleCtaClick}
            >
              {cta.label}
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}
