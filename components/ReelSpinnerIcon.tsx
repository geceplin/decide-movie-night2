
import React from 'react';

export const ReelSpinnerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="3" />
    <line x1="12" y1="1" x2="12" y2="4" />
    <line x1="12" y1="20" x2="12" y2="23" />
    <line x1="4" y1="12" x2="1" y2="12" />
    <line x1="23" y1="12" x2="20" y2="12" />
    <line x1="5.64" y1="5.64" x2="3.51" y2="3.51" />
    <line x1="20.49" y1="20.49" x2="18.36" y2="18.36" />
    <line x1="5.64" y1="18.36" x2="3.51" y2="20.49" />
    <line x1="20.49" y1="3.51" x2="18.36" y2="5.64" />
  </svg>
);
