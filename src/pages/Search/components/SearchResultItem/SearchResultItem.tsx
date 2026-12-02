import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ROUTES } from 'constants/routes';
import type { SearchResultItem as SearchResultItemType } from 'api/search';
import Typography from '#web-components/components/Typography';
import styles from './SearchResultItem.styles';

const MAX_DESCRIPTION_LENGTH = 220;

export interface SearchResultItemProps {
  item: SearchResultItemType;
}

const useStyles = makeStyles(styles, { name: 'SearchResultItem' });

const TYPE_LABEL_KEYS: Record<SearchResultItemType['type'], string> = {
  service: 'pages:searchPage.resultType.service',
  guide: 'pages:searchPage.resultType.guide',
  news: 'pages:searchPage.resultType.news',
};
const extractDocumentId = (documentId: string): string => {
  // documentId is a compound string: "{type}-{id}-{locale}"
  const parts = documentId.split('-');
  if (parts.length <= 2) return documentId;
  return parts.slice(1, -1).join('-');
};
const buildTargetUrl = (item: SearchResultItemType): string | null => {
  if (item.url) return item.url;
  const id = extractDocumentId(item.documentId);
  switch (item.type) {
    case 'service':
      return ROUTES.SERVICE_DESCRIPTION.replace(':serviceId', id);
    case 'guide':
      return ROUTES.GUIDE_DESCRIPTION.replace(':guideId', id);
    case 'news':
      return ROUTES.ARTICLE_DESCRIPTION.replace(':articleId', id);
    default:
      return null;
  }
};

function tokenizeMarkup(html: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  while (i < html.length) {
    if (html[i] === '<') {
      const close = html.indexOf('>', i);
      if (close === -1) {
        tokens.push(html.slice(i));
        break;
      }
      tokens.push(html.slice(i, close + 1));
      i = close + 1;
    } else {
      let next = html.indexOf('<', i);
      if (next === -1) next = html.length;
      tokens.push(html.slice(i, next));
      i = next;
    }
  }
  return tokens;
}

function skipToFirstMark(html: string, maxChars: number): string {
  // <mark>/<\/mark> are the only markup in highlight fragments, so everything before
  // the first <mark> is plain text and its index equals its visible position.
  const firstMark = html.indexOf('<mark>');
  if (firstMark === -1 || firstMark < maxChars) return html;
  let cut = firstMark - Math.floor(maxChars / 3);
  const wordBoundary = html.indexOf(' ', cut);
  if (wordBoundary !== -1 && wordBoundary < firstMark) cut = wordBoundary + 1;
  return html.slice(cut);
}

function formatDescription(html: string, maxChars: number): string {
  // truncate to maxChars visible characters, preserving <mark> tags;
  // shift the excerpt window when the first match would fall outside it.
  const tokens = tokenizeMarkup(skipToFirstMark(html, maxChars));
  const { result, openMark } = tokens.reduce(
    (acc, token) => {
      if (acc.visibleCount >= maxChars) return acc;

      if (token.startsWith('<')) {
        const opensMark = /^<mark[\s>]/i.test(token);
        const closesMark = /^<\/mark>/i.test(token);
        return {
          ...acc,
          result: acc.result + token,
          openMark: opensMark || (acc.openMark && !closesMark),
        };
      }

      const slice = token.slice(0, maxChars - acc.visibleCount);
      return {
        ...acc,
        result: acc.result + slice,
        visibleCount: acc.visibleCount + slice.length,
      };
    },
    { result: '', visibleCount: 0, openMark: false },
  );

  const truncated = (openMark ? `${result}</mark>` : result).trim();
  if (!truncated) return '';

  // wrap the excerpt in ellipses and lowercase its first visible character.
  let prefixEnd = 0;
  while (truncated[prefixEnd] === '<') {
    const close = truncated.indexOf('>', prefixEnd);
    if (close === -1) break;
    prefixEnd = close + 1;
  }
  const tagPrefix = truncated.slice(0, prefixEnd);
  const rest = truncated.slice(prefixEnd);
  if (!rest) return `...${truncated}...`;
  return `... ${tagPrefix}${rest[0].toLowerCase()}${rest.slice(1)} ...`;
}

function stripMarks(html: string): string {
  return html.replaceAll('<mark>', '').replaceAll('</mark>', '');
}

function renderMarkedText(html: string, markClassName: string): React.ReactNode {
  const parts = html.split(/(<mark>|<\/mark>)/);
  let insideMark = false;

  return parts.map((part, index) => {
    if (part === '<mark>') {
      insideMark = true;
      return null;
    }
    if (part === '</mark>') {
      insideMark = false;
      return null;
    }
    if (insideMark) {
      // eslint-disable-next-line react/no-array-index-key
      return <mark key={index} className={markClassName}>{part}</mark>;
    }
    // eslint-disable-next-line react/no-array-index-key
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export default function SearchResultItem({ item }: Readonly<SearchResultItemProps>) {
  const classes = useStyles();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const target = buildTargetUrl(item);

  const handleOpen = () => {
    if (!target) return;
    if (item.url && target.startsWith('http')) {
      window.open(target, '_blank', 'noopener,noreferrer');
      return;
    }
    navigate(target);
  };

  const titleNode = renderMarkedText(item.title, classes.match);
  const titleText = stripMarks(item.title);
  const formattedDescription = item.description
    ? formatDescription(item.description, MAX_DESCRIPTION_LENGTH)
    : '';
  const descriptionNode = formattedDescription
    ? renderMarkedText(formattedDescription, classes.match)
    : null;
  const descriptionText = formattedDescription ? stripMarks(formattedDescription) : '';

  return (
    <Box className={classes.root}>
      <Typography variant="accentSmallCompact" className={classes.typeLabel} component="span">
        {t(TYPE_LABEL_KEYS[item.type])}
      </Typography>
      <div className={classes.content}>
        <button
          type="button"
          className={classes.titleLink}
          onClick={handleOpen}
          data-result-id="search-result-title"
          data-result-text={titleText}
        >
          <Typography variant="h4" component="span">{titleNode}</Typography>
        </button>
        {descriptionNode && (
          <div data-result-id="search-result-description" data-result-text={descriptionText}>
            <Typography variant="textRegular" className={classes.description} component="p">
              {descriptionNode}
            </Typography>
          </div>
        )}
      </div>
    </Box>
  );
}
