import React from "react";

interface CityLandmarkIconProps {
  code: string;
  selected?: boolean;
}

export default function CityLandmarkIcon({
  code,
  selected = false,
}: CityLandmarkIconProps) {
  const stroke = selected ? "#245C38" : "#5F6B59";
  const accent = selected ? "#76C94B" : "#D6C58D";
  const fillSoft = selected ? "#E5F0DF" : "#F7E7A8";

  switch (code) {
    // A: Hyderabad — Charminar
    case "A":
      return (
        <svg viewBox="0 0 64 48" className="h-11 w-14" fill="none" aria-hidden="true">
          <rect x="14" y="18" width="36" height="24" rx="2" fill={fillSoft} fillOpacity="0.45" stroke={stroke} strokeWidth="1.6" />
          {/* Left & Right Minarets */}
          <rect x="12" y="10" width="5" height="32" rx="1.5" fill="#FFF9EF" stroke={stroke} strokeWidth="1.6" />
          <path d="M12 10 L14.5 5 L17 10 Z" fill={accent} stroke={stroke} strokeWidth="1.4" />
          <rect x="47" y="10" width="5" height="32" rx="1.5" fill="#FFF9EF" stroke={stroke} strokeWidth="1.6" />
          <path d="M47 10 L49.5 5 L52 10 Z" fill={accent} stroke={stroke} strokeWidth="1.4" />
          {/* Center Arch */}
          <path d="M26 42 V29 A6 6 0 0 1 38 29 V42" fill="#FFFFFF" stroke={stroke} strokeWidth="1.6" />
          {/* Upper Balcony */}
          <line x1="17" y1="22" x2="47" y2="22" stroke={stroke} strokeWidth="1.5" />
          <path d="M22 18 V14 H42 V18" stroke={stroke} strokeWidth="1.4" />
          <line x1="8" y1="42" x2="56" y2="42" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    // B: Bengaluru — Vidhana Soudha
    case "B":
      return (
        <svg viewBox="0 0 64 48" className="h-11 w-14" fill="none" aria-hidden="true">
          <rect x="10" y="24" width="44" height="18" rx="1.5" fill={fillSoft} fillOpacity="0.45" stroke={stroke} strokeWidth="1.6" />
          <rect x="22" y="18" width="20" height="24" fill="#FFF9EF" stroke={stroke} strokeWidth="1.6" />
          <path d="M24 18 C24 10, 40 10, 40 18 Z" fill={accent} stroke={stroke} strokeWidth="1.6" />
          <line x1="32" y1="7" x2="32" y2="11" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M12 24 C12 20, 18 20, 18 24 Z" fill={accent} fillOpacity="0.7" stroke={stroke} strokeWidth="1.3" />
          <path d="M46 24 C46 20, 52 20, 52 24 Z" fill={accent} fillOpacity="0.7" stroke={stroke} strokeWidth="1.3" />
          <line x1="26" y1="25" x2="26" y2="42" stroke={stroke} strokeWidth="1.3" />
          <line x1="32" y1="25" x2="32" y2="42" stroke={stroke} strokeWidth="1.3" />
          <line x1="38" y1="25" x2="38" y2="42" stroke={stroke} strokeWidth="1.3" />
          <line x1="7" y1="42" x2="57" y2="42" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    // C: Mumbai — Gateway of India
    case "C":
      return (
        <svg viewBox="0 0 64 48" className="h-11 w-14" fill="none" aria-hidden="true">
          <rect x="14" y="17" width="36" height="25" rx="1.5" fill={fillSoft} fillOpacity="0.5" stroke={stroke} strokeWidth="1.6" />
          <path d="M25 42 V28 A7 7 0 0 1 39 28 V42" fill="#FFFFFF" stroke={stroke} strokeWidth="1.6" />
          <path d="M17 42 V33 A3 3 0 0 1 23 33 V42" fill="#FFFFFF" stroke={stroke} strokeWidth="1.3" />
          <path d="M41 42 V33 A3 3 0 0 1 47 33 V42" fill="#FFFFFF" stroke={stroke} strokeWidth="1.3" />
          <path d="M26 17 C26 11, 38 11, 38 17 Z" fill={accent} stroke={stroke} strokeWidth="1.5" />
          <path d="M13 17 L16 11 L19 17 Z" fill={accent} stroke={stroke} strokeWidth="1.3" />
          <path d="M45 17 L48 11 L51 17 Z" fill={accent} stroke={stroke} strokeWidth="1.3" />
          <line x1="8" y1="42" x2="56" y2="42" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    // D: Delhi NCR — India Gate
    case "D":
      return (
        <svg viewBox="0 0 64 48" className="h-11 w-14" fill="none" aria-hidden="true">
          <rect x="17" y="13" width="30" height="29" rx="1" fill={fillSoft} fillOpacity="0.5" stroke={stroke} strokeWidth="1.6" />
          <rect x="14" y="10" width="36" height="4" rx="1" fill={accent} stroke={stroke} strokeWidth="1.5" />
          <path d="M25 42 V26 A7 7 0 0 1 39 26 V42" fill="#FFFFFF" stroke={stroke} strokeWidth="1.6" />
          <line x1="17" y1="20" x2="47" y2="20" stroke={stroke} strokeWidth="1.3" />
          <line x1="10" y1="42" x2="54" y2="42" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    // E: Chennai — Marina Lighthouse
    case "E":
      return (
        <svg viewBox="0 0 64 48" className="h-11 w-14" fill="none" aria-hidden="true">
          <path d="M27 42 L29 18 H35 L37 42 Z" fill={fillSoft} fillOpacity="0.6" stroke={stroke} strokeWidth="1.6" />
          <rect x="27" y="14" width="10" height="4" rx="1" fill={accent} stroke={stroke} strokeWidth="1.4" />
          <path d="M28 14 L32 8 L36 14 Z" fill={accent} stroke={stroke} strokeWidth="1.4" />
          {/* Light beams */}
          <line x1="23" y1="11" x2="17" y2="9" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="41" y1="11" x2="47" y2="9" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="23" y1="15" x2="16" y2="16" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="41" y1="15" x2="48" y2="16" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
          {/* Coastal waves */}
          <path d="M12 42 Q20 39 28 42 T44 42 T54 42" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    // F: Kolkata — Howrah Bridge
    case "F":
      return (
        <svg viewBox="0 0 64 48" className="h-11 w-14" fill="none" aria-hidden="true">
          {/* Towers */}
          <path d="M16 40 L20 14 L24 40" stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M40 40 L44 14 L48 40" stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
          {/* Cantilever truss */}
          <path d="M8 33 L20 14 L32 23 L44 14 L56 33" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="26" y1="19" x2="26" y2="33" stroke={accent} strokeWidth="1.4" />
          <line x1="32" y1="23" x2="32" y2="33" stroke={accent} strokeWidth="1.4" />
          <line x1="38" y1="19" x2="38" y2="33" stroke={accent} strokeWidth="1.4" />
          {/* Road deck & river */}
          <line x1="6" y1="33" x2="58" y2="33" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M10 41 Q20 38 30 41 T54 41" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    // G: Pune — Shaniwar Wada Fort Gate
    case "G":
      return (
        <svg viewBox="0 0 64 48" className="h-11 w-14" fill="none" aria-hidden="true">
          <rect x="13" y="20" width="38" height="22" rx="1" fill={fillSoft} fillOpacity="0.5" stroke={stroke} strokeWidth="1.6" />
          {/* Battlements */}
          <path d="M13 20 V15 H18 V20 H23 V15 H28 V20 H36 V15 H41 V20 H46 V15 H51 V20" fill={accent} fillOpacity="0.65" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
          {/* Fort gate arch */}
          <path d="M26 42 V29 Q32 23 38 29 V42" fill="#FFFFFF" stroke={stroke} strokeWidth="1.6" />
          <line x1="32" y1="25" x2="32" y2="42" stroke={stroke} strokeWidth="1.2" />
          <line x1="8" y1="42" x2="56" y2="42" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    // H: Ahmedabad — Sidi Saiyyed Lattice / Heritage Dome
    case "H":
    default:
      return (
        <svg viewBox="0 0 64 48" className="h-11 w-14" fill="none" aria-hidden="true">
          <rect x="14" y="20" width="36" height="22" rx="2" fill={fillSoft} fillOpacity="0.5" stroke={stroke} strokeWidth="1.6" />
          <path d="M22 20 C22 12, 42 12, 42 20 Z" fill={accent} stroke={stroke} strokeWidth="1.5" />
          <path d="M14 20 C14 15, 20 15, 20 20 Z" fill={accent} fillOpacity="0.7" stroke={stroke} strokeWidth="1.3" />
          <path d="M44 20 C44 15, 50 15, 50 20 Z" fill={accent} fillOpacity="0.7" stroke={stroke} strokeWidth="1.3" />
          {/* Lattice tree-of-life arch */}
          <path d="M24 42 V30 A8 8 0 0 1 40 30 V42" fill="#FFFFFF" stroke={stroke} strokeWidth="1.5" />
          <path d="M32 41 V27 M32 33 C28 31, 27 28, 28 26 M32 33 C36 31, 37 28, 36 26" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="9" y1="42" x2="55" y2="42" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
}
