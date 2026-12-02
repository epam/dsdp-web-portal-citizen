import { Box } from '@material-ui/core';
import React, { FC } from 'react';
import ContactUsForm, { ContactUsFormProps } from '../ContactUsForm';
import { useStyles } from './ContactUsPageBody.styles';
import ContactUsFormSuccess from '../ContactUsForm/ContactUsFormSuccess';

export type ContactUsPageBodyProps = {
  isSuccess: boolean;
  requestId: string | null;
  handleBackHomeLinkClick: () => void;
} & ContactUsFormProps;

const ContactUsPageBody: FC<ContactUsPageBodyProps> = ({
  isSuccess, requestId, handleBackHomeLinkClick, ...formProps
}: Readonly<ContactUsPageBodyProps>) => {
  const classes = useStyles();

  if (isSuccess) {
    return (
      <ContactUsFormSuccess
        requestId={requestId}
        handleBackLinkClick={handleBackHomeLinkClick}
      />
    );
  }
  return (
    <Box className={classes.container}>
      <ContactUsForm {...formProps} />
    </Box>
  );
};

export default ContactUsPageBody;
