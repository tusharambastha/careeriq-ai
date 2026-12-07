import React from 'react';

const SIZE_CLASSES = {
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-10 h-10 rounded-xl',
  lg: 'w-12 h-12 rounded-xl',
};

function renderBrandSvg(companyKey) {
  switch (companyKey) {
    case 'google':
      return {
        bg: 'bg-white dark:bg-[#0B1222] border-slate-200 dark:border-slate-700/80',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.3z" />
            <path fill="#34A853" d="M12 22c2.7 0 5-0.9 6.7-2.4l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.9v2.6C4.6 19.8 8 22 12 22z" />
            <path fill="#FBBC05" d="M6.2 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H2.9C2.3 8.9 2 10.4 2 12s.3 3.1.9 4.4l3.3-2.6z" />
            <path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8 2 4.6 4.2 2.9 7.6l3.3 2.6C7 7.7 9.3 5.9 12 5.9z" />
          </svg>
        ),
      };
    case 'microsoft':
      return {
        bg: 'bg-white dark:bg-[#0B1222] border-slate-200 dark:border-slate-700/80',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <rect x="3" y="3" width="8.5" height="8.5" fill="#F25022" rx="0.8" />
            <rect x="12.5" y="3" width="8.5" height="8.5" fill="#7FBA00" rx="0.8" />
            <rect x="3" y="12.5" width="8.5" height="8.5" fill="#00A4EF" rx="0.8" />
            <rect x="12.5" y="12.5" width="8.5" height="8.5" fill="#FFB900" rx="0.8" />
          </svg>
        ),
      };
    case 'amazon':
      return {
        bg: 'bg-[#232F3E] border-[#37475A]',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <text x="12" y="13.5" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="Inter,system-ui,sans-serif">a</text>
            <path d="M5.5 16.5c4.2 2.7 9.2 2.6 13.2-.2" stroke="#FF9900" strokeWidth="2.1" strokeLinecap="round" fill="none" />
            <path d="M17.2 14.8l2 .8-.4 2.1" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        ),
      };
    case 'adobe':
      return {
        bg: 'bg-[#EB1000] border-[#C90E00]',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <path fill="#FFFFFF" d="M14.5 4H20v16L14.5 4zM9.5 4H4v16L9.5 4zm2.5 6.2l3.4 9.8h-2.5l-1.1-3.2H9.3l2.7-6.6z" />
          </svg>
        ),
      };
    case 'atlassian':
      return {
        bg: 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-500/30',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <path fill="#2684FF" d="M7.1 11.4c-.4-.5-1.1-.4-1.4.2L2.6 18c-.3.6.1 1.3.8 1.3h5.1c.4 0 .7-.2.9-.5 1.1-2.2.4-5.4-2.3-7.4z" />
            <path fill="#0052CC" d="M12.3 4.3c-1.8 2.9-2 6.5-.5 9.7l2.5 4.9c.2.3.5.5.9.5h5.2c.7 0 1.1-.7.8-1.3L13.7 4.4c-.3-.6-1.1-.6-1.4-.1z" />
          </svg>
        ),
      };
    case 'accenture':
      return {
        bg: 'bg-purple-50 dark:bg-purple-950/50 border-purple-200 dark:border-purple-500/30',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <path d="M7 6l10 6-10 6" stroke="#A100FF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        ),
      };
    case 'tcs':
      return {
        bg: 'bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-500/30',
        svg: (
          <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" fill="#0F4C81" />
            <text x="12" y="14.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="800" fontFamily="Inter,system-ui,sans-serif" letterSpacing="0.4">TCS</text>
          </svg>
        ),
      };
    case 'infosys':
      return {
        bg: 'bg-[#007CC3] border-[#00649E]',
        svg: (
          <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
            <text x="12" y="14.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.2" fontWeight="800" fontFamily="Inter,system-ui,sans-serif">Infosys</text>
          </svg>
        ),
      };
    case 'wipro':
      return {
        bg: 'bg-white dark:bg-[#0B1222] border-slate-200 dark:border-slate-700/80',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <circle cx="12" cy="6" r="2.2" fill="#0082C8" />
            <circle cx="17.5" cy="9.5" r="2" fill="#7AB800" />
            <circle cx="16" cy="16" r="2" fill="#FDB813" />
            <circle cx="8" cy="16" r="2" fill="#EE3124" />
            <circle cx="6.5" cy="9.5" r="2" fill="#6E2C91" />
            <circle cx="12" cy="12" r="2.1" fill="#341B5B" />
          </svg>
        ),
      };
    case 'zoho':
      return {
        bg: 'bg-white dark:bg-[#0B1222] border-slate-200 dark:border-slate-700/80',
        svg: (
          <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
            <rect x="2.5" y="7.5" width="4.4" height="9" rx="1" fill="#E42527" />
            <rect x="7.4" y="7.5" width="4.4" height="9" rx="1" fill="#089949" />
            <rect x="12.3" y="7.5" width="4.4" height="9" rx="1" fill="#226DB4" />
            <rect x="17.2" y="7.5" width="4.4" height="9" rx="1" fill="#F9B21D" />
            <text x="4.7" y="13.8" textAnchor="middle" fill="#FFF" fontSize="5" fontWeight="800">Z</text>
            <text x="9.6" y="13.8" textAnchor="middle" fill="#FFF" fontSize="5" fontWeight="800">O</text>
            <text x="14.5" y="13.8" textAnchor="middle" fill="#FFF" fontSize="5" fontWeight="800">H</text>
            <text x="19.4" y="13.8" textAnchor="middle" fill="#FFF" fontSize="5" fontWeight="800">O</text>
          </svg>
        ),
      };
    case 'freshworks':
      return {
        bg: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-500/30',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <path d="M12 3a9 9 0 0 0-9 9c0 4.5 3.3 8.2 7.6 8.9.4.1.9-.2.9-.7V13c0-1.9 1.6-3.5 3.5-3.5h5.2c.4 0 .7-.4.6-.8A9 9 0 0 0 12 3z" fill="#00A886" />
          </svg>
        ),
      };
    case 'razorpay':
      return {
        bg: 'bg-[#072654] border-[#0C3B7E]',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <path fill="#3395FF" d="M15.2 4L9.4 20H5.8l5.8-16h3.6z" />
            <path fill="#FFFFFF" d="M18.2 4l-4.6 12.6L11.2 20h3.6L19.4 4h-1.2z" />
          </svg>
        ),
      };
    case 'flipkart':
      return {
        bg: 'bg-[#2874F0] border-[#1D5FD4]',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <path fill="#FFE500" d="M6 6h12l-1.3 12.2a1.8 1.8 0 0 1-1.8 1.6H9.1a1.8 1.8 0 0 1-1.8-1.6L6 6z" />
            <text x="12" y="16" textAnchor="middle" fill="#2874F0" fontSize="9.5" fontWeight="900" fontStyle="italic" fontFamily="Inter,system-ui,sans-serif">f</text>
          </svg>
        ),
      };
    case 'phonepe':
      return {
        bg: 'bg-[#5F259F] border-[#4B1D7F]',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <text x="12" y="16.5" textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontWeight="800" fontFamily="Inter,system-ui,sans-serif">&#2346;</text>
          </svg>
        ),
      };
    case 'cred':
      return {
        bg: 'bg-[#111318] border-slate-700',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <path d="M12 3.5l7 3v5.4c0 4.3-3 8.1-7 9.1-4-1-7-4.8-7-9.1V6.5l7-3z" fill="none" stroke="#F8FAFC" strokeWidth="1.8" />
            <path d="M14.3 9.4a3.2 3.2 0 1 0 0 5.2" fill="none" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        ),
      };
    default: {
      const label = String(companyKey || 'CO').slice(0, 2).toUpperCase();
      return {
        bg: 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30',
        svg: (
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <text x="12" y="15.5" textAnchor="middle" fill="#4F46E5" fontSize="9.5" fontWeight="800" fontFamily="Inter,system-ui,sans-serif">{label}</text>
          </svg>
        ),
      };
    }
  }
}

export const CompanyLogo = ({ company, size = 'md', className = '' }) => {
  const normalized = String(company || '').trim().toLowerCase();
  const key = normalized.includes('tcs')
    ? 'tcs'
    : normalized.includes('google')
      ? 'google'
      : normalized.includes('microsoft')
        ? 'microsoft'
        : normalized.includes('amazon')
          ? 'amazon'
          : normalized.includes('adobe')
            ? 'adobe'
            : normalized.includes('atlassian')
              ? 'atlassian'
              : normalized.includes('accenture')
                ? 'accenture'
                : normalized.includes('infosys')
                  ? 'infosys'
                  : normalized.includes('wipro')
                    ? 'wipro'
                    : normalized.includes('zoho')
                      ? 'zoho'
                      : normalized.includes('freshworks')
                        ? 'freshworks'
                        : normalized.includes('razorpay')
                          ? 'razorpay'
                          : normalized.includes('flipkart')
                            ? 'flipkart'
                            : normalized.includes('phonepe')
                              ? 'phonepe'
                              : normalized.includes('cred')
                                ? 'cred'
                                : normalized;

  const { bg, svg } = renderBrandSvg(key);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      className={`${sizeClass} border flex items-center justify-center shrink-0 shadow-xs select-none ${bg} ${className}`}
      title={company}
      aria-label={`${company || 'Company'} logo`}
    >
      {svg}
    </div>
  );
};
