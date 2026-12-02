import { makeStyles } from '@material-ui/core';
import React from 'react';
import { CmsSocialLink } from 'api/cms';
import { getPublicImageUrl } from 'utils/image';

const useStyles = makeStyles(() => ({
  root: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  icon: {
    width: 24,
    height: 24,
    display: 'block',
  },
}), { name: 'SocialIcons' });

export interface SocialIconsProps {
  links: CmsSocialLink[];
}

export default function SocialIcons({ links }: Readonly<SocialIconsProps>) {
  const classes = useStyles();
  return (
    <div className={classes.root}>
      {links.filter((link) => link.link && link.icon?.url).map((link) => (
        <a
          key={link.id}
          href={link.link ?? undefined}
          target="_blank"
          rel="noreferrer"
          aria-label={link.label}
        >
          {link.icon?.url && (
            <img
              src={getPublicImageUrl(link.icon.url)}
              alt={link.icon.alt ?? link.label}
              className={classes.icon}
            />
          )}
        </a>
      ))}
    </div>
  );
}
