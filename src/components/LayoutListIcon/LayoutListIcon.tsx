import React from 'react';

export interface LayoutListIconProps {
  className?: string;
  size?: number;
}

// "icon-layout-list-16" from the DRDP design: two outlined squares, each followed by two lines of text.
export default function LayoutListIcon({ className, size = 16 }: Readonly<LayoutListIconProps>) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.75" y="2.75" width="3.5" height="3.5" rx="0.667" />
      <rect x="2.75" y="10.083" width="3.5" height="3.5" rx="0.667" />
      <path d="M9.333 2.667H14M9.333 6H14M9.333 10H14M9.333 13.333H14" />
    </svg>
  );
}
