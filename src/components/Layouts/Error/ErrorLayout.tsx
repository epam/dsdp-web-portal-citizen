import React, { useCallback, useMemo } from 'react';
import { makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { ROUTES } from 'constants/routes';
import { rateLimitCriticalErrorProps } from 'constants/errorProps';
import LogoIcon from 'components/LogoImage';
import { useNavigate } from 'react-router';
import { useDispatch } from 'react-redux';
import { cleanAsyncActionState } from 'store/asyncAction/slice';
import Footer from 'components/Footer/Footer';
import ErrorLayoutCommon from '#web-components/components/Layouts/Error';
import { ButtonVariants } from '#web-components/components/Button';
import { getRegistryTitle, getRegistryTitleFull } from '#shared/utils/registrySettings';
import { ErrorInfo } from '#shared/types/common';
import { resolveI18nField } from 'utils/resolveI18n';
import FlashMessageIcon from '#web-components/components/FlashMessageIcon2';
import LanguageSwitcher from '#web-components/components/LanguageSwitcher2';
import SidebarContentStyles from '../Standard/SideBarContentCustom.styles';
import StandardLayoutStyles from '../Standard/StandartLayoutCustom.styles';
import TopBarStyles from '../Standard/TopBarCustom.styles';
import ErrorNavLink from './components/ErrorNavLink';
import styles from './ErrorLayout.styles';

const useSideBarContentStyles = makeStyles(SidebarContentStyles, { name: 'SidebarContentCustom' });
const useStandardLayoutStyles = makeStyles(StandardLayoutStyles, { name: 'StandardLayoutCustom' });
const useTopBarStyles = makeStyles(TopBarStyles, { name: 'TopBarCustom' });
const useErrorBodyStyles = makeStyles(({ breakpoints }) => ({
  body: {
    [breakpoints.up('desktopS')]: {
      minHeight: 600,
    },
  },
}), { name: 'ErrorLayoutCustom' });
const useStyles = makeStyles(styles, { name: 'ErrorLayout' });

type ErrorLayoutProps = {
  error: ErrorInfo
};

export default function ErrorLayout({ error: errorProps }: Readonly<ErrorLayoutProps>) {
  const { t, i18n } = useTranslation('components');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const registryTitle = getRegistryTitle(REGISTRY_SETTINGS, i18n);
  const registryTitleFull = getRegistryTitleFull(REGISTRY_SETTINGS, i18n);
  const languageList = ENVIRONMENT_VARIABLES.supportedLanguages;
  const sideBarContentClasses = useSideBarContentStyles();
  const standardLayoutClasses = useStandardLayoutStyles();
  const topBarClasses = useTopBarStyles();
  const errorBodyClasses = useErrorBodyStyles();
  const classes = useStyles();

  const handleChangeLanguage = useCallback((lang: string) => {
    i18n.changeLanguage(lang);
  }, [i18n]);

  const handleBackLinkClick = useCallback((path?: string) => {
    if (path) {
      dispatch(cleanAsyncActionState());
      navigate(path);
    }
  }, [dispatch, navigate]);

  const effectiveError: ErrorInfo = errorProps.httpStatus === 429 ? rateLimitCriticalErrorProps() : errorProps;

  const error = useMemo(() => {
    const { componentProps } = effectiveError;
    return {
      ...effectiveError,
      message: resolveI18nField(effectiveError.message),
      componentProps: componentProps ? {
        ...componentProps,
        title: resolveI18nField(componentProps.title),
        description: resolveI18nField(componentProps.description),
        backLinkTitle: resolveI18nField(componentProps.backLinkTitle),
      } : undefined,
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveError, t]);

  const systemError = useMemo(() => {
    if (!error.isSystemError) {
      return undefined;
    }

    const errorInfoFields = [{
      name: t('errorLayout.pageUrl'),
      value: window.location.href,
    }];

    if (error.traceId) {
      errorInfoFields.unshift({
        name: t('errorLayout.traceId'),
        value: error.traceId,
      });
    }
    return {
      title: t('errorLayout.systemErrorDescription'),
      fields: errorInfoFields,
    };
  }, [error.isSystemError, error.traceId, t]);

  return (
    <ErrorLayoutCommon
      registryName={registryTitle}
      registryFullName={registryTitleFull}
      error={error}
      reloadButtonCaption={t('errorLayout.reloadPage')}
      defaultErrorTitle={t('errorLayout.errorTitle')}
      defaultBackLinkTitle={t('errorLayout.backToHome')}
      defaultMessage={t('errorLayout.smthWentWrong')}
      subHeaderVariant="h2"
      defaultDescription={t('errorLayout.reloadPageAndContactAdministrator')}
      homePath={ROUTES.PROCESS_INSTANCE_LIST}
      navLinkComponent={ErrorNavLink}
      appTitle={t('text:appTitle')}
      onBackLinkClick={handleBackLinkClick}
      systemError={systemError}
      logoIcon={<LogoIcon />}
      supportEmail={{
        title: t('errorLayout.needHelp'),
        description: t('errorLayout.copySystemErrorDescription'),
        email: REGISTRY_ENVIRONMENT_VARIABLES.supportEmail,
        subject: t('errors:supportEmail.subject'),
        body: t('errors:supportEmail.body'),
      }}
      footer={<Footer fullWidth />}
      iconsComponent={FlashMessageIcon}
      buttonVariant={ButtonVariants.secondary}
      customClasses={{
        ...standardLayoutClasses,
        body: clsx(standardLayoutClasses.body, errorBodyClasses.body),
      }}
      errorLayoutClasses={{
        description: classes.description,
        root: classes.content,
      }}
      sideBarContentCustomClasses={sideBarContentClasses}
      topBarCustomClasses={topBarClasses}
      className={standardLayoutClasses.root}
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
    />
  );
}
