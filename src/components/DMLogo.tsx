import React from "react";

interface DMLogoProps {
  size?: number;
  className?: string;
  glow?: boolean;
  showText?: boolean;
}

export const DMLogo: React.FC<DMLogoProps> = ({
  size = 40,
  className = "",
  glow = true,
  showText = false
}) => {
  return (
    <svg
      id="dm-master-logo"
      width={size}
      height={size}
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
      referrerPolicy="no-referrer"
    >
      <defs>
        {/* Glow Filters */}
        <filter id="neon-glow-pink" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        
        <filter id="neon-glow-blue" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Brand Gradients */}
        <linearGradient id="neonGradientBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ec4899" /> {/* Pink */}
          <stop offset="50%" stopColor="#a855f7" /> {/* Purple */}
          <stop offset="100%" stopColor="#06b6d4" /> {/* Ice Blue */}
        </linearGradient>

        <linearGradient id="pinkGlowGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ff007f" />
          <stop offset="100%" stopColor="#7928ca" />
        </linearGradient>

        <linearGradient id="blueGlowGradient" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#00f2fe" />
          <stop offset="100%" stopColor="#4facfe" />
        </linearGradient>
      </defs>

      {/* Main squircle background matching the image */}
      <rect
        id="logo-bg-rect"
        x="6"
        y="6"
        width="388"
        height="388"
        rx="92"
        fill="#050505"
        stroke="url(#neonGradientBorder)"
        strokeWidth="1.5"
      />

      {/* Outer glowing squircle border overlays (to simulate the vivid neon edges) */}
      {glow && (
        <>
          {/* Top-Left Pink Glow */}
          <path
            d="M 120 6 L 98 6 A 92 92 0 0 0 6 98 L 6 220"
            stroke="url(#pinkGlowGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.5"
            filter="url(#neon-glow-pink)"
          />
          <path
            d="M 120 6 L 98 6 A 92 92 0 0 0 6 98 L 6 220"
            stroke="#ff007f"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Bottom-Right Blue Glow */}
          <path
            d="M 280 394 L 302 394 A 92 92 0 0 0 394 302 L 394 180"
            stroke="url(#blueGlowGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.5"
            filter="url(#neon-glow-blue)"
          />
          <path
            d="M 280 394 L 302 394 A 92 92 0 0 0 394 302 L 394 180"
            stroke="#00f2fe"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Concentric Split Neon Circles */}
      <g id="concentric-rings" opacity="0.85">
        {/* Left inner circle arch (Pink) */}
        <path
          d="M 110 135 A 110 110 0 1 0 110 265"
          stroke="url(#pinkGlowGradient)"
          strokeWidth="4"
          strokeLinecap="round"
          filter={glow ? "url(#neon-glow-pink)" : undefined}
        />
        {/* Right inner circle arch (Blue) */}
        <path
          d="M 290 135 A 110 110 0 0 1 270 290"
          stroke="url(#blueGlowGradient)"
          strokeWidth="4"
          strokeLinecap="round"
          filter={glow ? "url(#neon-glow-blue)" : undefined}
        />

        {/* Outer concentric thin circles */}
        <path
          d="M 140 85 A 135 135 0 0 0 70 215"
          stroke="#ff007f"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M 330 185 A 135 135 0 0 1 240 325"
          stroke="#00f2fe"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>

      {/* Stylized Modern "DM" Letters Geometry */}
      <g id="letters-mark">
        {/* Stylized Double Stroke 'D' */}
        {/* Outer D boundary */}
        <path
          d="M 128 125 L 210 125 C 235 125 245 145 245 170 L 245 210 C 245 235 235 255 210 255 L 128 255 Z"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {/* Inner D detail strip */}
        <path
          d="M 152 153 L 200 153 C 215 153 221 163 221 175 L 221 205 C 221 217 215 227 200 227 L 152 227"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Double-stroke geometric 'M' overlay - matches styling in the image */}
        {/* Offset group to correctly overlap with D right side */}
        <g transform="translate(48, 12)">
          {/* Main outer silhouette M */}
          <path
            d="M 130 240 L 130 115 L 180 175 L 230 115 L 230 240"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Parallel inner detail line M */}
          <path
            d="M 148 230 L 148 142 L 180 185 L 212 142 L 212 230"
            stroke="#121212"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>

      {/* Sub-text Designation wording matching original brand */}
      {showText && (
        <text
          x="200"
          y="320"
          fill="#FFFFFF"
          fontFamily="sans-serif"
          fontSize="17.5"
          fontWeight="800"
          textAnchor="middle"
          letterSpacing="0.4"
          opacity="0.95"
        >
          DesignMastery_Lab
        </text>
      )}
    </svg>
  );
};
