import React from 'react';

/**
 * YamYam Logotype — NWYR25 inspired
 * 
 * Pure CSS/HTML approach using real Inter Black font.
 * Two rows: YAM / YAM with oversized rotated "A" spanning both rows.
 * The "A" is split vertically — left half black, right half white with outline.
 * 
 * No SVG polygon hacks — just real typography.
 */
export const YamYamLogo = ({ variant = 'stacked', className = '', size = 'default' }) => {
  const scales = {
    small: 0.55,
    default: 0.75,
    large: 1,
    hero: 1.4,
  };

  const scale = scales[size] || scales.default;

  if (variant === 'single') {
    return <SingleLetterMark className={className} scale={scale} />;
  }

  if (variant === 'inline') {
    return <InlineWordmark className={className} scale={scale} />;
  }

  // Base dimensions at scale=1: ~260px wide, ~180px tall
  const w = Math.round(260 * scale);
  const h = Math.round(180 * scale);
  const fontSize = Math.round(78 * scale);
  const bigA = Math.round(210 * scale);
  const lineHeight = Math.round(82 * scale);

  return (
    <div
      className={`relative overflow-visible select-none ${className}`}
      style={{ width: w, height: h }}
      role="img"
      aria-label="YamYam"
    >
      {/* Row 1: Y _ M */}
      <div
        className="absolute flex justify-between items-baseline"
        style={{
          top: 0,
          left: 0,
          right: 0,
          fontFamily: "'Inter', sans-serif",
          fontWeight: 900,
          fontSize: fontSize,
          lineHeight: 1,
          color: 'black',
          letterSpacing: '-0.03em',
        }}
      >
        <span>Y</span>
        <span style={{ marginRight: Math.round(8 * scale) }}>M</span>
      </div>

      {/* Row 2: Y _ M */}
      <div
        className="absolute flex justify-between items-baseline"
        style={{
          top: lineHeight,
          left: 0,
          right: 0,
          fontFamily: "'Inter', sans-serif",
          fontWeight: 900,
          fontSize: fontSize,
          lineHeight: 1,
          color: 'black',
          letterSpacing: '-0.03em',
        }}
      >
        <span>Y</span>
        <span style={{ marginRight: Math.round(8 * scale) }}>M</span>
      </div>

      {/* THE BIG "A" — SVG for proper paint-order stroke control */}
      <svg
        className="absolute"
        style={{
          top: '50%',
          left: '50%',
          transform: `translate(-50%, -50%) rotate(-14deg)`,
          zIndex: 2,
          pointerEvents: 'none',
          overflow: 'visible',
        }}
        width={Math.round(bigA * 0.75)}
        height={Math.round(bigA * 1.1)}
        viewBox="0 0 150 220"
      >
        <defs>
          <clipPath id="yy-left">
            <rect x="0" y="0" width="75" height="220" />
          </clipPath>
          <clipPath id="yy-right">
            <rect x="75" y="0" width="75" height="220" />
          </clipPath>
        </defs>
        {/* Left half: solid black */}
        <text
          x="75"
          y="185"
          textAnchor="middle"
          fontFamily="'Inter', sans-serif"
          fontWeight="900"
          fontSize="220"
          fill="black"
          clipPath="url(#yy-left)"
        >
          A
        </text>
        {/* Right half: white fill, black stroke, paint-order ensures stroke behind fill */}
        <text
          x="75"
          y="185"
          textAnchor="middle"
          fontFamily="'Inter', sans-serif"
          fontWeight="900"
          fontSize="220"
          fill="white"
          stroke="black"
          strokeWidth="4"
          paintOrder="stroke"
          clipPath="url(#yy-right)"
        >
          A
        </text>
      </svg>
    </div>
  );
};

/**
 * Single letter mark — just the split A
 */
const SingleLetterMark = ({ className = '', scale = 0.75 }) => {
  const size = Math.round(80 * scale);
  const fontSize = Math.round(80 * scale);

  return (
    <div
      className={`relative overflow-visible select-none ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label="YamYam"
    >
      {/* Left half: black */}
      <div
        className="absolute"
        style={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%) rotate(-12deg)',
          fontFamily: "'Inter', sans-serif",
          fontWeight: 900,
          fontSize: fontSize,
          lineHeight: 1,
          color: 'black',
          clipPath: 'inset(0 50% 0 0)',
          WebkitClipPath: 'inset(0 50% 0 0)',
        }}
      >
        A
      </div>

      {/* Right half: white + stroke */}
      <div
        className="absolute"
        style={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%) rotate(-12deg)',
          fontFamily: "'Inter', sans-serif",
          fontWeight: 900,
          fontSize: fontSize,
          lineHeight: 1,
          color: 'white',
          WebkitTextStroke: `${Math.max(1, 1.5 * scale)}px black`,
          clipPath: 'inset(0 0 0 50%)',
          WebkitClipPath: 'inset(0 0 0 50%)',
        }}
      >
        A
      </div>
    </div>
  );
};

/**
 * Inline wordmark — "Y△M Y△M" in one row
 * Split-A mark inline with text, compact header-friendly
 */
const InlineWordmark = ({ className = '', scale = 0.75 }) => {
  const h = Math.round(40 * scale);
  const fontSize = Math.round(28 * scale);
  const markSize = Math.round(36 * scale);
  const gap = Math.round(-1 * scale);
  const wordGap = Math.round(6 * scale);
  const strokeW = Math.max(1.5, Math.round(2 * scale));

  const letterStyle = {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 900,
    fontSize: fontSize,
    lineHeight: 1,
    color: 'black',
    letterSpacing: '-0.03em',
  };

  const SplitA = () => (
    <svg
      width={markSize}
      height={markSize}
      viewBox="0 0 44 48"
      style={{ display: 'inline-block', verticalAlign: 'middle', margin: `0 ${gap}px`, overflow: 'visible' }}
    >
      <defs>
        <clipPath id="yy-il">
          <rect x="0" y="0" width="22" height="48" />
        </clipPath>
        <clipPath id="yy-ir">
          <rect x="22" y="0" width="22" height="48" />
        </clipPath>
      </defs>
      <text
        x="22" y="40" textAnchor="middle"
        fontFamily="'Inter', sans-serif" fontWeight="900" fontSize="48"
        fill="black" clipPath="url(#yy-il)"
        transform="rotate(-12, 22, 24)"
      >A</text>
      <text
        x="22" y="40" textAnchor="middle"
        fontFamily="'Inter', sans-serif" fontWeight="900" fontSize="48"
        fill="white" stroke="black" strokeWidth={strokeW} paintOrder="stroke"
        clipPath="url(#yy-ir)"
        transform="rotate(-12, 22, 24)"
      >A</text>
    </svg>
  );

  return (
    <div
      className={`flex items-center select-none ${className}`}
      style={{ height: h }}
      role="img"
      aria-label="YamYam"
    >
      <span style={letterStyle}>Y</span>
      <SplitA />
      <span style={letterStyle}>M</span>
      <div style={{ width: wordGap }} />
      <span style={letterStyle}>Y</span>
      <SplitA />
      <span style={letterStyle}>M</span>
    </div>
  );
};

export default YamYamLogo;
