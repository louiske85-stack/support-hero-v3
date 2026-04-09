import React from "react";

const gradientMap = {
  Emmi: "radial-gradient(circle at 30% 30%, rgba(253,164,175,1) 0%, rgba(251,113,133,0.9) 35%, rgba(245,158,11,0.85) 70%, rgba(253,186,116,0.9) 100%)",
  Lisa: "radial-gradient(circle at 30% 30%, rgba(125,211,252,1) 0%, rgba(56,189,248,0.9) 40%, rgba(129,140,248,0.85) 75%, rgba(99,102,241,0.9) 100%)",
  Lotte: "radial-gradient(circle at 30% 30%, rgba(110,231,183,1) 0%, rgba(16,185,129,0.9) 45%, rgba(45,212,191,0.85) 80%, rgba(20,184,166,0.9) 100%)",
  Sophia: "radial-gradient(circle at 30% 30%, rgba(196,181,253,1) 0%, rgba(167,139,250,0.9) 45%, rgba(232,121,249,0.85) 80%, rgba(217,70,239,0.9) 100%)",
  Simon: "radial-gradient(circle at 30% 30%, rgba(165,243,252,1) 0%, rgba(34,211,238,0.9) 45%, rgba(59,130,246,0.85) 80%, rgba(37,99,235,0.9) 100%)",
};

export default function GradientAvatar({ name = "Lisa", size = 32, customGradient }) {
  const bg = customGradient || gradientMap[name] || gradientMap.Lisa;
  return (
    <div
      aria-label={name}
      className="rounded-full ring-1 ring-slate-200/70 shadow-sm"
      style={{ width: size, height: size, backgroundImage: bg }}
    />
  );
}