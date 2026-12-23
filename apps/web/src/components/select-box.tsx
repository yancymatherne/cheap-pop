import { cn } from "cn";

/**
 * A choice from a list, in a box that looks like the site's cards: a native select, so a phone
 * shows its own picker. `lead` goes before the chosen option, such as a player's color dot.
 */
export function SelectBox<Value extends string>({
  label,
  value,
  options,
  onChoose,
  lead,
  className,
  style,
}: {
  /** Names the choice for screen readers. */
  label: string;
  value: Value;
  options: readonly { value: Value; label: string }[];
  onChoose: (value: Value) => void;
  lead?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <label
      className={cn(
        "relative flex min-w-0 items-center gap-2 rounded-xl border bg-card px-3 py-2.5 focus-within:outline-2 focus-within:outline-ring",
        className,
      )}
      style={style}
    >
      {lead}
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => {
          const chosen = options.find((option) => option.value === event.target.value);
          if (chosen) onChoose(chosen.value);
        }}
        className="min-w-0 flex-1 appearance-none truncate bg-transparent font-semibold outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span aria-hidden="true" className="text-muted-foreground">
        ▾
      </span>
    </label>
  );
}
