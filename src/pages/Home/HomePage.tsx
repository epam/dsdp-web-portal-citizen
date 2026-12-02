/* eslint-disable no-underscore-dangle */
import React, { useEffect } from 'react';
import { Box } from '@material-ui/core';
import clsx from 'clsx';
import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import PublicPage from 'components/Layouts/Public/PublicPage';
import useAuthentication from 'hooks/useAuthentication';
import useQuery from 'hooks/useQuery';
import {
  selectPublicPageBlocks,
  selectPublicPageIsLoading,
} from 'store/cmsContent/selectors';
import {
  getPublicPageRequest,
} from 'store/cmsContent';
import { selectorAsyncActionCriticalErrors } from 'store/asyncAction';
import { HomeBlock, HomeBlockType } from 'api/cms';
import { useStyles } from './HomePage.styles';
import TitleBlock from './components/TitleBlock';
import HeroBlock from './components/HeroBlock';
import BannerBlock from './components/BannerBlock';
import DemoStepsBlock from './components/DemoStepsBlock';
import CapabilitiesBlock from './components/CapabilitiesBlock';
import UseCasesBlock from './components/UseCasesBlock';
import FaqBlock from './components/FaqBlock';
import ProductIllustrationBlock from './components/ProductIllustrationBlock';
import TechStackBlock from './components/TechStackBlock';

type HomeBlockComponent<K extends HomeBlockType> = React.ComponentType<{
  block: Extract<HomeBlock, { __component: K }>;
}>;

// typed against the HomeBlock union: a block type missing here, or mapped to a component of another type,
// fails to compile
const HOME_BLOCK_COMPONENTS: { [K in HomeBlockType]: HomeBlockComponent<K> } = {
  'blocks.title-and-description': TitleBlock,
  'blocks.hero': HeroBlock,
  'blocks.banner': BannerBlock,
  'blocks.demo-steps': DemoStepsBlock,
  'blocks.capabilities': CapabilitiesBlock,
  'blocks.use-cases': UseCasesBlock,
  'service.faq': FaqBlock,
  'blocks.tech-stack': TechStackBlock,
  'blocks.product-illustration': ProductIllustrationBlock,
};

// the FAQ and the tech stack share one row when they arrive next to each other
const isRowBlock = (block: HomeBlock) => (
  block.__component === 'service.faq' || block.__component === 'blocks.tech-stack'
);

const renderBlock = (block: HomeBlock) => {
  // the CMS can return block types this portal doesn't know about yet
  if (!Object.hasOwn(HOME_BLOCK_COMPONENTS, block.__component)) return null;
  // the lookup yields a union of components; the registry type guarantees it matches block.__component
  const Block = HOME_BLOCK_COMPONENTS[block.__component] as HomeBlockComponent<HomeBlockType>;
  return <Block key={`${block.__component}-${block.id}`} block={block} />;
};

export default function HomePage() {
  const authentication = useAuthentication();
  const location = useLocation();
  const dispatch = useDispatch();
  const query = useQuery();
  const classes = useStyles();
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);

  const { i18n } = useTranslation('pages');

  const blocks = useSelector(selectPublicPageBlocks);
  const isPublicPageLoading = useSelector(selectPublicPageIsLoading);

  const apiStatus = location.state?.apiStatus as number || undefined;

  useEffect(() => {
    if (authentication.authenticated && apiStatus === 401) {
      authentication.clear();
    }
  }, [apiStatus, authentication]);

  useEffect(() => {
    if (authentication.authenticated && query.has('logout')) {
      authentication.logout();
    }
  }, [authentication, query]);

  useEffect(() => {
    dispatch(getPublicPageRequest());
  }, [dispatch, i18n.language]);

  const rows = blocks.reduce<HomeBlock[][]>((result, block) => {
    const last = result.at(-1);
    if (last && isRowBlock(block) && isRowBlock(last[0])) {
      last.push(block);
    } else {
      result.push([block]);
    }
    return result;
  }, []);

  return (
    <PublicPage
      error={criticalError}
      isLoading={isPublicPageLoading}
      fullWidthContent
      classes={{ root: classes.layoutRoot }}
    >
      <div aria-hidden="true" className={clsx(classes.glow, classes.glowHero)} />
      {rows.map((row) => (isRowBlock(row[0]) ? (
        <Box key={row.map((block) => `${block.__component}-${block.id}`).join()} className={classes.section}>
          <Box className={classes.row}>{row.map(renderBlock)}</Box>
        </Box>
      ) : renderBlock(row[0])))}
    </PublicPage>
  );
}
