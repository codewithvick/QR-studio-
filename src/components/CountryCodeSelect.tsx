import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface CountryDialOption {
  iso: string;
  name: string;
  code: string;
  flag: string;
}

export const COUNTRY_DIAL_OPTIONS: CountryDialOption[] = [
  { iso: 'US', name: 'United States', code: '+1', flag: '🇺🇸' },
  { iso: 'CA', name: 'Canada', code: '+1', flag: '🇨🇦' },
  { iso: 'GB', name: 'United Kingdom', code: '+44', flag: '🇬🇧' },
  { iso: 'NG', name: 'Nigeria', code: '+234', flag: '🇳🇬' },
  { iso: 'GH', name: 'Ghana', code: '+233', flag: '🇬🇭' },
  { iso: 'KE', name: 'Kenya', code: '+254', flag: '🇰🇪' },
  { iso: 'ZA', name: 'South Africa', code: '+27', flag: '🇿🇦' },
  { iso: 'DE', name: 'Germany', code: '+49', flag: '🇩🇪' },
  { iso: 'FR', name: 'France', code: '+33', flag: '🇫🇷' },
  { iso: 'NL', name: 'Netherlands', code: '+31', flag: '🇳🇱' },
  { iso: 'ES', name: 'Spain', code: '+34', flag: '🇪🇸' },
  { iso: 'IT', name: 'Italy', code: '+39', flag: '🇮🇹' },
  { iso: 'PT', name: 'Portugal', code: '+351', flag: '🇵🇹' },
  { iso: 'IE', name: 'Ireland', code: '+353', flag: '🇮🇪' },
  { iso: 'CH', name: 'Switzerland', code: '+41', flag: '🇨🇭' },
  { iso: 'SE', name: 'Sweden', code: '+46', flag: '🇸🇪' },
  { iso: 'NO', name: 'Norway', code: '+47', flag: '🇳🇴' },
  { iso: 'PL', name: 'Poland', code: '+48', flag: '🇵🇱' },
  { iso: 'AE', name: 'United Arab Emirates', code: '+971', flag: '🇦🇪' },
  { iso: 'SA', name: 'Saudi Arabia', code: '+966', flag: '🇸🇦' },
  { iso: 'EG', name: 'Egypt', code: '+20', flag: '🇪🇬' },
  { iso: 'MA', name: 'Morocco', code: '+212', flag: '🇲🇦' },
  { iso: 'IN', name: 'India', code: '+91', flag: '🇮🇳' },
  { iso: 'PK', name: 'Pakistan', code: '+92', flag: '🇵🇰' },
  { iso: 'BD', name: 'Bangladesh', code: '+880', flag: '🇧🇩' },
  { iso: 'PH', name: 'Philippines', code: '+63', flag: '🇵🇭' },
  { iso: 'ID', name: 'Indonesia', code: '+62', flag: '🇮🇩' },
  { iso: 'MY', name: 'Malaysia', code: '+60', flag: '🇲🇾' },
  { iso: 'SG', name: 'Singapore', code: '+65', flag: '🇸🇬' },
  { iso: 'AU', name: 'Australia', code: '+61', flag: '🇦🇺' },
  { iso: 'NZ', name: 'New Zealand', code: '+64', flag: '🇳🇿' },
  { iso: 'JP', name: 'Japan', code: '+81', flag: '🇯🇵' },
  { iso: 'KR', name: 'South Korea', code: '+82', flag: '🇰🇷' },
  { iso: 'BR', name: 'Brazil', code: '+55', flag: '🇧🇷' },
  { iso: 'MX', name: 'Mexico', code: '+52', flag: '🇲🇽' },
  { iso: 'AR', name: 'Argentina', code: '+54', flag: '🇦🇷' },
  { iso: 'CO', name: 'Colombia', code: '+57', flag: '🇨🇴' },
  { iso: 'TR', name: 'Turkey', code: '+90', flag: '🇹🇷' },
];

export function getCountryByDialCode(code: string): CountryDialOption {
  return (
    COUNTRY_DIAL_OPTIONS.find((c) => c.code === code) || COUNTRY_DIAL_OPTIONS[0]
  );
}

interface CountryCodeSelectProps {
  value: string;
  onChange: (dialCode: string) => void;
}

export function CountryCodeSelect({ value, onChange }: CountryCodeSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const selected = useMemo(() => getCountryByDialCode(value), [value]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRY_DIAL_OPTIONS;
    return COUNTRY_DIAL_OPTIONS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso.toLowerCase().includes(q) ||
        c.code.includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => searchInputRef.current?.focus(), 20);
    const onOutsideClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutsideClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setQuery('');
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] hover:border-[#A1A1AA] dark:hover:border-[#52525B] focus:outline-none focus:border-[#111111] dark:focus:border-white text-[13px] text-[#111111] dark:text-[#FAFAFA] flex items-center justify-between gap-2 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          <span className="text-[14px] leading-none shrink-0" aria-hidden="true">
            {selected.flag}
          </span>
          <span className="font-medium text-[#111111] dark:text-white shrink-0">
            {selected.iso}
          </span>
          <span className="font-mono text-[12px] text-[#71717A] dark:text-[#A1A1AA] tabular-nums truncate">
            {selected.code}
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#71717A] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 mt-1.5 w-[264px] rounded-2xl bg-white dark:bg-[#141418] border border-[#E5E7EB] dark:border-[#27272D] shadow-[0_18px_48px_rgba(0,0,0,0.16)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.6)] p-2 z-50 amicro-dropdown-in"
        >
          {/* Search input */}
          <div className="relative mb-1.5">
            <Search className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or +code..."
              className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-[#F4F4F5] dark:bg-[#1C1C22] text-[12.5px] text-[#111111] dark:text-white placeholder:text-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#111111] dark:focus:ring-white"
            />
          </div>

          {/* Scrollable country list */}
          <div className="max-h-[216px] overflow-y-auto studio-scroll space-y-0.5 pr-0.5">
            {filtered.length === 0 ? (
              <div className="py-5 text-center text-[12px] text-[#71717A]">
                No matching countries
              </div>
            ) : (
              filtered.map((country) => {
                const isSelected =
                  country.code === value && country.iso === selected.iso;
                return (
                  <button
                    key={`${country.iso}-${country.code}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(country.code);
                      setOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-2 text-[12.5px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#111111] dark:bg-white text-white dark:text-[#111111]'
                        : 'text-[#18181B] dark:text-[#E4E4E7] hover:bg-[#F4F4F5] dark:hover:bg-[#1E1E24]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="text-[14px] leading-none shrink-0">
                        {country.flag}
                      </span>
                      <span className="truncate font-medium">{country.name}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`font-mono text-[11.5px] tabular-nums ${
                          isSelected
                            ? 'text-white/80 dark:text-[#111111]/80'
                            : 'text-[#71717A] dark:text-[#A1A1AA]'
                        }`}
                      >
                        {country.code}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
