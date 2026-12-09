interface VaidrikMarkProps {
  className?: string;
  inverted?: boolean;
}

export function VaidrikMark({ className = "h-8 w-8", inverted = false }: VaidrikMarkProps) {
  const shieldFill = inverted ? "#FFFFFF" : "#060A3D";
  const letterFill = inverted ? "#060A3D" : "#FFFFFF";

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10 10.5 C18 7.8 25 6.8 32 6.8 C39 6.8 46 7.8 54 10.5 V31.2 C54 44.8 44.5 53.8 32 58.8 C19.5 53.8 10 44.8 10 31.2 Z"
        fill={shieldFill}
      />
      <path
        d="M13.5 13.4 C20.4 11.1 26.2 10.3 32 10.3 C37.8 10.3 43.6 11.1 50.5 13.4 V31.0 C50.5 42.4 42.4 50.3 32 54.8 C21.6 50.3 13.5 42.4 13.5 31.0 Z"
        fill="none"
        stroke="#FF6E00"
        strokeWidth="1.35"
      />
      <rect x="30.25" y="13.8" width="3.5" height="8.8" rx="0.5" fill="#FF6E00" />
      <rect x="27.6" y="16.45" width="8.8" height="3.5" rx="0.5" fill="#FF6E00" />
      <path
        d="M17.4 24.4 H27.2 V25.7 Q25.0 25.8 25.6 27.4 L32.4 43.4 L39.2 27.4 Q39.8 25.8 37.6 25.7 V24.4 H46.4 V25.7 Q43.8 25.9 43.0 27.6 L32.9 48.8 H31.0 L20.4 27.4 Q19.7 25.8 17.4 25.7 Z"
        fill={letterFill}
      />
    </svg>
  );
}

export { VaidrikMark as BatchProofMark };
