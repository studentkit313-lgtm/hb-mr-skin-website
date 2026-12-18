import { useEffect, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import { STORE_DEFAULTS } from '../types/catalog';
import { isSafeImageSrc } from '../utils/formatters';

interface BrandLogoProps {
  variant?: 'navbar' | 'footer' | 'login';
}

export function BrandLogo({ variant = 'navbar' }: BrandLogoProps) {
  const { siteSettings } = useCatalog();
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [siteSettings.logoUrl]);

  const logoSrc =
    siteSettings.logoUrl && isSafeImageSrc(siteSettings.logoUrl) && !imgFailed
      ? siteSettings.logoUrl
      : '';

  if (logoSrc) {
    const sizeClasses =
      variant === 'navbar'
        ? 'h-9 sm:h-10 max-w-[135px] sm:max-w-[165px]'
        : variant === 'login'
          ? 'h-14 max-w-[200px]'
          : 'h-12 max-w-[180px]';

    return (
      <img
        src={logoSrc}
        alt={`Logo ${STORE_DEFAULTS.brandName}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClasses} w-auto object-contain shrink-0`}
      />
    );
  }

  const textClasses =
    variant === 'navbar'
      ? 'font-display text-2xl font-semibold tracking-tight text-[#6B1F3A] whitespace-nowrap shrink-0'
      : variant === 'login'
        ? 'font-display text-3xl font-semibold tracking-tight text-[#6B1F3A] whitespace-nowrap shrink-0'
        : 'font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0';

  return <span className={textClasses}>{STORE_DEFAULTS.brandName}</span>;
}
