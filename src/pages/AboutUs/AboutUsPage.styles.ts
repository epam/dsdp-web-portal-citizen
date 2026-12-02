import { makeStyles, Theme } from '@material-ui/core';
import glowHeroDesktop from 'assets/bg-glow-about-hero.svg';
import glowHeroTablet from 'assets/bg-glow-about-hero-tablet.svg';
import glowPhasesDesktop from 'assets/bg-glow-about-phases.svg';
import glowPhasesTablet from 'assets/bg-glow-about-phases-tablet.svg';
import glowPhasesMobile from 'assets/bg-glow-about-phases-mobile.svg';

// 1232px design content width minus the 64px title gutter
const HERO_TITLE_WIDTH_UNITS = 146;
const HERO_DESCRIPTION_WIDTH_UNITS = 145.5;
const MISSION_TITLE_WIDTH_UNITS = 71;
const MISSION_IMAGE_WIDTH_UNITS = 52.5;
const SCORES_LIST_WIDTH_UNITS = 56;
const PROGRESS_THUMB_WIDTH_UNITS = 14;
// the wavy line between the two phase rows keeps its drawn size and starts under the first step circle
const PHASES_LINE_WIDTH = 946;
const PHASES_LINE_OFFSET = 114;

export const useStyles = makeStyles(({
  spacing2, breakpoints, colors, typography,
}: Theme) => {
  // Markdown paragraphs follow the design: a 24px gap between paragraphs, authored line breaks kept,
  // and highlighted words never break in the middle.
  const markdownBody = {
    color: colors.text.primary,
    '& p': {
      whiteSpace: 'pre-wrap',
      marginBottom: spacing2(3),
      '&:last-child': { marginBottom: 0 },
    },
    // highlighted words (`**word**`) keep the body size and colour, only the weight changes
    '& span': {
      wordBreak: 'normal',
      overflowWrap: 'normal',
      color: 'inherit',
      fontFamily: typography.accentBig?.fontFamily,
      fontSize: 'inherit',
      lineHeight: 'inherit',
    },
  } as const;

  return {
    section: {
      marginTop: spacing2(6),
    },
    // the design leaves extra room below the values and the leadership sections
    sectionPadded: {
      paddingBottom: spacing2(10),
      [breakpoints.down('tabletL')]: {
        paddingBottom: spacing2(4),
      },
    },
    // decorative blurred glow exported from Figma; the SVGs carry the blur bleed around the layer box,
    // so they are anchored to the page and stretched to the sizes below
    publicLayoutRoot: {
      position: 'relative',
      '&::before': {
        content: '""',
        position: 'absolute',
        zIndex: -1,
        pointerEvents: 'none',
        width: 1389,
        height: 1522,
        left: 'calc(50% - 11px)',
        top: -4,
        backgroundImage: `url("${glowHeroDesktop}")`,
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        [breakpoints.down('tabletL')]: {
          width: 862,
          height: 916,
          left: 324,
          top: 46,
          backgroundImage: `url("${glowHeroTablet}")`,
        },
        [breakpoints.down('tabletS')]: {
          left: -124,
        },
      },
    },
    markdownTitle: {
      overflowWrap: 'break-word',
      // highlighted words of a title (`**word**`) get the accent gradient
      '& span': {
        font: 'inherit',
        display: 'inline',
        wordBreak: 'normal',
        background: colors.gradients.borderAccent,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      },
    },
    heroTitle: {
      maxWidth: spacing2(HERO_TITLE_WIDTH_UNITS),
      '& span': {
        fontFamily: typography.h1LandingMedium?.fontFamily,
      },
    },
    descriptionWrapper: {
      marginTop: spacing2(2),
      maxWidth: spacing2(HERO_DESCRIPTION_WIDTH_UNITS),
      ...markdownBody,
    },
    informationSection: {
      display: 'flex',
      alignItems: 'center',
      gap: spacing2(10),
      [breakpoints.down('tabletL')]: {
        gap: spacing2(5),
      },
      [breakpoints.down('tabletS')]: {
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: spacing2(3),
      },
    },
    informationSectionImageWrapper: {
      flex: '0 1 auto',
      width: '50%',
      maxWidth: spacing2(MISSION_IMAGE_WIDTH_UNITS),
      [breakpoints.down('tabletS')]: {
        width: '100%',
        maxWidth: 'none',
      },
    },
    informationSectionImage: {
      width: '100%',
      height: 'auto',
      display: 'block',
    },
    informationSectionContent: {
      flex: '1 1 0',
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: spacing2(2),
    },
    informationSectionTitle: {
      maxWidth: spacing2(MISSION_TITLE_WIDTH_UNITS),
    },
    informationSectionDescription: markdownBody,
    scoresColumns: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: spacing2(10),
      [breakpoints.down('tabletL')]: {
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: spacing2(5),
      },
    },
    scoresLeftColumn: {
      flex: '1 1 0',
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: spacing2(5),
    },
    scoresDescription: markdownBody,
    scoresList: {
      flex: `0 0 ${spacing2(SCORES_LIST_WIDTH_UNITS)}px`,
      display: 'flex',
      flexDirection: 'column',
      [breakpoints.down('tabletL')]: {
        flex: '1 1 auto',
      },
    },
    sectionDescriptionWrapper: {
      marginTop: spacing2(2),
      ...markdownBody,
    },
    sectionHint: {
      width: '100%',
      boxSizing: 'border-box',
      border: `1px solid ${colors.layout.divider300}`,
      padding: spacing2(3),
      background: colors.layout.backgroundTertiary,
      marginTop: spacing2(5),
    },
    valueCardsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: spacing2(3),
      marginTop: spacing2(5),
      [breakpoints.down('tabletL')]: {
        gridTemplateColumns: 'repeat(2, 1fr)',
      },
      [breakpoints.down('tabletS')]: {
        gridTemplateColumns: '1fr',
      },
    },
    // decorative blurred glow exported from Figma (desktop, tablet and mobile frames each have their own)
    phasesSection: {
      position: 'relative',
      '&::before': {
        content: '""',
        position: 'absolute',
        zIndex: -1,
        pointerEvents: 'none',
        width: 1522,
        height: 1102,
        left: -147,
        top: 52,
        backgroundImage: `url("${glowPhasesDesktop}")`,
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        [breakpoints.down('tabletL')]: {
          width: 2954,
          height: 795,
          left: -1107,
          top: -113,
          backgroundImage: `url("${glowPhasesTablet}")`,
        },
        [breakpoints.down('tabletS')]: {
          width: 1523,
          height: 907,
          left: -614,
          top: -59,
          backgroundImage: `url("${glowPhasesMobile}")`,
        },
      },
    },
    phasesGrid: {
      display: 'flex',
      flexDirection: 'column',
      marginTop: spacing2(5),
      [breakpoints.down('desktopS')]: {
        display: 'none',
      },
    },
    phasesLineSeparator: {
      width: PHASES_LINE_WIDTH,
      maxWidth: 'none',
      display: 'block',
      alignSelf: 'flex-start',
      marginLeft: PHASES_LINE_OFFSET,
    },
    phasesRow: {
      display: 'flex',
      justifyContent: 'center',
      gap: spacing2(5),
    },
    phasesGridMobile: {
      display: 'none',
      [breakpoints.down('desktopS')]: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: spacing2(3),
        marginTop: spacing2(5),
      },
    },
    leadershipSection: {
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
    },
    leadershipTitle: {
      // leaves room for the arrows next to the title
      paddingRight: spacing2(12),
      [breakpoints.down('tabletL')]: {
        paddingRight: 0,
      },
    },
    leadershipNav: {
      position: 'absolute',
      top: spacing2(1),
      right: 0,
      display: 'flex',
      gap: spacing2(2),
      [breakpoints.down('tabletL')]: {
        position: 'static',
        order: 3,
        marginTop: spacing2(5),
      },
    },
    leadershipCarouselWrapper: {
      marginTop: spacing2(5),
      // the cards run on to the right edge of the window, past the content width
      marginRight: 'calc(50% - 50vw)',
      [breakpoints.down('tabletL')]: {
        order: 2,
      },
    },
    leadershipCarouselTrack: {
      display: 'flex',
      gap: spacing2(3),
      overflowX: 'auto',
      scrollSnapType: 'x mandatory',
      scrollbarWidth: 'none',
      '&::-webkit-scrollbar': { display: 'none' },
    },
    leadershipCard: {
      flexShrink: 0,
      scrollSnapAlign: 'start',
    },
    leadershipProgress: {
      position: 'relative',
      height: 1,
      marginTop: spacing2(5),
      background: colors.layout.divider700,
      [breakpoints.down('tabletL')]: {
        order: 4,
      },
    },
    leadershipProgressThumb: {
      position: 'absolute',
      top: -1,
      left: `calc((100% - ${spacing2(PROGRESS_THUMB_WIDTH_UNITS)}px) * var(--leader-progress, 0))`,
      width: spacing2(PROGRESS_THUMB_WIDTH_UNITS),
      height: 3,
      background: colors.gradients.borderAccent,
      transition: 'left 0.2s ease-out',
    },
    ctaSection: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: spacing2(5),
      paddingBottom: spacing2(10),
    },
  };
});
