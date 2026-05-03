// Custom SVG icons shaped like each muscle group

export const ChestIcon = ({ size = 22, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {/* Two pectoral mounds */}
    <path d="M2 13 Q5 5 12 8 Q19 5 22 13" />
    <path d="M2 13 Q4 18 8 19 Q10 19 12 17" />
    <path d="M22 13 Q20 18 16 19 Q14 19 12 17" />
    <path d="M12 8 L12 17" />
  </svg>
);

export const BackIcon = ({ size = 22, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {/* Spine + lat spread */}
    <path d="M12 3 L12 21" />
    <path d="M5 6 Q8 4 12 5 Q16 4 19 6" />
    <path d="M4 11 Q8 8 12 9 Q16 8 20 11" />
    <path d="M5 16 Q8 13 12 14 Q16 13 19 16" />
  </svg>
);

export const LegsIcon = ({ size = 22, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {/* Two legs with quads taper */}
    <path d="M8 3 L16 3" />
    <path d="M8 3 Q7 9 7 13 Q7 17 6 21" />
    <path d="M16 3 Q17 9 17 13 Q17 17 18 21" />
    <path d="M7 13 Q9 14 11 13" />
    <path d="M17 13 Q15 14 13 13" />
  </svg>
);

export const ShouldersIcon = ({ size = 22, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {/* Wide deltoid arch */}
    <path d="M2 17 Q2 8 12 6 Q22 8 22 17" />
    <path d="M2 17 L5 21" />
    <path d="M22 17 L19 21" />
    <path d="M8 9 Q12 6 16 9" />
  </svg>
);

export const ArmsIcon = ({ size = 22, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {/* Flexed bicep peak */}
    <path d="M4 19 Q3 11 7 8 Q10 5 14 7 Q19 9 20 14 Q20 17 18 19" />
    <path d="M4 19 L18 19" />
    <path d="M10 8 Q12 4 15 6" />
  </svg>
);

export const CoreIcon = ({ size = 22, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {/* Six-pack / torso grid */}
    <rect x="7" y="3" width="10" height="18" rx="3" />
    <path d="M12 3 L12 21" />
    <path d="M7 9 L17 9" />
    <path d="M7 15 L17 15" />
  </svg>
);
