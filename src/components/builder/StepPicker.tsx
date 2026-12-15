"use client";

/* eslint-disable @next/next/no-img-element */

type Props = {
  label: string;
  steps: readonly string[];
  icons: string[];
  value: number;
  /** Steps that can't be chosen (Minimal matcha), shown at 35% opacity. */
  disabled?: number[];
  onChange: (v: number) => void;
  note?: string;
};

/** Three icons above a painted slider (matcha intensity, sweetness). */
export default function StepPicker({ label, steps, icons, value, disabled = [], onChange, note }: Props) {
  const min = Math.min(...steps.map((_, i) => i).filter((i) => !disabled.includes(i)));
  return (
    <section className="opt" aria-label={label}>
      <h2 className="opt-h">{label}</h2>
      <div className="steps">
        {steps.map((name, i) => {
          const off = disabled.includes(i);
          const on = value === i;
          return (
            <button
              key={name}
              type="button"
              className={`step${on ? " on" : ""}${off ? " off" : ""}`}
              disabled={off}
              aria-pressed={on}
              onClick={() => onChange(i)}
            >
              <img src={`/img/${icons[i]}.webp`} alt="" />
              <span>{name}</span>
            </button>
          );
        })}
      </div>
      <input
        className="painted-slider"
        type="range"
        min={0}
        max={steps.length - 1}
        step={1}
        value={value}
        aria-label={label}
        aria-valuetext={steps[value]}
        onChange={(e) => onChange(Math.max(min, Number(e.target.value)))}
      />
      {note && <p className="opt-note">{note}</p>}
    </section>
  );
}
