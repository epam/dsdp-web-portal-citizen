import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { Link as RouterLink } from 'react-router';
import Typography from '#web-components/components/Typography';
import InlineButton from '#web-components/components/InlineButton';
import { BannerBlockData } from 'api/cms';
import poweredEPAM from 'assets/poweredEPAM.svg';
import { ArrowRightIcon } from '@phosphor-icons/react';
import styles from './BannerBlock.styles';

export type BannerBlockProps = {
  block: BannerBlockData;
};

const useStyles = makeStyles(styles, { name: 'BannerBlock' });

const BannerBlock: React.FC<BannerBlockProps> = ({ block }) => {
  const { title, subtitle } = block;
  const classes = useStyles();

  const primaryLink = block.Link?.[0];

  return (
    <Box className={classes.section}>
      <Box className={classes.container}>
        <div aria-hidden="true" className={classes.glow} />
        <Typography variant="h3Landing" className={classes.title}>{title}</Typography>
        <Typography variant="textExtraBig">
          {subtitle}
        </Typography>
        <Box className={classes.footer}>
          {primaryLink && (
            <InlineButton
              size="large"
              to={primaryLink.link}
              rightIcon={<ArrowRightIcon size={24} />}
              classes={{ link: classes.linkButton, title: classes.linkTitle }}
              {...(primaryLink.isExternal
                ? { target: '_blank', rel: 'noreferrer' }
                : { component: RouterLink })}
            >
              <Typography variant="linkBig" component="span">{primaryLink.label}</Typography>
            </InlineButton>
          )}
          <img src={poweredEPAM} alt="Powered by EPAM" className={classes.poweredLogo} />
        </Box>
      </Box>
    </Box>
  );
};

export default BannerBlock;
