import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import Typography from '#web-components/components/Typography';
import Tag from '#web-components/components/Tag';
import styles from './SectionHeader.styles';

export type SectionHeaderProps = {
  title: string;
  category?: string;
  description?: string;
  mb?: number;
};

const useStyles = makeStyles(styles, { name: 'SectionHeader' });

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title, description, mb = 8, category,
}) => {
  const classes = useStyles();

  const renderContent = (content?: string) => {
    if (!content) return null;

    const formattedContent = content.replace(/\\r\\n|\\n/g, '<br />');

    return (
      // eslint-disable-next-line react/no-danger
      <span dangerouslySetInnerHTML={{ __html: formattedContent }} />
    );
  };

  return (
    <Box mb={mb} display="flex" flexDirection="column" alignItems="center" justifyContent="center">
      <Box className={classes.root}>
        {category && (
          <Box className={classes.category}>
            <Tag variant="filled">{category}</Tag>
          </Box>
        )}
        <Typography variant="h1" className={classes.title}>
          {renderContent(title)}
        </Typography>
        {description && (
          <Typography variant="textRegular" className={classes.description}>
            {renderContent(description)}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default SectionHeader;
