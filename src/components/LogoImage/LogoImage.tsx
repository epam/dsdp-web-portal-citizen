import React, { useMemo } from 'react';
import SvgUrlImage from '#web-components/components/SvgUrlImage';

interface LogoImageProps {
  isInverse?: boolean;
}

export default function LogoImage({ isInverse }: LogoImageProps) {
  const baseUrl = useMemo(() => (import.meta.env.BASE_URL === '/' ? '' : import.meta.env.BASE_URL), []);
  const logoName = isInverse ? 'header-logo-inverse' : 'header-logo';
  return (
    <SvgUrlImage url={`${baseUrl}/logos/${logoName}.svg`} />
  );
}
