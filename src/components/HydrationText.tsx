'use client';

import React, { useState, useEffect } from 'react';

interface HydrationTextProps {
  children: string;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
}

export function HydrationText({ children, className, as: Component = 'span' }: HydrationTextProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // During SSR and initial client render, show a simple loading state or empty
  if (!isClient) {
    return <Component className={className}>&nbsp;</Component>;
  }

  return <Component className={className}>{children}</Component>;
}