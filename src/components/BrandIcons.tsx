interface BrandIconProps {
  className?: string;
}

/**
 * Authentic WhatsApp vector mark (speech bubble + telephone handset silhouette).
 */
export function WhatsAppIcon({ className = 'w-5 h-5' }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.031 2C6.506 2 2.025 6.473 2.023 11.994c0 1.763.461 3.485 1.337 5.002L2 22l5.129-1.344a9.978 9.978 0 0 0 4.899 1.248h.004c5.524 0 10.005-4.474 10.008-9.995A9.958 9.958 0 0 0 19.11 4.83 9.939 9.939 0 0 0 12.031 2Zm5.847 14.129c-.248.698-1.445 1.334-1.996 1.416-.513.076-1.163.109-1.877-.118-.433-.138-.988-.321-1.696-.628-2.985-1.288-4.934-4.294-5.084-4.494-.148-.199-1.212-1.613-1.212-3.077 0-1.464.767-2.184 1.039-2.482.273-.297.595-.372.793-.372.199 0 .397.002.57.01.183.009.429-.07.671.512.248.596.843 2.059.918 2.208.074.149.124.323.025.521-.099.199-.149.323-.298.497-.148.174-.313.389-.446.522-.149.149-.304.31-.13.608.173.298.771 1.272 1.656 2.061 1.139 1.015 2.099 1.33 2.397 1.479.298.149.472.124.645-.075.174-.199.744-.869.942-1.167.199-.298.397-.248.67-.149.273.099 1.736.819 2.034.968.298.149.496.224.57.348.075.124.075.72-.173 1.418Z" />
    </svg>
  );
}

/**
 * Clean Instagram camera glyph.
 */
export function InstagramBrandIcon({ className = 'w-5 h-5' }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.25" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.5" cy="6.5" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Clean Facebook glyph.
 */
export function FacebookBrandIcon({ className = 'w-5 h-5' }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.5 21.5v-8.1h2.72l.41-3.16H13.5V8.22c0-.91.26-1.54 1.57-1.54h1.68V3.85c-.29-.04-1.29-.12-2.45-.12-2.42 0-4.08 1.48-4.08 4.2v2.31H7.48v3.16h2.74v8.1h3.28Z" />
    </svg>
  );
}
