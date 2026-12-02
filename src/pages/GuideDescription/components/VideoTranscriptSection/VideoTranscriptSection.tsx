import React, { useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  makeStyles,
} from '@material-ui/core';
import { CaretDownIcon } from '@phosphor-icons/react';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import { GuideVideoTranscriptItem } from 'api/cms';
import styles from './VideoTranscriptSection.styles';

interface VideoTranscriptSectionProps {
  sectionTitle: string;
  transcriptTitle: string;
  items: GuideVideoTranscriptItem[];
  className?: string;
}

const useStyles = makeStyles(styles, { name: 'VideoTranscriptSection' });

const VideoTranscriptSection: React.FC<VideoTranscriptSectionProps> = ({
  sectionTitle,
  transcriptTitle,
  items,
  className,
}) => {
  const classes = useStyles();
  const [expanded, setExpanded] = useState(true);

  return (
    <Box className={clsx(classes.root, className)}>
      <Typography variant="h3Landing" data-xpath="section-heading">{sectionTitle}</Typography>
      <Box className={classes.accordionWrapper}>
        <Accordion
          elevation={0}
          expanded={expanded}
          onChange={(_, isExpanded) => setExpanded(isExpanded)}
          className={classes.accordion}
          TransitionProps={{ unmountOnExit: true }}
        >
          <AccordionSummary expandIcon={<CaretDownIcon size={24} />}>
            <Typography variant="accentBig">{transcriptTitle}</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Box className={classes.transcriptList}>
              {items.map((item) => (
                <Box key={item.id} className={classes.timelineItem}>
                  <Box className={classes.timestamp}>
                    {item.timestamp}
                  </Box>
                  <Box className={classes.itemText}>
                    {item.speaker && (
                      <Box className={classes.speaker}>
                        {item.speaker}
                      </Box>
                    )}
                    <Box className={classes.transcriptText}>
                      {item.text}
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          </AccordionDetails>
        </Accordion>
      </Box>
    </Box>
  );
};

export default VideoTranscriptSection;
