import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import Markdown from 'components/Markdown';
import { GuideContentSection } from 'api/cms';
import styles from './ContentSection.styles';

interface ContentSectionProps {
  section: GuideContentSection;
  className?: string;
}

const useStyles = makeStyles(styles, { name: 'ContentSection' });

const ContentSection: React.FC<ContentSectionProps> = ({ section, className }) => {
  const classes = useStyles();

  return (
    <Box className={clsx(classes.root, className)}>
      <Typography variant="h3Landing" data-xpath="section-heading">{section.title}</Typography>
      <Markdown navigateBy="h1">{section.description}</Markdown>
    </Box>
  );
};

export default ContentSection;
