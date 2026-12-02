import { makeStyles } from '@material-ui/core';
import React from 'react';
import MarkdownReact, { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getPublicImageUrl } from 'utils/image';
import Typography, { TypographyProps } from '#web-components/components/Typography';

import styles from './Markdown.styles';

export interface MarkdownProps {
  children: string;
  navigateBy?: keyof Components;
  textVariant?: NonNullable<TypographyProps['variant']>;
  textColor?: NonNullable<TypographyProps['color']>;
  // By default only external links open in a new tab
  openLinksInNewTab?: boolean;
}

const useStyles = makeStyles(styles, { name: 'Markdown' });

type TypographyVariant = NonNullable<TypographyProps['variant']>;

const ACCENT_VARIANT_BY_TEXT_VARIANT: Partial<Record<TypographyVariant, TypographyVariant>> = {
  textBig: 'accentBigMedium',
  textRegular: 'accentMedium',
  textSmall: 'accentSmall',
  textTiny: 'accentTiny',
};

const createMdComponents = (
  classes: ReturnType<typeof useStyles>,
  navigateBy?: keyof Components,
  textVariant: MarkdownProps['textVariant'] = 'textRegular',
  textColor: MarkdownProps['textColor'] = 'secondary',
  openLinksInNewTab = false,
): Components => ({
  p: ({ children }) => (
    <Typography color={textColor} variant={textVariant} className={classes.paragraph}>
      {children}
    </Typography>
  ),
  ul: ({ children }) => <ul className={classes.ul}>{children}</ul>,
  ol: ({ children }) => <ol className={classes.ol}>{children}</ol>,
  li: ({ children }) => (
    <Typography variant={textVariant} color={textColor} component="li" className={classes.li}>
      <div className={classes.liContent}>{children}</div>
    </Typography>
  ),
  h1: ({ children }) => (
    <Typography
      {...(navigateBy === 'h1' ? { 'data-xpath': 'section-heading' } : {})}
      variant="h2"
    >
      {children}
    </Typography>
  ),
  h2: ({ children }) => (
    <Typography
      {...(navigateBy === 'h2' ? { 'data-xpath': 'section-heading' } : {})}
      variant="h3"
    >
      {children}
    </Typography>
  ),
  h3: ({ children }) => (
    <Typography
      {...(navigateBy === 'h3' ? { 'data-xpath': 'section-heading' } : {})}
      variant="h4"
    >
      {children}
    </Typography>
  ),
  h4: ({ children }) => <Typography variant="h5">{children}</Typography>,
  h5: ({ children }) => <Typography variant="h6">{children}</Typography>,
  h6: ({ children }) => <Typography variant="h7">{children}</Typography>,
  strong: ({ children }) => (
    <Typography
      component="span"
      color={textColor}
      variant={ACCENT_VARIANT_BY_TEXT_VARIANT[textVariant] ?? 'accentRegular'}
      className={classes.strong}
    >
      {children}
    </Typography>
  ),
  blockquote: ({ children }) => (
    <blockquote className={classes.blockquote}>{children}</blockquote>
  ),
  table: ({ children }) => (
    <table className={classes.table}>{children}</table>
  ),
  thead: ({ children }) => <thead>{children}</thead>,
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => <tr>{children}</tr>,
  th: ({ children }) => (
    <th className={classes.th}>{children}</th>
  ),
  td: ({ children }) => (
    <td className={classes.td}>{children}</td>
  ),
  img: ({ src, alt }) => (
    <img src={getPublicImageUrl(src)} alt={alt ?? ''} className={classes.image} />
  ),
  a: ({ href, children }) => {
    const isNewTab = openLinksInNewTab || /^https?:\/\//.test(href ?? '');
    return (
      <a href={href} {...(isNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  },
});

export default function Markdown({
  children, navigateBy, textVariant, textColor, openLinksInNewTab,
}: Readonly<MarkdownProps>) {
  const classes = useStyles();

  const mdComponents = React.useMemo(
    () => createMdComponents(classes, navigateBy, textVariant, textColor, openLinksInNewTab),
    [classes, navigateBy, textVariant, textColor, openLinksInNewTab],
  );

  return (
    <MarkdownReact remarkPlugins={[remarkGfm]} components={mdComponents}>
      {children}
    </MarkdownReact>
  );
}
