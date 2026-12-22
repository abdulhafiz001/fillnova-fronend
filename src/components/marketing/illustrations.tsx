import React from "react";

export function HeroWorkflowSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 720 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Fillnova workflow showing a form filling into template tokens to produce a signed PDF or DOCX document"
    >
      <defs>
        <linearGradient id="fnViolet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id="fnGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
        </linearGradient>
        <filter id="fnShadow" x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#18181B" floodOpacity="0.12" />
        </filter>
      </defs>

      {/* Subtle backdrop grid & glow */}
      <rect x="8" y="8" width="704" height="404" rx="24" fill="url(#fnGlow)" stroke="currentColor" strokeOpacity="0.1" />
      <g stroke="currentColor" strokeOpacity="0.06">
        <line x1="8" y1="100" x2="712" y2="100" />
        <line x1="8" y1="200" x2="712" y2="200" />
        <line x1="8" y1="300" x2="712" y2="300" />
        <line x1="180" y1="8" x2="180" y2="412" />
        <line x1="360" y1="8" x2="360" y2="412" />
        <line x1="540" y1="8" x2="540" y2="412" />
      </g>

      {/* Left card: Public Form */}
      <g filter="url(#fnShadow)">
        <rect x="36" y="54" width="236" height="312" rx="18" className="fill-card" stroke="currentColor" strokeOpacity="0.14" />
        <rect x="36" y="54" width="236" height="42" rx="18" fill="url(#fnViolet)" fillOpacity="0.12" />
        <circle cx="58" cy="75" r="5" fill="#7C3AED" />
        <rect x="72" y="70" width="96" height="10" rx="5" fill="currentColor" fillOpacity="0.7" />
        <rect x="218" y="68" width="38" height="14" rx="7" fill="#10B981" fillOpacity="0.18" />
        <text x="237" y="78" textAnchor="middle" fontSize="8" fontWeight="600" fill="#059669">LIVE</text>

        {/* Field 1 */}
        <text x="54" y="122" fontSize="10" fontWeight="600" fill="currentColor" fillOpacity="0.65">Client Full Name</text>
        <rect x="54" y="130" width="200" height="32" rx="8" className="fill-background" stroke="#7C3AED" strokeWidth="1.5" />
        <text x="66" y="150" fontSize="11" fontWeight="500" fill="currentColor">Amina Okonkwo</text>

        {/* Field 2 */}
        <text x="54" y="186" fontSize="10" fontWeight="600" fill="currentColor" fillOpacity="0.65">Engagement Tier</text>
        <rect x="54" y="194" width="200" height="32" rx="8" className="fill-background" stroke="currentColor" strokeOpacity="0.16" />
        <text x="66" y="214" fontSize="11" fill="currentColor" fillOpacity="0.85">Growth Retainer ($6,500)</text>

        {/* Field 3: Signature */}
        <text x="54" y="250" fontSize="10" fontWeight="600" fill="currentColor" fillOpacity="0.65">Authorized Signature</text>
        <rect x="54" y="258" width="200" height="52" rx="8" className="fill-background" stroke="currentColor" strokeOpacity="0.16" strokeDasharray="4 3" />
        <path d="M74 294 C88 270, 98 298, 114 282 C126 270, 134 296, 154 278 C166 268, 182 292, 210 280" stroke="#7C3AED" strokeWidth="2.4" strokeLinecap="round" fill="none" />

        {/* Submit pill */}
        <rect x="54" y="324" width="200" height="28" rx="8" fill="url(#fnViolet)" />
        <text x="154" y="342" textAnchor="middle" fontSize="11" fontWeight="600" fill="#FFFFFF">Submit &amp; Generate PDF</text>
      </g>

      {/* Center connector + AI Engine node */}
      <path d="M272 146 C318 146, 316 208, 344 208" stroke="#7C3AED" strokeWidth="2.2" strokeDasharray="5 4" />
      <path d="M272 284 C318 284, 316 212, 344 212" stroke="#7C3AED" strokeWidth="2.2" strokeDasharray="5 4" />
      <path d="M398 210 L444 210" stroke="#7C3AED" strokeWidth="2.5" />
      <polygon points="440,204 452,210 440,216" fill="#7C3AED" />

      <g filter="url(#fnShadow)">
        <rect x="334" y="176" width="66" height="68" rx="18" fill="url(#fnViolet)" />
        <text x="367" y="206" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF" fontFamily="monospace">{"{{ }}"}</text>
        <text x="367" y="224" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#EDE9FE">ENGINE</text>
      </g>

      {/* Right card: Generated Signed Document */}
      <g filter="url(#fnShadow)">
        <rect x="454" y="38" width="230" height="344" rx="16" fill="#FFFFFF" stroke="#E4E4E7" strokeWidth="1.5" />
        {/* Document accent bar */}
        <rect x="472" y="56" width="194" height="5" rx="2.5" fill="url(#fnViolet)" />
        <text x="472" y="82" fontSize="13" fontWeight="700" fill="#09090B">Client Service Agreement</text>
        <text x="472" y="96" fontSize="8.5" fill="#71717A">PDF · Signed &amp; verified · #FN-204</text>

        {/* Token highlight pills filled */}
        <rect x="472" y="112" width="194" height="44" rx="8" fill="#F5F3FF" stroke="#DDD6FE" />
        <text x="482" y="128" fontSize="8.5" fontFamily="monospace" fill="#6D28D9">{"{{ client_full_name }}"}</text>
        <text x="482" y="146" fontSize="11" fontWeight="700" fill="#18181B">Amina Okonkwo</text>

        <rect x="472" y="166" width="194" height="44" rx="8" fill="#F5F3FF" stroke="#DDD6FE" />
        <text x="482" y="182" fontSize="8.5" fontFamily="monospace" fill="#6D28D9">{"{{ engagement_tier }}"}</text>
        <text x="482" y="200" fontSize="11" fontWeight="700" fill="#18181B">Growth Retainer ($6,500)</text>

        {/* Body lines */}
        <rect x="472" y="224" width="176" height="6" rx="3" fill="#E4E4E7" />
        <rect x="472" y="238" width="190" height="6" rx="3" fill="#E4E4E7" />
        <rect x="472" y="252" width="150" height="6" rx="3" fill="#E4E4E7" />

        {/* Embedded signature block */}
        <rect x="472" y="274" width="194" height="58" rx="8" fill="#FAFAFA" stroke="#E4E4E7" />
        <text x="482" y="290" fontSize="8.5" fill="#71717A">Electronic Signature</text>
        <path d="M484 316 C496 296, 506 318, 520 306 C530 296, 538 316, 554 302 C564 294, 578 314, 602 304" stroke="#18181B" strokeWidth="2.1" strokeLinecap="round" fill="none" />

        {/* Ready badge */}
        <rect x="472" y="344" width="194" height="24" rx="6" fill="#ECFDF5" />
        <circle cx="486" cy="356" r="4" fill="#10B981" />
        <text x="496" y="359" fontSize="9.5" fontWeight="600" fill="#047857">Ready · Emailed &amp; Webhook Fired</text>
      </g>
    </svg>
  );
}

export function SecurityShieldSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="10" y="10" width="160" height="120" rx="16" fill="#7C3AED" fillOpacity="0.08" stroke="#7C3AED" strokeOpacity="0.2" />
      <path
        d="M90 28 L128 42 V72 C128 96 111 112 90 120 C69 112 52 96 52 72 V42 L90 28Z"
        fill="#7C3AED"
        fillOpacity="0.16"
        stroke="#7C3AED"
        strokeWidth="2.2"
      />
      <path d="M76 72 L86 82 L106 60" stroke="#7C3AED" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="34" cy="40" r="4" fill="#10B981" fillOpacity="0.7" />
      <circle cx="146" cy="100" r="5" fill="#7C3AED" fillOpacity="0.4" />
    </svg>
  );
}

export function AiSparkSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="10" y="10" width="160" height="120" rx="16" fill="#7C3AED" fillOpacity="0.08" stroke="#7C3AED" strokeOpacity="0.2" />
      <path
        d="M90 30 L98 58 L126 66 L98 74 L90 102 L82 74 L54 66 L82 58 Z"
        fill="#7C3AED"
        fillOpacity="0.22"
        stroke="#7C3AED"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M134 32 L137 42 L147 45 L137 48 L134 58 L131 48 L121 45 L131 42 Z" fill="#7C3AED" />
      <rect x="34" y="106" width="112" height="10" rx="5" fill="#7C3AED" fillOpacity="0.25" />
    </svg>
  );
}

export function EmptyWorkspaceSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 130" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="32" y="16" width="108" height="96" rx="12" className="fill-muted" stroke="currentColor" strokeOpacity="0.16" />
      <rect x="64" y="28" width="104" height="86" rx="12" className="fill-card" stroke="#7C3AED" strokeOpacity="0.45" strokeWidth="1.5" />
      <rect x="80" y="46" width="60" height="8" rx="4" fill="#7C3AED" fillOpacity="0.6" />
      <rect x="80" y="64" width="72" height="6" rx="3" fill="currentColor" fillOpacity="0.18" />
      <rect x="80" y="78" width="52" height="6" rx="3" fill="currentColor" fillOpacity="0.18" />
      <circle cx="152" cy="96" r="14" fill="#7C3AED" />
      <path d="M147 96 H157 M152 91 V101" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
