import React, { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, ScrollRestoration } from 'react-router';
import clsx from 'clsx';

import { selectorAsyncActionCriticalErrors } from 'store/asyncAction/selectors';
import { getHeaderRequest, selectHeaderLogo } from 'store/cmsContent';
import { NavLinks } from 'components/Navbar';
import Menu from 'components/Menu';
import LogoIcon from 'components/LogoImage';

import useAuthentication from 'hooks/useAuthentication';
import { makeStyles } from '@material-ui/core';
import Footer from 'components/Footer/Footer';
import { X_PATH } from 'constants/xPath';
import { getPublicImageUrl } from 'utils/image';
import LogoLink from '#web-components/components/Navbar/components/LogoLink';
import { getRegistryTitle, getRegistryTitleFull } from '#shared/utils/registrySettings';
import StandardLayoutCommon, {
  StandardLayoutProps as StandardLayoutCommonProps,
} from '#web-components/components/Layouts/Standard';
import { ERROR_TYPE, ErrorInfo } from '#shared/types/common';
import Loader from '#web-components/components/Loader2';
import LanguageSwitcher from '#web-components/components/LanguageSwitcher2';
import ErrorLayout from '../Error';
import SidebarContentStyles from './SideBarContentCustom.styles';
import StandardLayoutStyles from './StandartLayoutCustom.styles';
import TopBarStyles from './TopBarCustom.styles';
import GovernmentBanner from '../../GovernmentBanner/GovernmentBanner';

interface Props {
  children?: React.ReactNode;
  title: string;
  titleVariant?: string;
  description?: string;
  isLoading?: boolean;
  error?: ErrorInfo;
  backLink?: {
    title: string,
    path: string,
    RouterNavLink: React.ElementType,
  };
  className?: string;
  errorBannerText?: string;
  customClasses?: StandardLayoutCommonProps['customClasses'];
}

const useSideBarContentStyles = makeStyles(SidebarContentStyles, { name: 'SidebarContentCustom' });
const useStandardLayoutStyles = makeStyles(StandardLayoutStyles, { name: 'StandardLayoutCustom' });
const useTopBarStyles = makeStyles(TopBarStyles, { name: 'TopBarCustom' });

export default function StandardLayout({
  title,
  titleVariant,
  description,
  error,
  backLink,
  isLoading = false,
  children,
  className,
  errorBannerText,
  customClasses,
}: Readonly<Props>) {
  const { t, i18n } = useTranslation('text');
  const dispatch = useDispatch();
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);
  const cmsLogo = useSelector(selectHeaderLogo);
  const hasError = criticalError || (error && (!error.type || error.type === ERROR_TYPE.CRITICAL));
  const registryTitle = getRegistryTitle(REGISTRY_SETTINGS, i18n);
  const registryTitleFull = getRegistryTitleFull(REGISTRY_SETTINGS, i18n);
  const languageList = ENVIRONMENT_VARIABLES.supportedLanguages;
  const authentication = useAuthentication();
  const cmsErrorMode = authentication.authenticated
    ? ERROR_TYPE.NOTIFICATION
    : ERROR_TYPE.CRITICAL;
  const sideBarContentClasses = useSideBarContentStyles();
  const standardLayoutClasses = useStandardLayoutStyles();
  const topBarClasses = useTopBarStyles();

  const handleChangeLanguage = useCallback((lang: string) => {
    i18n.changeLanguage(lang);
  }, [i18n]);

  useEffect(() => {
    if (i18n.language) {
      dispatch(getHeaderRequest(cmsErrorMode));
    }
  }, [cmsErrorMode, dispatch, i18n.language]);

  if (hasError) {
    return (
      <ErrorLayout error={criticalError || error} />
    );
  }

  return (
    <StandardLayoutCommon
      title={title}
      titleVariant={titleVariant}
      registryName={registryTitle}
      registryFullName={registryTitleFull}
      description={description}
      backLink={backLink}
      errorBannerText={errorBannerText}
      loader={<Loader show={isLoading} data-xpath={X_PATH.componentLoader} />}
      showNavigation={authentication?.authenticated}
      sidebar={{
        logo: (
          <LogoLink
            appTitle={t('appTitle')}
            homePath="/"
            logoIcon={cmsLogo
              ? <img src={getPublicImageUrl(cmsLogo.url)} alt={cmsLogo.alt || t('appTitle')} />
              : <LogoIcon />}
            navLinkComponent={RouterLink}
          />
        ),
        navLinks: <NavLinks />,
        menu: <Menu />,
      }}
      sideBarContentCustomClasses={sideBarContentClasses}
      topBarCustomClasses={topBarClasses}
      topbar={(
        !!(languageList.length) && (
          <LanguageSwitcher
            language={i18n.language}
            languageList={languageList}
            onChange={handleChangeLanguage}
            className={standardLayoutClasses.languageSwitcher}
          />
        )
      )}
      footer={<Footer errorMode={cmsErrorMode} fullWidth />}
      className={clsx(className, standardLayoutClasses.root)}
      customClasses={{ ...standardLayoutClasses, ...customClasses }}
      banner={<GovernmentBanner />}
    >
      {children}
      <ScrollRestoration />
    </StandardLayoutCommon>
  );
}
