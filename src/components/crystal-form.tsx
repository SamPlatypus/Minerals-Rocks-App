import { crystalFormFor } from "@/fieldkit/crystal-form";

/**
 * Line drawing for a crystal system. Unknown names, rocks, and amorphous
 * material get a short note and do not block the result.
 */
export function CrystalForm({ system }: { system: string }) {
  const faces = crystalFormFor(system);
  if (!faces) {
    return <p className="text-sm leading-relaxed text-muted">No crystal form.</p>;
  }
  return (
    <svg
      viewBox="0 0 88 72"
      role="img"
      aria-label={`${system} crystal form`}
      className="h-16 w-20 text-primary"
    >
      {faces.map((d) => (
        <path
          key={d}
          d={d}
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
