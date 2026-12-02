import React, {
  useCallback,
  useEffect,
  useState,
  useMemo,
} from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import {
  Theme,
  makeStyles,
  useMediaQuery,
} from '@material-ui/core';

import StandardLayout from 'components/Layouts/Standard';
import { selectCurrentUserAvatar, selectCurrentUserInfo } from 'store/currentUser';
import {
  deactivateChannelRequest,
  getSettingsClean,
  getSettingsRequest,
  selectChannelEmail,
  selectSettingsError,
  selectSettingsIsLoading,
} from 'store/settings';
import { ROUTES } from 'constants/routes';
import { BUSINESS_ROLES, BUSINESS_ROLE_LABEL_KEYS } from 'constants/roles';
import { ChannelType } from 'types/settings';
import Grid from '#web-components/components/Grid';
import { EmailIcon, EnvelopIcon } from '#web-components/components/Icons';
import FlashMessage, { ViewType } from '#web-components/components/FlashMessage';
import Typography from '#web-components/components/Typography';
import InlineButton from '#web-components/components/InlineButton';
import { notify } from 'reapop';
import { tryAgainNotificationErrorProps } from 'constants/errorProps';
import FlashMessageIcon from '#web-components/components/FlashMessageIcon2';
import UserInfo from '#web-components/components/UserInfo';
import { CreditCardList } from '#web-components-regional';

import ChannelItem from './components/ChannelItem';
import ModalDiactivateChannel from './components/ModalDiactivateChannel';
import styles from './ProfilePage.styles';

const useStyles = makeStyles(styles, { name: 'ProfilePage' });

export default function ProfilePage() {
  const { t, i18n } = useTranslation(['pages', 'domains']);
  const classes = useStyles();
  const navigate = useNavigate();
  const currentUser = useSelector(selectCurrentUserInfo);
  const avatar = useSelector(selectCurrentUserAvatar);

  const userBusinessRole = useMemo(
    () => (currentUser?.roles ?? []).find(
      (r): r is BUSINESS_ROLES => Object.values(BUSINESS_ROLES).includes(r as BUSINESS_ROLES),
    ),
    [currentUser?.roles],
  );

  const isNaturalPerson = userBusinessRole === BUSINESS_ROLES.NATURAL_PERSON;

  const data = useMemo(() => {
    const items = [
      {
        label: t('domains:user.pin'),
        value: currentUser?.user?.pin ?? '',
        dataXpath: { text: 'user.pin.value' },
      },
      isNaturalPerson
        ? {
          label: t(`domains:${BUSINESS_ROLE_LABEL_KEYS[BUSINESS_ROLES.NATURAL_PERSON]}`),
          value: t('domains:user.naturalPersonInfo'),
          dataXpath: { text: 'user.organizationName.value' },
          secondaryValue: true,
        }
        : {
          label: currentUser?.certificate?.structureData?.structureName ?? '',
          value: userBusinessRole ? t(`domains:${BUSINESS_ROLE_LABEL_KEYS[userBusinessRole]}`) : '',
          dataXpath: { text: 'user.organizationName.value' },
          secondaryValue: true,
        },
    ];

    if (!isNaturalPerson) {
      items.push(
        {
          label: t('domains:user.voen'),
          value: currentUser?.certificate?.structureData?.voen ?? '',
          dataXpath: { text: 'user.voen.value' },
        },
        {
          label: t('domains:user.position'),
          value: currentUser?.certificate?.structureData?.position ?? '',
          dataXpath: { text: 'user.position.value' },
        },
      );
    }

    return items;
  }, [currentUser, t, userBusinessRole, isNaturalPerson]);

  const settingsEmail = useSelector(selectChannelEmail);
  const isLoading = useSelector(selectSettingsIsLoading);
  const getSettingsError = useSelector(selectSettingsError);
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [profileChannel, setProfileChannel] = useState<{
    channel: ChannelType,
    value?: string,
  }>({ channel: ChannelType.EMAIL, value: '' });
  const isLessThanTabletL = useMediaQuery(({ breakpoints }: Theme) => breakpoints.down('tabletL'));

  const onEditEmail = useCallback(() => {
    navigate(ROUTES.PROFILE_EDIT, { state: { isEditEmail: true } });
  }, [navigate]);

  const onCreateEmail = useCallback(() => {
    navigate(ROUTES.PROFILE_EDIT);
  }, [navigate]);

  const handleSubmit = useCallback(() => {
    setOpen(false);
    const { channel } = profileChannel;
    dispatch(deactivateChannelRequest({ channel }));
  }, [dispatch, profileChannel]);

  const handleDeactivate = useCallback((channel: ChannelType, value?: string) => () => {
    setOpen(true);
    setProfileChannel({ channel, value });
  }, []);

  const handleActivate = useCallback((channel: ChannelType, address?: string) => () => {
    const route = ROUTES.PROFILE_CONFIRM_CHANNEL.replace(':channel', channel);

    navigate(`${route}`, { state: { address } });
  }, [navigate]);
  const handleCardListErrorChange = useCallback((error: string | null) => {
    if (error) {
      const { message, componentProps: { title } } = tryAgainNotificationErrorProps();
      dispatch(notify({ title: t(title), message: t(message), status: 'error' }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, i18n.language, t]);

  const fullName = useMemo(() => {
    if (currentUser?.fullName) return currentUser.fullName;
    if (currentUser?.family_name && currentUser?.given_name) {
      return `${currentUser.family_name} ${currentUser.given_name}`;
    }
    return undefined;
  }, [currentUser?.fullName, currentUser?.family_name, currentUser?.given_name]);

  useEffect(() => {
    dispatch(getSettingsRequest());
    return () => {
      dispatch(getSettingsClean());
    };
  }, [dispatch]);

  return (
    <StandardLayout
      title={t('profile.title')}
      isLoading={isLoading}
    >

      <Grid container>
        <Grid item xs={12}>
          <UserInfo
            name={currentUser?.name}
            fullName={fullName}
            patronymic={currentUser?.patronymic}
            hasStamp={currentUser?.certificate?.structureData?.hasStamp}
            avatarSrc={avatar ?? undefined}
            data={data}
          />
          <div className={classes.settingsTitle}>
            <Typography variant="h2">
              {t('profile.settings.title')}
            </Typography>
          </div>

          {
            getSettingsError && (
              <FlashMessage
                status="error"
                title={t('errors:notification.default.title')}
                message={t('profile.settings.errorNotification')}
                viewType={ViewType.plain}
                size={isLessThanTabletL ? 'small' : 'large'}
                className={classes.mt4}
                iconsComponent={FlashMessageIcon}
              />
            )
          }

        </Grid>
        <Grid item xs={12} tabletS={6}>
          <ChannelItem
            label={t('profile.settings.email')}
            channel={settingsEmail?.address}
            placeholder={getSettingsError
              ? (
                <Typography
                  variant="h7"
                  component="span"
                  className={classes.emailMessage}
                >
                  {t('profile.settings.errorReading')}
                </Typography>
              )
              : (
                <InlineButton
                  data-xpath="profile.settings.enterEmailAddress"
                  size="medium"
                  classes={{ link: classes.linkButton }}
                  leftIcon={<EnvelopIcon />}
                  onLinkClick={onCreateEmail}
                >
                  {t('profile.settings.enterEmailAddress')}
                </InlineButton>
              )}
            icon={EmailIcon}
            text={{
              hint: t('profile.settings.hintEmail'),
              hintActive: t('profile.settings.hintEmailActive'),
            }}
            isActive={!!settingsEmail?.activated}
            onEdit={onEditEmail}
            onActivate={handleActivate(ChannelType.EMAIL, settingsEmail?.address)}
            onDeactivate={handleDeactivate(ChannelType.EMAIL, settingsEmail?.address)}
          />
        </Grid>
      </Grid>

      <Grid container>
        <Grid item xs={12} tabletL={6}>
          <CreditCardList
            i18n={i18n}
            paymentServiceUrl={ENVIRONMENT_VARIABLES?.apiUrl || window.location.origin}
            paymentProvider="default"
            onErrorChange={handleCardListErrorChange}
          />
        </Grid>
      </Grid>

      <ModalDiactivateChannel
        channel={profileChannel.value}
        isOpen={open}
        onOpenChange={setOpen}
        onSubmit={handleSubmit}
      />

    </StandardLayout>
  );
}
