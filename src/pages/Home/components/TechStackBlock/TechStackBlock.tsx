import React, { useMemo } from 'react';
import clsx from 'clsx';
import { Box, makeStyles } from '@material-ui/core';
import Typography from '#web-components/components/Typography';
import { TechStackBlockData, TechStackCategory } from 'api/cms';
import { getPublicImageUrl } from 'utils/image';
import buildTechStackRows from './buildTechStackRows';
import styles from './TechStackBlock.styles';

export type TechStackBlockProps = {
  block: TechStackBlockData;
};

const useStyles = makeStyles(styles, { name: 'TechStackBlock' });

// the CMS has no flag for this, so the AI category is recognised by name ("AI capability" / "AI capabilities")
const isTransparentCategory = (category: TechStackCategory) => (
  /^ai capabilit(y|ies)$/i.test(category.name.trim())
);

export default function TechStackBlock({ block }: Readonly<TechStackBlockProps>) {
  const { title } = block;
  const classes = useStyles();
  const rows = useMemo(() => buildTechStackRows(block.categories ?? []), [block.categories]);

  const renderCategory = (category: TechStackCategory, sizeClassName: string) => (
    <Box
      key={category.id}
      className={clsx(
        classes.category,
        isTransparentCategory(category) && classes.categoryTransparent,
        sizeClassName,
      )}
      data-xpath={`tech-stack-category-${category.id}`}
    >
      <Typography variant="accentMediumCompact" className={classes.categoryName}>
        {category.name}
      </Typography>
      <Box className={classes.logos}>
        {category.items.map((item) => (item.logo?.url ? (
          <img
            key={item.id}
            src={getPublicImageUrl(item.logo.url)}
            alt={item.logo.alt ?? item.name}
            title={item.name}
            className={classes.logo}
          />
        ) : null))}
      </Box>
    </Box>
  );

  return (
    <Box className={classes.root}>
      <Typography variant="h1" className={classes.title}>
        {title}
      </Typography>
      <Box className={classes.rows}>
        {rows.map((row) => {
          const [first, second] = row.categories;
          return (
            <Box key={row.categories.map((c) => c.id).join('-')} className={classes.row}>
              {row.type === 'single' && renderCategory(first, classes.categoryFull)}
              {row.type === 'halves' && (
                <>
                  {renderCategory(first, classes.categoryHalf)}
                  {second && renderCategory(second, classes.categoryHalf)}
                </>
              )}
              {row.type === 'wideNarrow' && (
                <>
                  {renderCategory(first, classes.categoryWide)}
                  {second && renderCategory(second, classes.categoryNarrow)}
                </>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
