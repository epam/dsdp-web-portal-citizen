import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { Box, useMediaQuery, useTheme } from '@material-ui/core';
import clsx from 'clsx';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { createSelector } from '@reduxjs/toolkit';
import { ArrowCircleLeftIcon, ArrowCircleRightIcon, ArrowRightIcon } from '@phosphor-icons/react';
import PublicPage from 'components/Layouts/Public/PublicPage';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';
import Markdown from 'components/Markdown';
import { ROUTES } from 'constants/routes';
import { getPublicImageUrl } from 'utils/image';
import lineSvg from 'assets/line.svg';
import { createAsyncActionAllErrorsSelector } from 'store/asyncAction';
import { getAboutUsRequest, selectAboutUs, selectAboutUsLoading } from 'store/cmsContent';
import useAuthentication from 'hooks/useAuthentication';
import useOpenCmsAction from 'hooks/useOpenCmsAction';
import { ERROR_TYPE } from '#shared/types/common';
import Typography from '#web-components/components/Typography';
import Button, { ButtonVariants } from '#web-components/components/Button';
import IconButton from '#web-components/components/IconButton';
import {
  LeaderCard, PhaseItem, ScoreItem, ValueCard,
} from './components';
import { useStyles } from './AboutUsPage.styles';

const selectAboutUsCriticalError = createSelector(
  createAsyncActionAllErrorsSelector(getAboutUsRequest.type),
  (errors) => errors?.find(({ type }) => type === ERROR_TYPE.CRITICAL) ?? null,
);

interface CarouselScrollState {
  scrollable: boolean;
  canPrev: boolean;
  canNext: boolean;
  progress: number;
}

const INITIAL_SCROLL_STATE: CarouselScrollState = {
  scrollable: false, canPrev: false, canNext: false, progress: 0,
};

export default function AboutUsPage() {
  const classes = useStyles();
  const { breakpoints } = useTheme();
  const ctaButtonSize = useMediaQuery(breakpoints.down('tabletS')) ? 'medium' : 'large';
  const dispatch = useDispatch();
  const openCmsAction = useOpenCmsAction();
  const { t, i18n } = useTranslation();
  const auth = useAuthentication();
  const isLoading = useSelector(selectAboutUsLoading);
  const aboutUs = useSelector(selectAboutUs);
  const criticalError = useSelector(selectAboutUsCriticalError);
  const leadersTrackRef = useRef<HTMLDivElement>(null);
  const [leadersScroll, setLeadersScroll] = useState(INITIAL_SCROLL_STATE);
  const leadersCount = aboutUs?.leadershipSection?.leaders?.length ?? 0;

  useEffect(() => {
    dispatch(getAboutUsRequest());
  }, [dispatch, i18n.language]);

  const updateLeadersScroll = useCallback(() => {
    const track = leadersTrackRef.current;
    if (!track) {
      setLeadersScroll(INITIAL_SCROLL_STATE);
      return;
    }
    const maxScroll = track.scrollWidth - track.clientWidth;
    setLeadersScroll({
      scrollable: maxScroll > 1,
      canPrev: track.scrollLeft > 0,
      canNext: track.scrollLeft < maxScroll - 1,
      progress: maxScroll > 0 ? track.scrollLeft / maxScroll : 0,
    });
  }, []);

  useEffect(() => {
    updateLeadersScroll();
    window.addEventListener('resize', updateLeadersScroll);
    return () => window.removeEventListener('resize', updateLeadersScroll);
  }, [updateLeadersScroll, leadersCount]);

  const scrollLeaders = (direction: 1 | -1) => {
    const track = leadersTrackRef.current;
    const [first, second] = Array.from(track?.children ?? []) as HTMLElement[];
    if (!track || !first) return;
    // one step is the distance between two neighbouring cards: card width + gap
    const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
    track.scrollBy?.({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <PublicPage
      error={criticalError}
      onLoginClick={auth.login}
      isLoading={isLoading}
      showGradientBackground
      classes={{ root: classes.publicLayoutRoot }}
    >
      <Box>
        <EntityBreadcrumbs
          items={[
            { label: t('components:breadcrumbs.homePage'), path: ROUTES.HOME },
            { label: t('components:breadcrumbs.aboutUs') },
          ]}
        />
      </Box>

      {aboutUs?.title && (
        <Box className={classes.section}>
          <Box className={clsx(classes.markdownTitle, classes.heroTitle)}>
            <Markdown textVariant="h1Landing" textColor="primary">{aboutUs.title}</Markdown>
          </Box>
          {aboutUs.description && (
            <Box className={classes.descriptionWrapper}>
              <Markdown textVariant="textExtraBig" textColor="primary">{aboutUs.description}</Markdown>
            </Box>
          )}
        </Box>
      )}

      {(aboutUs?.informationSection?.title
        || aboutUs?.informationSection?.description
        || aboutUs?.informationSection?.image) && (
        <Box className={clsx(classes.section, classes.informationSection)}>
          {aboutUs.informationSection?.image && (
            <Box className={classes.informationSectionImageWrapper}>
              <img
                src={getPublicImageUrl(aboutUs.informationSection.image.url)}
                alt={aboutUs.informationSection.image.alternativeText ?? ''}
                className={classes.informationSectionImage}
              />
            </Box>
          )}
          <Box className={classes.informationSectionContent}>
            {aboutUs.informationSection?.title && (
              <Box className={clsx(classes.markdownTitle, classes.informationSectionTitle)}>
                <Markdown textVariant="h2" textColor="primary">{aboutUs.informationSection.title}</Markdown>
              </Box>
            )}
            {aboutUs.informationSection?.description && (
              <Box className={classes.informationSectionDescription}>
                <Markdown textVariant="textBig" textColor="primary">
                  {aboutUs.informationSection.description}
                </Markdown>
              </Box>
            )}
          </Box>
        </Box>
      )}

      {aboutUs?.scores && aboutUs.scores.length > 0 && (
        <Box className={clsx(classes.section, classes.scoresColumns)}>
          {(aboutUs.scoreTitle || aboutUs.scoreDescription) && (
            <Box className={classes.scoresLeftColumn}>
              {aboutUs.scoreTitle && (
                <Box className={classes.markdownTitle}>
                  <Markdown textVariant="h2Landing" textColor="primary">{aboutUs.scoreTitle}</Markdown>
                </Box>
              )}
              {aboutUs.scoreDescription && (
                <Box className={classes.scoresDescription}>
                  <Markdown textVariant="textBig" textColor="primary">
                    {aboutUs.scoreDescription}
                  </Markdown>
                </Box>
              )}
            </Box>
          )}
          <Box className={classes.scoresList}>
            {aboutUs.scores.map((score) => (
              <ScoreItem key={score.id} score={score} />
            ))}
          </Box>
        </Box>
      )}

      {aboutUs?.valuesSection && (
        <Box className={clsx(classes.section, classes.sectionPadded)}>
          {aboutUs.valuesSection.title && (
            <Box className={classes.markdownTitle}>
              <Markdown textVariant="h1" textColor="primary">
                {aboutUs.valuesSection.title}
              </Markdown>
            </Box>
          )}
          {aboutUs.valuesSection.valueCards.length > 0 && (
            <Box className={classes.valueCardsGrid}>
              {aboutUs.valuesSection.valueCards.map((card) => (
                <ValueCard key={card.id} card={card} />
              ))}
            </Box>
          )}
          {aboutUs.valuesSection.hint && (
            <Typography variant="accentMediumCompact" color="secondary" className={classes.sectionHint}>
              {aboutUs.valuesSection.hint}
            </Typography>
          )}
        </Box>
      )}

      {(aboutUs?.phasesSection?.title
        || aboutUs?.phasesSection?.description
        || (aboutUs?.phasesSection?.phases && aboutUs.phasesSection.phases.length > 0)) && (
        <Box className={clsx(classes.section, classes.phasesSection)}>
          {aboutUs.phasesSection?.title && (
            <Box className={classes.markdownTitle}>
              <Markdown textVariant="h1" textColor="primary">
                {aboutUs.phasesSection.title}
              </Markdown>
            </Box>
          )}
          {aboutUs.phasesSection?.description && (
            <Box className={classes.sectionDescriptionWrapper}>
              <Markdown textVariant="textBig" textColor="primary">
                {aboutUs.phasesSection.description}
              </Markdown>
            </Box>
          )}
          {aboutUs.phasesSection?.phases && aboutUs.phasesSection.phases.length > 0 && (
            <>
              <Box className={classes.phasesGrid}>
                <Box className={classes.phasesRow}>
                  {aboutUs.phasesSection.phases
                    .filter((_, i) => i % 2 === 0)
                    .map((phase, i) => (
                      <PhaseItem key={phase.id} phase={phase} index={i * 2} />
                    ))}
                </Box>
                {aboutUs.phasesSection.phases.some((_, i) => i % 2 !== 0) && (
                  <>
                    <img src={lineSvg} alt="" className={classes.phasesLineSeparator} />
                    <Box className={classes.phasesRow}>
                      {aboutUs.phasesSection.phases
                        .filter((_, i) => i % 2 !== 0)
                        .map((phase, i) => (
                          <PhaseItem key={phase.id} phase={phase} index={i * 2 + 1} />
                        ))}
                    </Box>
                  </>
                )}
              </Box>
              <Box className={classes.phasesGridMobile}>
                {aboutUs.phasesSection.phases.map((phase, index) => (
                  <PhaseItem key={phase.id} phase={phase} index={index} />
                ))}
              </Box>
            </>
          )}
          {aboutUs.phasesSection?.hint && (
            <Typography variant="accentMediumCompact" color="secondary" className={classes.sectionHint}>
              {aboutUs.phasesSection.hint}
            </Typography>
          )}
        </Box>
      )}

      {(aboutUs?.leadershipSection?.title || leadersCount > 0) && (
        <Box className={clsx(classes.section, classes.sectionPadded, classes.leadershipSection)}>
          {aboutUs?.leadershipSection?.title && (
            <Box className={clsx(classes.markdownTitle, classes.leadershipTitle)}>
              <Markdown textVariant="h1" textColor="primary">
                {aboutUs.leadershipSection.title}
              </Markdown>
            </Box>
          )}
          {leadersCount > 0 && (
            <Box className={classes.leadershipCarouselWrapper}>
              <div
                ref={leadersTrackRef}
                className={classes.leadershipCarouselTrack}
                onScroll={updateLeadersScroll}
              >
                {aboutUs?.leadershipSection?.leaders.map((leader) => (
                  <LeaderCard
                    key={leader.id}
                    leader={leader}
                    className={classes.leadershipCard}
                  />
                ))}
              </div>
            </Box>
          )}
          {leadersScroll.scrollable && (
            <>
              <Box className={classes.leadershipNav}>
                <IconButton
                  size="large"
                  aria-label={aboutUs?.leadershipSection?.previousLabel ?? undefined}
                  disabled={!leadersScroll.canPrev}
                  onClick={() => scrollLeaders(-1)}
                >
                  <ArrowCircleLeftIcon weight="light" aria-hidden="true" />
                </IconButton>
                <IconButton
                  size="large"
                  aria-label={aboutUs?.leadershipSection?.nextLabel ?? undefined}
                  disabled={!leadersScroll.canNext}
                  onClick={() => scrollLeaders(1)}
                >
                  <ArrowCircleRightIcon weight="light" aria-hidden="true" />
                </IconButton>
              </Box>
              <Box
                className={classes.leadershipProgress}
                style={{ '--leader-progress': leadersScroll.progress } as React.CSSProperties}
              >
                <Box className={classes.leadershipProgressThumb} />
              </Box>
            </>
          )}
        </Box>
      )}

      {aboutUs?.ctaSection?.title && (
        <Box className={clsx(classes.section, classes.ctaSection)}>
          <Typography variant="h1" color="primary">{aboutUs.ctaSection.title}</Typography>
          {aboutUs.ctaSection.button?.label && (
            <Button
              variant={ButtonVariants.secondary}
              size={ctaButtonSize}
              endIcon={<ArrowRightIcon size={24} />}
              onClick={() => aboutUs.ctaSection?.button && openCmsAction(aboutUs.ctaSection.button)}
            >
              {aboutUs.ctaSection.button.label}
            </Button>
          )}
        </Box>
      )}
    </PublicPage>
  );
}
