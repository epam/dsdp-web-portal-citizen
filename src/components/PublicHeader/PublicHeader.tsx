import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import {
  Link as RouterLink, useLocation, useMatch, useNavigate,
} from 'react-router';
import {
  Drawer, Theme, makeStyles, useMediaQuery,
} from '@material-ui/core';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import type { CmsNavItem } from 'api/cms';
import {
  selectHeaderLogo, selectHeaderNavigation, selectHeaderSignInLabel, selectSignInModal,
} from 'store/cmsContent';
import { selectCurrentUserAuthenticated, selectCurrentUserInfo } from 'store/currentUser';
import { ROUTES } from 'constants/routes';
import SearchInput from 'components/SearchInput';
import { X_PATH } from 'constants/xPath';
import SignOutModal from 'components/SignOutModal/SignOutModal';
import SignInModal from 'components/SignInModal/SignInModal';
import { CaretDownIcon, MagnifyingGlassIcon, UserCheckIcon } from '@phosphor-icons/react';
import LogoLink from '#web-components/components/Navbar/components/LogoLink';
import Button, { ButtonVariants } from '#web-components/components/Button';
import IconButton from '#web-components/components/IconButton';
import { getPublicImageUrl } from 'utils/image';
import DropdownMenu from '#web-components/components/DropdownMenu';
import MenuItem from '#web-components/components/MenuList/components/MenuItem';
import { ArrowLeftIcon, CloseIcon, ListIcon } from '#web-components/components/Icons';
import LanguageSwitcher from '#web-components/components/LanguageSwitcher';
import HeaderNavLink from './components/HeaderNavLink';
import styles, { PublicHeaderStyleProps } from './PublicHeader.styles';

export interface PublicHeaderProps {
  onLoginClick: () => void;
  languageList: string[];
  language: string;
  onChangeLanguage: (lang: string) => void;
}

const useStyles = makeStyles(styles, { name: 'PublicHeader' });

const LANGUAGE_DROPDOWN_ICON = <CaretDownIcon size={24} />;

// DropdownMenu hands its trigger props (ref, onClick, aria-expanded) to the activator; Button forwards them
const AccountButton = React.forwardRef<HTMLButtonElement, React.ComponentProps<typeof Button>>(
  (props, ref) => <Button {...props} ref={ref} variant={ButtonVariants.secondary} />,
);
AccountButton.displayName = 'AccountButton';

export default function PublicHeader({
  onLoginClick, languageList, language, onChangeLanguage,
}: Readonly<PublicHeaderProps>) {
  const { t } = useTranslation(['pages', 'components']);
  const navigate = useNavigate();
  const searchBarRef = useRef<HTMLDivElement>(null);
  const [dropdownTop, setDropdownTop] = useState(0);
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);
  const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);
  const classes = useStyles({ dropdownTop } as PublicHeaderStyleProps);
  const navItems = useSelector(selectHeaderNavigation);
  const logo = useSelector(selectHeaderLogo);
  const signInLabel = useSelector(selectHeaderSignInLabel);
  const signInModalContent = useSelector(selectSignInModal);
  const isMobileViewport = useMediaQuery((theme: Theme) => theme.breakpoints.down('desktopS'));
  const { pathname } = useLocation();
  const authenticated = useSelector(selectCurrentUserAuthenticated);
  const userInfo = useSelector(selectCurrentUserInfo);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchInputKey, setSearchInputKey] = useState(0);

  useEffect(() => {
    if (isSearchOpen && searchBarRef.current) {
      setDropdownTop(searchBarRef.current.getBoundingClientRect().bottom);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!authenticated) {
      setIsSignOutModalOpen(false);
    } else {
      setIsSignInModalOpen(false);
    }
  }, [authenticated]);
  const isSearchPage = !!useMatch(ROUTES.SEARCH);
  const isSearchVisible = !isSearchPage;
  const formattedUserName = userInfo
    ? `${userInfo.given_name[0].toUpperCase()}. ${userInfo.family_name}`
    : null;

  const renderNavLink = useCallback((item: CmsNavItem, isMobile = false) => {
    const isActive = !item.isExternal
      && (pathname === item.link
        || (item.link !== '/' && pathname.startsWith(item.link)));

    if (!isMobile) {
      return <HeaderNavLink key={item.id} item={item} selected={isActive} />;
    }

    const linkClass = clsx(classes.mobileNavLink, { [classes.mobileNavLinkActive]: isActive });

    if (item.isExternal) {
      return (
        <a
          key={item.id}
          href={item.link}
          className={classes.mobileNavLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          {item.label}
        </a>
      );
    }
    return (
      <RouterLink key={item.id} to={item.link} className={linkClass}>
        {item.label}
      </RouterLink>
    );
  }, [classes.mobileNavLink, classes.mobileNavLinkActive, pathname]);

  const handleOpenMenu = useCallback(() => setIsMenuOpen(true), []);
  const handleCloseMenu = useCallback(() => setIsMenuOpen(false), []);

  const handleOpenSearch = useCallback(() => {
    setIsSearchOpen(true);
  }, []);

  const handleCloseSearch = useCallback(() => {
    setIsSearchOpen(false);
    setSearchInputKey((k) => k + 1);
  }, []);

  const handleToCabinet = useCallback(async () => {
    await navigate(ROUTES.PROCESS_INSTANCE_LIST);
  }, [navigate]);

  const handleSignOutClick = useCallback(() => {
    setIsSignOutModalOpen(true);
  }, []);

  // The drawer is modal and sits above the cabinet navigation, the sign-out modal and the sign-in modal,
  // so it has to close before any of them takes over.
  const handleDrawerToCabinet = useCallback(() => {
    setIsMenuOpen(false);
    void handleToCabinet();
  }, [handleToCabinet]);

  const handleDrawerSignOut = useCallback(() => {
    setIsMenuOpen(false);
    handleSignOutClick();
  }, [handleSignOutClick]);

  // Without modal content from the CMS the button signs in directly
  const handleSignInClick = useCallback(() => {
    if (signInModalContent) {
      setIsSignInModalOpen(true);
    } else {
      onLoginClick();
    }
  }, [onLoginClick, signInModalContent]);

  const handleDrawerLogin = useCallback(() => {
    setIsMenuOpen(false);
    handleSignInClick();
  }, [handleSignInClick]);

  // The label is managed in the CMS; the translation is the fallback until an author fills it in
  const loginButtonCaption = authenticated && formattedUserName
    ? formattedUserName
    : signInLabel || t('login.authorizeButtonLabel');

  return (
    <div className={classes.root}>
      <div className={clsx(classes.logoWrapper, { [classes.logoWrapperHidden]: isSearchOpen })}>
        <LogoLink
          appTitle=""
          homePath="/"
          logoIcon={
            logo && (
              <img
                src={getPublicImageUrl(logo.url)}
                alt={logo.alt || t('appTitle')}
              />
            )
          }
          navLinkComponent={RouterLink}
          logoClassName={classes.logo}
        />
      </div>
      <div className={classes.content}>
        {navItems.length > 0 && (
          <nav className={clsx(classes.menu, { [classes.menuSearchOpen]: isSearchOpen })}>
            {navItems.map((item) => renderNavLink(item))}
          </nav>
        )}
        {isSearchVisible && (
          <div
            className={clsx(classes.searchBarWrapper, { [classes.searchBarWrapperOpen]: isSearchOpen })}
          >
            {!isSearchOpen && (
              <IconButton className={classes.searchButton} onClick={handleOpenSearch} data-xpath="search-button">
                <MagnifyingGlassIcon />
              </IconButton>
            )}
            {isSearchOpen && (
              <IconButton className={classes.searchBackButton} onClick={handleCloseSearch}>
                <ArrowLeftIcon />
              </IconButton>
            )}
            <div
              ref={searchBarRef}
              className={clsx(classes.searchBar, { [classes.searchBarOpen]: isSearchOpen })}
            >
              <SearchInput
                key={searchInputKey}
                className={classes.searchInput}
                placeholder={t('header.search.placeholder')}
                onCancel={handleCloseSearch}
                autoFocus={isSearchOpen}
                disableMaxWidth
              />
            </div>
          </div>
        )}
        {languageList.length > 0 && (
          // display:contents keeps the wrapper inert to layout while still being a
          // DOM ancestor the preview guard can match — blocking the activator click
          // means the dropdown never opens, so the locale can't be switched in preview.
          <div data-disable-in-preview style={{ display: 'contents' }}>
            <LanguageSwitcher
              language={language}
              languageList={languageList}
              onChange={onChangeLanguage}
              dropdownIcon={LANGUAGE_DROPDOWN_ICON}
              capitalizeLabel
              showLabelOnMobile
              hideLanguageIcon
              className={clsx(classes.languageSwitcher, { [classes.languageSwitcherHidden]: isSearchOpen })}
            />
          </div>
        )}
      </div>
      <div className={clsx(classes.rightButtons, { [classes.rightButtonsHidden]: isSearchOpen })}>
        <div className={classes.headerAuth}>
          {authenticated ? (
            // display:contents keeps the wrapper inert to layout while still being a
            // DOM ancestor the preview guard can match.
            <div data-disable-in-preview style={{ display: 'contents' }}>
              <DropdownMenu
                hideIcon
                activatorComponent={AccountButton}
                triggerElement={(
                  <span className={classes.userMenuTriggerContent}>
                    <UserCheckIcon size={20} />
                    {loginButtonCaption}
                  </span>
                )}
                popperClassName={classes.userDropdownPopper}
                placement="bottom-end"
              >
                <div>
                  <MenuItem onClick={handleToCabinet}>
                    {t('components:header.toCabinet')}
                  </MenuItem>
                  <MenuItem onClick={handleSignOutClick}>
                    {t('components:header.signOut')}
                  </MenuItem>
                </div>
              </DropdownMenu>
            </div>
          ) : (
            <Button
              size={isMobileViewport ? 'small' : 'medium'}
              variant={ButtonVariants.secondary}
              onClick={handleSignInClick}
              data-xpath={X_PATH.signInButton}
              data-disable-in-preview
            >
              {loginButtonCaption}
            </Button>
          )}
        </div>
        {navItems.length > 0 && (
          <IconButton
            className={classes.burgerButton}
            onClick={handleOpenMenu}
            data-xpath="burger-menu-button"
          >
            <ListIcon />
          </IconButton>
        )}
      </div>
      <Drawer
        anchor="right"
        open={isMenuOpen}
        onClose={handleCloseMenu}
        classes={{ paper: classes.drawerPaper }}
      >
        <div className={classes.drawerContent}>
          <div className={classes.drawerHeader}>
            <IconButton onClick={handleCloseMenu}>
              <CloseIcon />
            </IconButton>
          </div>
          <nav className={classes.drawerNav}>
            {navItems.map((item) => renderNavLink(item, true))}
          </nav>
          <div className={classes.drawerFooter}>
            {authenticated ? (
              <div className={classes.drawerAccount}>
                {formattedUserName && (
                  <div className={clsx(classes.mobileNavLink, classes.drawerUserRow)}>
                    <UserCheckIcon size={20} />
                    {formattedUserName}
                  </div>
                )}
                <button
                  type="button"
                  className={clsx(classes.mobileNavLink, classes.drawerActionRow)}
                  onClick={handleDrawerToCabinet}
                  data-disable-in-preview
                >
                  {t('components:header.toCabinet')}
                </button>
                <button
                  type="button"
                  className={clsx(classes.mobileNavLink, classes.drawerActionRow)}
                  onClick={handleDrawerSignOut}
                  data-disable-in-preview
                >
                  {t('components:header.signOut')}
                </button>
              </div>
            ) : (
              <Button
                fullWidth
                variant={ButtonVariants.secondary}
                onClick={handleDrawerLogin}
                data-xpath={X_PATH.signInButton}
              >
                {loginButtonCaption}
              </Button>
            )}
          </div>
        </div>
      </Drawer>
      <SignOutModal isOpen={isSignOutModalOpen} onOpenChange={setIsSignOutModalOpen} />
      {signInModalContent && !authenticated && (
        <SignInModal
          isOpen={isSignInModalOpen}
          content={signInModalContent}
          onOpenChange={setIsSignInModalOpen}
          onSignIn={onLoginClick}
        />
      )}
    </div>
  );
}
