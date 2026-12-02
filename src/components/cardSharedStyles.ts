import { Theme } from '@material-ui/core';

const cardSharedStyles = ({
  spacing, colors, borders, breakpoints,
}: Pick<Theme, 'spacing' | 'colors' | 'borders' | 'breakpoints'>) => ({
  bgPattern: {
    position: 'absolute' as const,
    width: '261.276px', // design-spec decorative shape dimensions
    height: '418.019px', // design-spec decorative shape dimensions
    borderRadius: '999px 999px 0 0', // pill-top shape — no borders.radius* token applies
    // eslint-disable-next-line max-len
    background: 'linear-gradient(180deg, rgba(160, 185, 232, 0.35) 0%, rgba(255, 255, 255, 0.00) 100%)', // no theme token for this decorative gradient
    opacity: 0.5,
  },
  bgPattern1: {
    top: 'calc(50% - 26.72px)',
    left: 'calc(50% - 108.16px)',
    transform: 'translate(-50%, -50%) rotate(45deg)',
  },
  bgPattern2: {
    top: 'calc(50% - 34.28px)',
    left: 'calc(50% - 148.79px)',
    transform: 'translate(-50%, -50%) rotate(45deg)',
  },
  bgPattern3: {
    top: 'calc(50% - 51.83px)',
    left: 'calc(50% - 186.11px)',
    transform: 'translate(-50%, -50%) rotate(45deg)',
  },
  iconColored: {
    backgroundColor: colors.icon.accentBright,
    maskSize: 'contain',
    maskRepeat: 'no-repeat',
    maskPosition: 'center',
    WebkitMaskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
  },
  description: {
    flex: '1 0 0',
    minWidth: 0,
    display: 'flex' as const,
    flexDirection: 'column' as const,
    gap: spacing(3),
    padding: spacing(4),
  },
  textBlock: {
    display: 'flex' as const,
    flexDirection: 'column' as const,
    gap: spacing(1),
  },
  carouselDescription: {
    display: 'grid' as const,
    gridTemplateRows: '1fr auto',
  },
  carouselImageWrapper: {
    width: '100%',
    aspectRatio: '4 / 3',
    borderRadius: `${borders.radius3}px ${borders.radius3}px 0 0`,
  },
  rootHorizontalMobile: {
    [breakpoints.down('tabletS')]: {
      flexDirection: 'column' as const,
    },
  },
  imageWrapperVertical: {
    width: '100%',
    aspectRatio: '4 / 3',
    borderRadius: `${borders.radius3}px ${borders.radius3}px 0 0`,
  },
  imageWrapperHorizontalMobile: {
    [breakpoints.down('tabletS')]: {
      width: '100%',
      height: spacing(22),
      borderRadius: `${borders.radius3}px ${borders.radius3}px 0 0`,
    },
  },
  carouselMode: {
    width: spacing(45),
    [breakpoints.up('tabletL')]: {
      width: spacing(47),
    },
  },
});

export default cardSharedStyles;
