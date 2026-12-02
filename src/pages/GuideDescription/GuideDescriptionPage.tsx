import React, {
  useCallback, useEffect, useLayoutEffect, useState,
} from 'react';
import { Box, makeStyles } from '@material-ui/core';
import Typography from '#web-components/components/Typography';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import PublicPage from 'components/Layouts/Public/PublicPage';
import useAuthentication from 'hooks/useAuthentication';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';
import { ROUTES } from 'constants/routes';
import {
  getGuideByIdRequest,
  selectCurrentGuide,
  selectCurrentGuideLoading,
} from 'store/cmsContent';
import { selectorAsyncActionCriticalErrors } from 'store/asyncAction';
import FeedbackSection from 'components/FeedbackSection';
import styles from './GuideDescriptionPage.styles';
import {
  GuideHeader,
  ContentSection,
  BusinessStructuresSection,
  NotSureSection,
  GuideSidebar,
  VideoTranscriptSection,
} from './components';

function scrollToSection(title: string) {
  return () => {
    const elements = document.querySelectorAll('[data-xpath="section-heading"]');
    const target = Array.from(elements).find((el) => el?.textContent?.includes(title));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
}

const useStyles = makeStyles(styles, { name: 'GuideDescriptionPage' });

export default function GuideDescriptionPage() {
  const auth = useAuthentication();
  const classes = useStyles();
  const dispatch = useDispatch();
  const params = useParams<{ guideId: string }>();
  const { t, i18n } = useTranslation();
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);
  const isLoading = useSelector(selectCurrentGuideLoading);
  const guide = useSelector(selectCurrentGuide);
  const [tocItems, setTocItems] = useState<string[]>([]);

  useEffect(() => {
    dispatch(getGuideByIdRequest(params.guideId || ''));
  }, [dispatch, params.guideId, i18n.language]);

  const transcriptSectionTitle = t('pages:guideDescriptionPage.additionalInformation');

  useLayoutEffect(() => {
    const next = Array.from(
      document.querySelectorAll('[data-xpath="section-heading"]'),
    ).map((el) => el.textContent ?? '');
    setTocItems((prev) => (
      prev.length === next.length && prev.every((item, i) => item === next[i]) ? prev : next
    ));
  }, [guide, transcriptSectionTitle]);

  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    setActiveSection(tocItems[0] ?? '');
  }, [tocItems]);

  useEffect(() => {
    if (tocItems.length === 0) return undefined;

    const OFFSET = 80;

    const getActiveSection = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const isAtBottom = scrollBottom >= document.documentElement.scrollHeight - 50;
      if (isAtBottom) return tocItems.at(-1) ?? tocItems[0];
      const headings = Array.from(document.querySelectorAll('[data-xpath="section-heading"]'));
      return tocItems.reduce((current, item) => {
        const el = headings.find((h) => h.textContent?.includes(item));
        return el && el.getBoundingClientRect().top <= OFFSET ? item : current;
      }, tocItems[0]);
    };

    const handleScroll = () => setActiveSection(getActiveSection());
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [tocItems]);

  const handleScrollTo = useCallback((title: string) => {
    setActiveSection(title);
    return scrollToSection(title);
  }, []);

  const hasSidebar = !!(guide && (tocItems.length > 0 || guide.cta));

  return (
    <PublicPage
      error={criticalError}
      onLoginClick={auth.login}
      isLoading={isLoading}
      showGradientBackground
    >
      <EntityBreadcrumbs
        items={[
          { label: t('components:breadcrumbs.homePage'), path: ROUTES.HOME },
          { label: t('components:breadcrumbs.guides'), path: ROUTES.GUIDES_LIST },
          { label: guide?.title ?? '' },
        ]}
      />

      {guide?.title && (
        <Typography variant="h2Landing" className={classes.titleRow}>
          {guide.title}
        </Typography>
      )}

      <Box className={classes.twoColumnRow}>
        <Box className={classes.mainColumn}>
          {guide && (
            <>
              <GuideHeader guide={guide} />

              <Box className={classes.mainContent}>
                {guide.aboutTitle && (
                  <ContentSection section={{ title: guide.aboutTitle, description: guide.aboutContent ?? '' }} />
                )}

                {guide.accordionSectionTitle && guide.accordionItems && guide.accordionItems.length > 0 && (
                  <BusinessStructuresSection
                    section={{ id: 0, title: guide.accordionSectionTitle, items: guide.accordionItems }}
                  />
                )}

                {guide.recommendationSectionTitle && guide.recommendations && guide.recommendations.length > 0 && (
                  <NotSureSection title={guide.recommendationSectionTitle} items={guide.recommendations} />
                )}

                {guide.howToChoose && (
                  <ContentSection section={guide.howToChoose} />
                )}

                {guide.filingObligations && (
                  <ContentSection section={guide.filingObligations} />
                )}

                {guide.videoTranscript && guide.videoTranscript.length > 0 && (
                  <VideoTranscriptSection
                    sectionTitle={transcriptSectionTitle}
                    transcriptTitle={t('pages:guideDescriptionPage.videoTranscript')}
                    items={guide.videoTranscript}
                  />
                )}

                {guide.feedback && (
                  <FeedbackSection feedbackSection={guide.feedback} />
                )}
              </Box>
            </>
          )}
        </Box>

        {hasSidebar && guide && (
          <GuideSidebar
            tocItems={tocItems}
            onScrollTo={handleScrollTo}
            cta={guide.cta}
            activeItem={activeSection}
            className={classes.sidebar}
          />
        )}
      </Box>
    </PublicPage>
  );
}
