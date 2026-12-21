export default function Waves() {
  return (
    <svg
      className="waves"
      viewBox="0 0 1600 750"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="glow">
          <stop stopColor="#005fff" />
          <stop offset=".32" stopColor="#367aff" stopOpacity=".18" />
          <stop offset=".6" stopColor="#1dcfff" />
          <stop offset="1" stopColor="#14f5bd" />
        </linearGradient>
      </defs>
      <g stroke="url(#glow)" fill="none">
        {Array.from({ length: 44 }, (_, i) => (
          <path
            key={i}
            opacity={i % 15 === 0 ? 0.76 : 0.28}
            strokeWidth={i % 15 === 0 ? 1.7 : 0.65}
            d={`M-20 ${530 + i * 6} C380 ${820 - i * 5} 604 ${760 + i * 3} 932 ${548 + i * 2} S1330 ${720 - i * 10} 1640 ${240 + i * 7}`}
          />
        ))}
      </g>
      {Array.from({ length: 128 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 183.28) % 1600}
          cy={(i * i * 27.61) % 740}
          fill={i % 2 ? "#9ffeff" : "#69adff"}
          opacity={0.2 + (i % 6) * 0.1}
          r={0.5 + (i % 5) * 0.28}
        />
      ))}
    </svg>
  );
}
