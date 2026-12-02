import React from 'react';

export interface CircleCheckBigIconProps {
  size?: number;
  className?: string;
}

// "circle-check-big" from the design (open circle, the check leaves it); not part of the Phosphor set
export default function CircleCheckBigIcon({ size = 20, className }: Readonly<CircleCheckBigIconProps>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21.801 10A10 10 0 1 1 17 3.335" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  );
}
