import React, { useState } from 'react';
import { makeStyles } from '@material-ui/core';
import { useSelector } from 'react-redux';
import clsx from 'clsx';
import Markdown from 'components/Markdown';
import { selectHeader } from 'store/cmsContent';
import { getPublicImageUrl } from 'utils/image';
import CaretDownIcon from '#web-components/components/Icons/CaretDownIcon';
import styles from './GovernmentBanner.styles';

const useStyles = makeStyles(styles, { name: 'GovernmentBanner' });

export default function GovernmentBanner() {
  const classes = useStyles();
  const [isOpen, setIsOpen] = useState(false);
  const header = useSelector(selectHeader);

  const handleToggle = () => setIsOpen((prev) => !prev);

  const hasContent = !!(header?.coatOfArms?.url || header?.officialText || header?.identifyLinkLabel);

  if (!hasContent) {
    return null;
  }

  return (
    <>
      <div className={classes.root}>
        <div className={classes.logoAndText}>
          {header?.coatOfArms?.url && (
            <img
              src={getPublicImageUrl(header.coatOfArms.url)}
              alt={header.coatOfArms.alt ?? ''}
              className={classes.coatOfArms}
            />
          )}
          {header?.officialText && (
            <span className={classes.officialText}>
              {header.officialText}
            </span>
          )}
        </div>
        {header?.identifyLinkLabel && (
          header?.identifyLinkUrl ? (
            <a
              href={header.identifyLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={classes.link}
            >
              <span className={classes.linkText}>{header.identifyLinkLabel}</span>
              <CaretDownIcon className={classes.caretIcon} />
            </a>
          ) : (
            <button
              type="button"
              className={classes.link}
              onClick={handleToggle}
              aria-expanded={isOpen}
            >
              <span className={classes.linkText}>{header.identifyLinkLabel}</span>
              <CaretDownIcon
                className={clsx(classes.caretIcon, isOpen && classes.caretIconOpen)}
              />
            </button>
          )
        )}
      </div>
      {isOpen && (header?.identifyLeftColumnContent || header?.identifyRightColumnContent) && (
        <div className={classes.expandedContent}>
          <div className={classes.columnsRow}>
            {(header.identifyLeftColumnIcon || header.identifyLeftColumnContent) && (
              <div className={classes.column}>
                {header.identifyLeftColumnIcon?.url && (
                  <img
                    src={getPublicImageUrl(header.identifyLeftColumnIcon.url)}
                    alt={header.identifyLeftColumnIcon.alt ?? ''}
                    className={classes.columnIcon}
                  />
                )}
                {header.identifyLeftColumnContent && (
                  <div className={classes.columnContent}>
                    <Markdown>{header.identifyLeftColumnContent}</Markdown>
                  </div>
                )}
              </div>
            )}
            {(header.identifyRightColumnIcon || header.identifyRightColumnContent) && (
              <div className={classes.column}>
                {header.identifyRightColumnIcon?.url && (
                  <img
                    src={getPublicImageUrl(header.identifyRightColumnIcon.url)}
                    alt={header.identifyRightColumnIcon.alt ?? ''}
                    className={classes.columnIcon}
                  />
                )}
                {header.identifyRightColumnContent && (
                  <div className={classes.columnContent}>
                    <Markdown>{header.identifyRightColumnContent}</Markdown>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
