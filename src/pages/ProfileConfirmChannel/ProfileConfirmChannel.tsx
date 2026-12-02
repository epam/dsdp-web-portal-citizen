import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { makeStyles } from '@material-ui/core';
import {
  NavLink as RouterNavLink, useLocation, useNavigate, useParams,
} from 'react-router';
import { useDispatch, useSelector } from 'react-redux';

import StandardLayout from 'components/Layouts/Standard';
import {
  activateChannelClean,
  activateChannelRequest,
  selectActivateChannelValidationError,
  selectChannelTimeout,
  selectSettingsIsLoading,
  verifyChannelRequest,
} from 'store/settings';
import { selectCurrentUserInfo } from 'store/currentUser';
import { ChannelType } from 'types/settings';
import { ROUTES } from 'constants/routes';

import Typography from '#web-components/components/Typography';
import Input from '#web-components/components/FormControls/Input';
import Button, { ButtonVariants } from '#web-components/components/Button';
import InlineButton from '#web-components/components/InlineButton';
import { EmailIcon } from '#web-components/components/Icons';
import useTimer from '#web-components/hooks/useTimer';
import FlashMessage from '#web-components/components/FlashMessage';
import Grid from '#web-components/components/Grid';
import FlashMessageIcon from '#web-components/components/FlashMessageIcon2';

import styles from './ProfileConfirmChannel.styles';

const MAX_CODE_LENGTH = 6;

interface Params {
  channel: ChannelType;
}

const useStyles = makeStyles(styles, { name: 'ProfileConfirmChannel' });

export default function ProfileConfirmChannel() {
  const dispatch = useDispatch();
  const params = useParams() as unknown as Params;
  const navigate = useNavigate();
  const { t, i18n } = useTranslation('pages');
  const classes = useStyles();
  const isLoading = useSelector(selectSettingsIsLoading);
  const codeValidationError = useSelector(selectActivateChannelValidationError);
  const userInfo = useSelector(selectCurrentUserInfo);
  const timeout = useSelector(selectChannelTimeout);
  const addressQuery = useLocation().state?.address;
  const [code, onCodeChange] = useState<{ value: string }>({ value: '' });
  const [codeError, onCodeErrorChange] = useState<string>(codeValidationError || '');
  const { channel } = params;
  const address = channel === ChannelType.DIIA ? (userInfo?.drfo || '') : (addressQuery || '');
  const { time, timeString, clear: clearTimeout } = useTimer(timeout, i18n.language);

  const handleSubmit = (value: string) => {
    dispatch(activateChannelRequest({ channel, address, verificationCode: value }));
  };

  const handleCodeChange = (value: string | number | null) => {
    const newCode = (value as string || '').substring(0, MAX_CODE_LENGTH);

    if (newCode.length === MAX_CODE_LENGTH) {
      handleSubmit(newCode);
    }

    onCodeChange({
      value: newCode,
    });
    onCodeErrorChange('');
  };

  const onCancel = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    navigate(-1);
  }, [navigate]);

  const onReload = useCallback(() => {
    dispatch(activateChannelClean());
    onCodeChange({ value: '' });
    if (address) {
      dispatch(verifyChannelRequest({
        channel,
        address,
      }));
    }
  }, [channel, address, dispatch]);

  const onRefresh = useCallback(() => {
    onReload();
    clearTimeout();
  }, [onReload, clearTimeout]);

  useEffect(() => {
    clearTimeout();
  }, [clearTimeout, timeout]);

  useEffect(() => {
    onCodeErrorChange(codeValidationError || '');
  }, [codeValidationError]);

  useEffect(() => {
    onReload();
  }, [onReload]);

  return (
    <StandardLayout
      backLink={{
        title: t('confirmChannel.backToProfile'),
        path: ROUTES.PROFILE,
        RouterNavLink,
      }}
      title={t(`confirmChannel.${channel}.title`)}
      isLoading={isLoading}
      titleVariant="h2"
    >
      <form className={classes.root} onSubmit={(e) => e.preventDefault()}>
        <Grid container>
          <Grid item xs={12} tabletL={8}>
            {
              channel === ChannelType.EMAIL && (
                <FlashMessage
                  status="info"
                  title={t(`confirmChannel.${channel}.codeSent`, { address })}
                  message={t(`confirmChannel.${channel}.sidebarDescription`)}
                  size="small"
                  iconsComponent={FlashMessageIcon}
                />
              )
            }
          </Grid>
        </Grid>
        <Grid container>
          <Grid item xs={12} tabletL={5}>
            <Input
              name="otp_code"
              id="otp_code_input"
              label={t(`confirmChannel.${channel}.codeInput.label`)}
              placeholder={t(`confirmChannel.${channel}.codeInput.placeholder`, { number: MAX_CODE_LENGTH })}
              withNumberFormat={{ enabled: true, parseToNumber: false, leadingZeros: true }}
              value={code.value}
              onChange={handleCodeChange}
              error={codeError ? { message: codeError } : undefined}
            />
            {time !== 0 && (
              <Typography variant="textTiny" className={classes.timeoutMessage}>
                {t('confirmChannel.sendAgainTimeoutMessage', { time: timeString })}
              </Typography>
            )}
            {time === 0 && (
              <InlineButton
                size="small"
                classes={{
                  link: classes.refreshButton,
                }}
                onLinkClick={onRefresh}
                leftIcon={<EmailIcon />}
              >
                {t('confirmChannel.sendAgain')}
              </InlineButton>
            )}
          </Grid>
        </Grid>

        <div className={classes.buttonContainer}>
          <Button variant={ButtonVariants.secondary} onClick={onCancel} size="large">
            {t('confirmChannel.cancelButton')}
          </Button>
        </div>
      </form>
    </StandardLayout>
  );
}
