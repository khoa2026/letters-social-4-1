const TONES = ["emerald", "terracotta", "ochre", "plum", "teal", "espresso"];

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  const lastTwo = parts.slice(-2);
  return (lastTwo[0][0] + lastTwo[1][0]).toUpperCase();
}

function getToneFromName(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % TONES.length;
  }
  return TONES[Math.abs(hash) % TONES.length];
}

function Avatar({ name, tone, size = "md" }) {
  const resolvedTone = tone || getToneFromName(name);
  const sizeClass =
    size === "sm" ? "avatar-sm" : size === "lg" ? "avatar-lg" : "";

  return (
    <div
      className={`avatar avatar-${resolvedTone} ${sizeClass}`.trim()}
      aria-hidden="true"
      title={name}
    >
      {getInitials(name)}
    </div>
  );
}

export default Avatar;
