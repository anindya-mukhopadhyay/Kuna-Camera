import React from 'react';

/**
 * Cute AR Filters SVG Overlays for Live Viewfinder
 */
export default function CuteFilterSVGs({ filterId, face, width, height }) {
  if (!filterId || filterId === 'none' || !face || !width || !height) {
    return null;
  }

  // Convert normalized face landmarks to screen pixels
  const px = (norm) => ({
    x: norm.x * width,
    y: norm.y * height
  });

  const forehead = px(face.forehead);
  const nose = px(face.noseTip);
  const eyesCenter = px(face.eyesCenter);
  const leftEye = px(face.leftEye);
  const rightEye = px(face.rightEye);
  const leftCheek = px(face.leftCheek);
  const rightCheek = px(face.rightCheek);
  const mouth = px(face.mouthCenter);

  const faceW = face.faceWidth * width;
  const eyeDist = Math.max(face.eyeDistance * width, 40);
  const rotDeg = (face.angle * 180) / Math.PI;

  return (
    <svg
      className="ar-overlay-svg"
      viewBox={`0 0 ${width} ${height}`}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 12
      }}
    >
      <defs>
        <radialGradient id="pinkBlushGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#fb7185" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="goldCrownGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>

        <linearGradient id="sunglassLens" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e1e24" />
          <stop offset="70%" stopColor="#0f0f12" />
          <stop offset="100%" stopColor="#2a2a35" />
        </linearGradient>

        <linearGradient id="sunglassShine" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
          <stop offset="40%" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 🐶 1. PUPPY DOG FILTER */}
      {filterId === 'dog' && (
        <g>
          {/* Left Dog Ear */}
          <g
            transform={`translate(${forehead.x - faceW * 0.38}, ${forehead.y - faceW * 0.18}) rotate(${rotDeg - 18})`}
          >
            <path
              d={`M 0,0 C -35,-40 -65,10 -50,90 C -40,140 -5,110 5,60 Z`}
              fill="#8d5b32"
              stroke="#5c3818"
              strokeWidth="3"
            />
            <path
              d={`M -8,12 C -28,-18 -48,20 -38,75 C -30,105 -12,85 -5,50 Z`}
              fill="#e29578"
              opacity="0.85"
            />
          </g>

          {/* Right Dog Ear */}
          <g
            transform={`translate(${forehead.x + faceW * 0.38}, ${forehead.y - faceW * 0.18}) rotate(${rotDeg + 18})`}
          >
            <path
              d={`M 0,0 C 35,-40 65,10 50,90 C 40,140 5,110 -5,60 Z`}
              fill="#8d5b32"
              stroke="#5c3818"
              strokeWidth="3"
            />
            <path
              d={`M 8,12 C 28,-18 48,20 38,75 C 30,105 12,85 5,50 Z`}
              fill="#e29578"
              opacity="0.85"
            />
          </g>

          {/* Cute Dog Nose & Snout */}
          <g transform={`translate(${nose.x}, ${nose.y}) rotate(${rotDeg})`}>
            {/* Nose Button */}
            <ellipse
              cx="0"
              cy="0"
              rx={faceW * 0.11}
              ry={faceW * 0.08}
              fill="#18181b"
              stroke="#27272a"
              strokeWidth="2"
            />
            {/* Glossy highlights */}
            <ellipse
              cx={-faceW * 0.03}
              cy={-faceW * 0.025}
              rx={faceW * 0.03}
              ry={faceW * 0.015}
              fill="#ffffff"
              opacity="0.65"
            />
            <ellipse
              cx={faceW * 0.025}
              cy={-faceW * 0.02}
              rx={faceW * 0.015}
              ry={faceW * 0.01}
              fill="#ffffff"
              opacity="0.45"
            />
            {/* Cute nostril dots */}
            <circle cx={-faceW * 0.045} cy={faceW * 0.015} r={faceW * 0.015} fill="#09090b" />
            <circle cx={faceW * 0.045} cy={faceW * 0.015} r={faceW * 0.015} fill="#09090b" />
          </g>

          {/* Cute Pink Dog Tongue */}
          <g transform={`translate(${mouth.x}, ${mouth.y + faceW * 0.04}) rotate(${rotDeg})`}>
            <path
              d={`M ${-faceW * 0.08},0 C ${-faceW * 0.08},${faceW * 0.16} ${faceW * 0.08},${faceW * 0.16} ${faceW * 0.08},0 Z`}
              fill="#fb7185"
              stroke="#e11d48"
              strokeWidth="2"
            />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2={faceW * 0.12}
              stroke="#e11d48"
              strokeWidth="1.5"
            />
          </g>
        </g>
      )}

      {/* 🕶️ 2. COOL SHADES / SUNGLASSES */}
      {filterId === 'sunglasses' && (
        <g transform={`translate(${eyesCenter.x}, ${eyesCenter.y}) rotate(${rotDeg})`}>
          {/* Bridge */}
          <path
            d={`M ${-eyeDist * 0.28},-4 Q 0,-12 ${eyeDist * 0.28},-4`}
            fill="none"
            stroke="#18181b"
            strokeWidth={eyeDist * 0.08}
            strokeLinecap="round"
          />
          <path
            d={`M ${-eyeDist * 0.28},-4 Q 0,-12 ${eyeDist * 0.28},-4`}
            fill="none"
            stroke="#f59e0b"
            strokeWidth={eyeDist * 0.03}
            strokeLinecap="round"
          />

          {/* Left Lens */}
          <g transform={`translate(${-eyeDist * 0.52}, 0)`}>
            <rect
              x={-eyeDist * 0.44}
              y={-eyeDist * 0.3}
              width={eyeDist * 0.88}
              height={eyeDist * 0.65}
              rx={eyeDist * 0.18}
              fill="url(#sunglassLens)"
              stroke="#111827"
              strokeWidth={eyeDist * 0.06}
            />
            {/* White reflection shine line */}
            <path
              d={`M ${-eyeDist * 0.38},${-eyeDist * 0.22} L ${-eyeDist * 0.15},${eyeDist * 0.25}`}
              stroke="#ffffff"
              strokeWidth={eyeDist * 0.06}
              strokeLinecap="round"
              opacity="0.5"
            />
            <path
              d={`M ${-eyeDist * 0.25},${-eyeDist * 0.22} L ${-eyeDist * 0.08},${eyeDist * 0.12}`}
              stroke="#ffffff"
              strokeWidth={eyeDist * 0.03}
              strokeLinecap="round"
              opacity="0.3"
            />
          </g>

          {/* Right Lens */}
          <g transform={`translate(${eyeDist * 0.52}, 0)`}>
            <rect
              x={-eyeDist * 0.44}
              y={-eyeDist * 0.3}
              width={eyeDist * 0.88}
              height={eyeDist * 0.65}
              rx={eyeDist * 0.18}
              fill="url(#sunglassLens)"
              stroke="#111827"
              strokeWidth={eyeDist * 0.06}
            />
            {/* White reflection shine line */}
            <path
              d={`M ${-eyeDist * 0.38},${-eyeDist * 0.22} L ${-eyeDist * 0.15},${eyeDist * 0.25}`}
              stroke="#ffffff"
              strokeWidth={eyeDist * 0.06}
              strokeLinecap="round"
              opacity="0.5"
            />
            <path
              d={`M ${-eyeDist * 0.25},${-eyeDist * 0.22} L ${-eyeDist * 0.08},${eyeDist * 0.12}`}
              stroke="#ffffff"
              strokeWidth={eyeDist * 0.03}
              strokeLinecap="round"
              opacity="0.3"
            />
          </g>
        </g>
      )}

      {/* 🌸 3. FLOWER CROWN */}
      {filterId === 'flowercrown' && (
        <g transform={`translate(${forehead.x}, ${forehead.y - faceW * 0.15}) rotate(${rotDeg})`}>
          {/* Green vine wreath base */}
          <path
            d={`M ${-faceW * 0.52},15 Q 0,-25 ${faceW * 0.52},15`}
            fill="none"
            stroke="#22c55e"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Leaf sprigs */}
          {[-0.45, -0.28, -0.1, 0.1, 0.28, 0.45].map((pos, i) => (
            <ellipse
              key={i}
              cx={faceW * pos}
              cy={Math.sin((pos + 0.5) * Math.PI) * -15 + 4}
              rx={faceW * 0.05}
              ry={faceW * 0.025}
              fill="#16a34a"
              transform={`rotate(${pos * 40}, ${faceW * pos}, ${Math.sin((pos + 0.5) * Math.PI) * -15 + 4})`}
            />
          ))}

          {/* Large Center Rose */}
          <g transform={`translate(0, -18)`}>
            <circle cx="0" cy="0" r={faceW * 0.09} fill="#f43f5e" />
            <circle cx="0" cy="0" r={faceW * 0.065} fill="#fb7185" />
            <circle cx="0" cy="0" r={faceW * 0.04} fill="#ffe4e6" />
          </g>

          {/* Peach Roses */}
          <g transform={`translate(${-faceW * 0.22}, -10)`}>
            <circle cx="0" cy="0" r={faceW * 0.075} fill="#fb923c" />
            <circle cx="0" cy="0" r={faceW * 0.05} fill="#fdba74" />
          </g>
          <g transform={`translate(${faceW * 0.22}, -10)`}>
            <circle cx="0" cy="0" r={faceW * 0.075} fill="#fb923c" />
            <circle cx="0" cy="0" r={faceW * 0.05} fill="#fdba74" />
          </g>

          {/* White Daisies */}
          <g transform={`translate(${-faceW * 0.4}, 0)`}>
            <circle cx="0" cy="0" r={faceW * 0.065} fill="#ffffff" />
            <circle cx="0" cy="0" r={faceW * 0.03} fill="#facc15" />
          </g>
          <g transform={`translate(${faceW * 0.4}, 0)`}>
            <circle cx="0" cy="0" r={faceW * 0.065} fill="#ffffff" />
            <circle cx="0" cy="0" r={faceW * 0.03} fill="#facc15" />
          </g>
        </g>
      )}

      {/* 🐱 4. KAWAII KITTY FILTER */}
      {filterId === 'cat' && (
        <g>
          {/* Left Cat Ear */}
          <g transform={`translate(${forehead.x - faceW * 0.32}, ${forehead.y - faceW * 0.22}) rotate(${rotDeg - 20})`}>
            <polygon
              points={`0,0 -${faceW * 0.24},-${faceW * 0.38} -${faceW * 0.04},-${faceW * 0.42}`}
              fill="#ffffff"
              stroke="#e4e4e7"
              strokeWidth="2.5"
            />
            <polygon
              points={`-${faceW * 0.05},-${faceW * 0.06} -${faceW * 0.2},-${faceW * 0.32} -${faceW * 0.08},-${faceW * 0.34}`}
              fill="#fb7185"
            />
          </g>

          {/* Right Cat Ear */}
          <g transform={`translate(${forehead.x + faceW * 0.32}, ${forehead.y - faceW * 0.22}) rotate(${rotDeg + 20})`}>
            <polygon
              points={`0,0 ${faceW * 0.24},-${faceW * 0.38} ${faceW * 0.04},-${faceW * 0.42}`}
              fill="#ffffff"
              stroke="#e4e4e7"
              strokeWidth="2.5"
            />
            <polygon
              points={`${faceW * 0.05},-${faceW * 0.06} ${faceW * 0.2},-${faceW * 0.32} ${faceW * 0.08},-${faceW * 0.34}`}
              fill="#fb7185"
            />
          </g>

          {/* Cute Pink Heart Cat Nose */}
          <g transform={`translate(${nose.x}, ${nose.y}) rotate(${rotDeg})`}>
            <path
              d={`M 0,${faceW * 0.03} 
                 C ${-faceW * 0.05},0 ${-faceW * 0.05},${-faceW * 0.05} 0,${-faceW * 0.03} 
                 C ${faceW * 0.05},${-faceW * 0.05} ${faceW * 0.05},0 0,${faceW * 0.03} Z`}
              fill="#f43f5e"
            />
          </g>

          {/* Whiskers Left */}
          <g transform={`translate(${leftCheek.x}, ${leftCheek.y}) rotate(${rotDeg})`}>
            <line x1={-faceW * 0.05} y1={-8} x2={-faceW * 0.32} y2={-20} stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />
            <line x1={-faceW * 0.05} y1={0} x2={-faceW * 0.35} y2={0} stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />
            <line x1={-faceW * 0.05} y1={8} x2={-faceW * 0.32} y2={20} stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {/* Whiskers Right */}
          <g transform={`translate(${rightCheek.x}, ${rightCheek.y}) rotate(${rotDeg})`}>
            <line x1={faceW * 0.05} y1={-8} x2={faceW * 0.32} y2={-20} stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />
            <line x1={faceW * 0.05} y1={0} x2={faceW * 0.35} y2={0} stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />
            <line x1={faceW * 0.05} y1={8} x2={faceW * 0.32} y2={20} stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* 🐰 5. FLUFFY BUNNY FILTER */}
      {filterId === 'bunny' && (
        <g>
          {/* Left Bunny Ear */}
          <g transform={`translate(${forehead.x - faceW * 0.22}, ${forehead.y - faceW * 0.16}) rotate(${rotDeg - 8})`}>
            <path
              d={`M 0,0 C -30,-80 -25,-200 0,-240 C 25,-200 30,-80 0,0 Z`}
              fill="#ffffff"
              stroke="#e4e4e7"
              strokeWidth="3"
            />
            <path
              d={`M 0,-20 C -16,-70 -14,-170 0,-200 C 14,-170 16,-70 0,-20 Z`}
              fill="#fb7185"
              opacity="0.8"
            />
          </g>

          {/* Right Bunny Ear */}
          <g transform={`translate(${forehead.x + faceW * 0.22}, ${forehead.y - faceW * 0.16}) rotate(${rotDeg + 8})`}>
            <path
              d={`M 0,0 C -30,-80 -25,-200 0,-240 C 25,-200 30,-80 0,0 Z`}
              fill="#ffffff"
              stroke="#e4e4e7"
              strokeWidth="3"
            />
            <path
              d={`M 0,-20 C -16,-70 -14,-170 0,-200 C 14,-170 16,-70 0,-20 Z`}
              fill="#fb7185"
              opacity="0.8"
            />
          </g>

          {/* Cute Bunny Nose & Cheeks */}
          <g transform={`translate(${nose.x}, ${nose.y}) rotate(${rotDeg})`}>
            <ellipse cx="0" cy="0" rx={faceW * 0.055} ry={faceW * 0.04} fill="#f43f5e" />
            <circle cx={-faceW * 0.015} cy={-faceW * 0.01} r={faceW * 0.012} fill="#ffffff" opacity="0.6" />
          </g>
        </g>
      )}

      {/* 💖 6. HEART BLUSH */}
      {filterId === 'hearts' && (
        <g>
          {/* Left Cheek Blush */}
          <circle
            cx={leftCheek.x}
            cy={leftCheek.y}
            r={faceW * 0.16}
            fill="url(#pinkBlushGrad)"
          />
          {/* Left Cheek Heart Stamp */}
          <g transform={`translate(${leftCheek.x}, ${leftCheek.y}) rotate(${rotDeg - 12}) scale(${faceW * 0.002})`}>
            <path
              d="M 0,-10 A 6,6 0 0,0 -12, -10 Q -12,0 0,12 Q 12,0 12,-10 A 6,6 0 0,0 0,-10 Z"
              fill="#f43f5e"
              opacity="0.85"
            />
          </g>

          {/* Right Cheek Blush */}
          <circle
            cx={rightCheek.x}
            cy={rightCheek.y}
            r={faceW * 0.16}
            fill="url(#pinkBlushGrad)"
          />
          {/* Right Cheek Heart Stamp */}
          <g transform={`translate(${rightCheek.x}, ${rightCheek.y}) rotate(${rotDeg + 12}) scale(${faceW * 0.002})`}>
            <path
              d="M 0,-10 A 6,6 0 0,0 -12, -10 Q -12,0 0,12 Q 12,0 12,-10 A 6,6 0 0,0 0,-10 Z"
              fill="#f43f5e"
              opacity="0.85"
            />
          </g>

          {/* Floating animated hearts above head */}
          {[-0.25, 0, 0.25].map((off, i) => (
            <g
              key={i}
              transform={`translate(${forehead.x + faceW * off}, ${forehead.y - faceW * (0.35 + (i % 2) * 0.1)}) rotate(${rotDeg + (i - 1) * 15}) scale(${faceW * 0.0018})`}
            >
              <path
                d="M 0,-10 A 6,6 0 0,0 -12, -10 Q -12,0 0,12 Q 12,0 12,-10 A 6,6 0 0,0 0,-10 Z"
                fill="#fb7185"
                filter="url(#glowEffect)"
              />
            </g>
          ))}
        </g>
      )}

      {/* 👑 7. ROYAL GOLDEN CROWN */}
      {filterId === 'crown' && (
        <g transform={`translate(${forehead.x}, ${forehead.y - faceW * 0.28}) rotate(${rotDeg})`}>
          {/* 5-Peak Imperial Crown */}
          <path
            d={`M ${-faceW * 0.45},0 
               L ${-faceW * 0.52},${-faceW * 0.35} 
               L ${-faceW * 0.22},${-faceW * 0.18} 
               L 0,${-faceW * 0.48} 
               L ${faceW * 0.22},${-faceW * 0.18} 
               L ${faceW * 0.52},${-faceW * 0.35} 
               L ${faceW * 0.45},0 Z`}
            fill="url(#goldCrownGrad)"
            stroke="#ca8a04"
            strokeWidth="3"
          />

          {/* Base Rim */}
          <rect
            x={-faceW * 0.46}
            y={-faceW * 0.05}
            width={faceW * 0.92}
            height={faceW * 0.1}
            rx={faceW * 0.03}
            fill="#eab308"
            stroke="#a16207"
            strokeWidth="2"
          />

          {/* Gemstones */}
          <circle cx="0" cy={-faceW * 0.48} r={faceW * 0.035} fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
          <circle cx={-faceW * 0.52} cy={-faceW * 0.35} r={faceW * 0.028} fill="#3b82f6" stroke="#fff" strokeWidth="1" />
          <circle cx={faceW * 0.52} cy={-faceW * 0.35} r={faceW * 0.028} fill="#3b82f6" stroke="#fff" strokeWidth="1" />

          {/* Diamond sparkles on rim */}
          {[-0.32, -0.16, 0, 0.16, 0.32].map((gPos, idx) => (
            <circle
              key={idx}
              cx={faceW * gPos}
              cy={0}
              r={faceW * 0.022}
              fill={idx % 2 === 0 ? '#ef4444' : '#10b981'}
              stroke="#ffffff"
              strokeWidth="1"
            />
          ))}
        </g>
      )}

      {/* 🥸 8. GENTLEMAN MUSTACHE & MONOCLE */}
      {filterId === 'mustache' && (
        <g>
          {/* Handlebar Mustache */}
          <g transform={`translate(${nose.x}, ${nose.y + faceW * 0.12}) rotate(${rotDeg})`}>
            <path
              d={`M 0,0 
                 C ${-faceW * 0.15},${-faceW * 0.06} ${-faceW * 0.3},${faceW * 0.04} ${-faceW * 0.38},${-faceW * 0.08}
                 C ${-faceW * 0.35},${faceW * 0.12} ${-faceW * 0.15},${faceW * 0.14} 0,${faceW * 0.06}
                 C ${faceW * 0.15},${faceW * 0.14} ${faceW * 0.35},${faceW * 0.12} ${faceW * 0.38},${-faceW * 0.08}
                 C ${faceW * 0.3},${faceW * 0.04} ${faceW * 0.15},${-faceW * 0.06} 0,0 Z`}
              fill="#27272a"
              stroke="#09090b"
              strokeWidth="2"
            />
          </g>

          {/* Monocle over right eye */}
          <g transform={`translate(${rightEye.x}, ${rightEye.y}) rotate(${rotDeg})`}>
            <circle
              cx="0"
              cy="0"
              r={eyeDist * 0.38}
              fill="rgba(255, 255, 255, 0.15)"
              stroke="#eab308"
              strokeWidth="3"
            />
            {/* Glass reflection */}
            <path
              d={`M ${-eyeDist * 0.2},${-eyeDist * 0.25} L ${eyeDist * 0.15},${eyeDist * 0.2}`}
              stroke="#ffffff"
              strokeWidth="2"
              opacity="0.45"
            />
            {/* Delicate chain hanging down */}
            <path
              d={`M 0,${eyeDist * 0.38} Q ${faceW * 0.1},${eyeDist * 0.75} ${faceW * 0.18},${eyeDist * 1.2}`}
              fill="none"
              stroke="#ca8a04"
              strokeWidth="1.8"
              strokeDasharray="3 3"
            />
          </g>
        </g>
      )}

      {/* 👽 9. CYBER NEON VISOR */}
      {filterId === 'cybervisor' && (
        <g transform={`translate(${eyesCenter.x}, ${eyesCenter.y}) rotate(${rotDeg})`}>
          {/* Main glowing cyberpunk visor band */}
          <polygon
            points={`
              ${-eyeDist * 1.3},${-eyeDist * 0.35} 
              ${eyeDist * 1.3},${-eyeDist * 0.35} 
              ${eyeDist * 1.15},${eyeDist * 0.4} 
              ${-eyeDist * 1.15},${eyeDist * 0.4}
            `}
            fill="rgba(6, 182, 212, 0.4)"
            stroke="#06b6d4"
            strokeWidth="3"
            filter="url(#glowEffect)"
          />
          {/* Neon Magenta HUD Lines */}
          <line
            x1={-eyeDist * 1.1}
            y1="0"
            x2={eyeDist * 1.1}
            y2="0"
            stroke="#ec4899"
            strokeWidth="2"
            strokeDasharray="10 5"
          />
          <text
            x={-eyeDist * 0.9}
            y={eyeDist * 0.25}
            fill="#06b6d4"
            fontSize={eyeDist * 0.16}
            fontFamily="monospace"
            fontWeight="bold"
            letterSpacing="2"
          >
            SYS.TARGET // LOCK [99.8%]
          </text>
        </g>
      )}

      {/* ✨ 10. FAIRY DUST / SPARKLES */}
      {filterId === 'sparkles' && (
        <g>
          {[
            { x: forehead.x - faceW * 0.25, y: forehead.y - faceW * 0.1, s: 1.2 },
            { x: forehead.x + faceW * 0.25, y: forehead.y - faceW * 0.15, s: 0.9 },
            { x: leftCheek.x - faceW * 0.15, y: leftCheek.y, s: 1.1 },
            { x: rightCheek.x + faceW * 0.15, y: rightCheek.y, s: 1.3 },
            { x: nose.x - faceW * 0.1, y: nose.y - faceW * 0.15, s: 0.8 },
            { x: nose.x + faceW * 0.15, y: nose.y + faceW * 0.1, s: 1.0 }
          ].map((sp, idx) => (
            <g
              key={idx}
              transform={`translate(${sp.x}, ${sp.y}) scale(${sp.s * (faceW * 0.003)})`}
              filter="url(#glowEffect)"
            >
              <polygon
                points="0,-12 3,-3 12,0 3,3 0,12 -3,3 -12,0 -3,-3"
                fill="#fde047"
                stroke="#f59e0b"
                strokeWidth="1"
              />
              <circle cx="0" cy="0" r="2" fill="#ffffff" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
