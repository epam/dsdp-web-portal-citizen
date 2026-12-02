import React, { FC } from 'react';
import Typography from '#web-components/components/Typography';
import { Box } from '@material-ui/core';
import Button, { ButtonVariants } from '#web-components/components/Button';
import { useTranslation } from 'react-i18next';
import checkMarkArt from '../../../../../assets/checkmarkArt.png';
import { useStyles } from './ContactUsFormSuccess.styles';

type ContactUsFormSuccessProps = {
  requestId: string | null;
  handleBackLinkClick: () => void;
};

const ContactUsFormSuccess: FC<ContactUsFormSuccessProps> = ({ requestId, handleBackLinkClick }) => {
  const classes = useStyles();
  const { t } = useTranslation(['components', 'errors']);

  return (
    <Box className={classes.container}>
      <img src={checkMarkArt} className={classes.img} alt="" />
      <Typography variant="h3Landing">{t('contactUs.successModal.acceptedTitle')}</Typography>
      <Typography variant="textRegular" className={classes.text}>
        {t('contactUs.successModal.acceptedDescription')}
      </Typography>
      <Typography variant="textRegular" className={classes.text}>
        {t('contactUs.successModal.acceptedRequestId', { requestId: requestId ?? '' })}
      </Typography>

      <Button variant={ButtonVariants.secondary} onClick={handleBackLinkClick} className={classes.button} size="large">
        <Typography variant="h7" component="span">
          {t('contactUs.successModal.return')}
        </Typography>
      </Button>
    </Box>
  );
};

export default ContactUsFormSuccess;
