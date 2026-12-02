import React, { useEffect } from 'react';
import PublicPage from 'components/Layouts/Public/PublicPage';
import {
  Box, makeStyles,
} from '@material-ui/core';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import CmsImage from 'components/CmsImage';
import Markdown from 'components/Markdown';

import {
  getArticleByIdRequest,
  getRelatedArticlesRequest,
  selectCurrentArticle,
  selectCurrentArticleLoading,
  selectRelatedArticles,
} from 'store/cmsContent';
import { selectorAsyncActionCriticalErrors } from 'store/asyncAction';
import { useDispatch, useSelector } from 'react-redux';
import Typography from '#web-components/components/Typography';
import { formatLocalizedDate, formatLocalizedTime } from '#web-components/utils';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';
import { ROUTES } from 'constants/routes';
import Divider from '#web-components/components/Divider';
import TagsContainer from 'components/TagsContainer';
import MoreArticlesSection from 'components/MoreArticlesSection';
import UserIcon from '#web-components/components/Icons/UserIcon';
import styles from './ArticleDescription.styles';

const useStyles = makeStyles(styles, { name: 'ArticleDescription' });

export default function ArticleDescription() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const params = useParams<{ articleId: string }>();
  const { t, i18n } = useTranslation('components');
  const isLoading = useSelector(selectCurrentArticleLoading);
  const article = useSelector(selectCurrentArticle);
  const relatedArticles = useSelector(selectRelatedArticles);
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);

  useEffect(() => {
    dispatch(getArticleByIdRequest(params.articleId || ''));
  }, [dispatch, params.articleId, i18n.language]);

  useEffect(() => {
    if (article?.documentId) {
      dispatch(getRelatedArticlesRequest(article.documentId));
    }
  }, [dispatch, article?.documentId, i18n.language]);

  return (
    <PublicPage error={criticalError} isLoading={isLoading} showGradientBackground>
      <EntityBreadcrumbs
        items={[
          { label: t('breadcrumbs.homePage'), path: ROUTES.HOME },
          { label: t('breadcrumbs.news'), path: ROUTES.NEWS_LIST },
          { label: article?.title ?? '' },
        ]}
      />
      <Box>
        <Typography variant="h2Landing" className={classes.title}>{article?.title}</Typography>
      </Box>

      <Box className={classes.contentContainer}>
        <Box className={classes.metaRow}>
          <Box className={classes.authorBlock}>
            {article?.news_author?.avatar
              ? (
                <CmsImage
                  media={article.news_author.avatar}
                  format="thumbnail"
                  className={classes.authorAvatar}
                />
              )
              : (
                <Box className={classes.authorAvatarFallback}>
                  <UserIcon variant="filled" />
                </Box>
              )}
            <Box className={classes.authorInfo}>
              {article?.news_author && (
                <Typography variant="accentRegularCompact">
                  {[article.news_author.firstname, article.news_author.lastname]
                    .filter(Boolean).join(' ') || article.news_author.username}
                </Typography>
              )}
              {article?.date && (
                <Typography variant="textRegular">
                  <span className={classes.publishedAtLabel}>{t('breadcrumbs.publishedOn')}</span>
                  {' '}
                  {formatLocalizedDate(article.date, i18n.language)}
                  {' \u2022 '}
                  {formatLocalizedTime(article.date, i18n.language)}
                </Typography>
              )}
            </Box>
          </Box>
          {article?.categories && article.categories.length > 0 && (
            <TagsContainer categories={article.categories} className={classes.tagsContainer} />
          )}
        </Box>

        <Box className={classes.block1}>
          {article?.poster && (
            <CmsImage
              media={article.poster}
              fallbackAlt={article.title}
              className={classes.poster}
            />
          )}

          {article?.description && (
            <Typography variant="textBig" className={classes.description}>{article.description}</Typography>
          )}
        </Box>

        {article?.content && (
          <Markdown>{article.content}</Markdown>
        )}
        <Divider />
      </Box>
      {relatedArticles.length > 0 && (
        <Box className={classes.moreArticlesWrapper}>
          <MoreArticlesSection articles={relatedArticles} />
        </Box>
      )}
    </PublicPage>
  );
}
