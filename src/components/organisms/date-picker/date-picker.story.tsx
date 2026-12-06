import { useState } from "react";
import DatePicker, { Calendar } from "./index";

export default {
  title: "Organisms/Date Picker",
  component: DatePicker,
  args: { "aria-label": "Date", locale: "en-US", weekStartsOn: 1, size: "md", clearable: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    weekStartsOn: { control: { type: "number", min: 0, max: 6 } },
    locale: { control: "inline-radio", options: ["en-US", "en-GB", "es-ES", "de-DE"] },
  },
};

export const Playground = {};

const stack = { display: "flex", flexDirection: "column" as const, gap: "var(--space-4)", alignItems: "flex-start" };

export const Controlled = () => {
  const [date, setDate] = useState<Date | null>(new Date());
  return (
    <div style={stack}>
      <DatePicker aria-label="Check-in date" value={date} onChange={setDate} clearable />
      <span>Selected: {date ? date.toDateString() : "none"}</span>
    </div>
  );
};

export const MinMaxAndDisabledDates = () => {
  const today = new Date();
  const min = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const max = new Date(today.getFullYear(), today.getMonth() + 2, today.getDate());
  return (
    <DatePicker
      aria-label="Date (no weekends, next two months)"
      min={min}
      max={max}
      isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6}
    />
  );
};

export const Locales = () => (
  <div style={stack}>
    <DatePicker aria-label="US date" locale="en-US" weekStartsOn={0} defaultValue={new Date()} />
    <DatePicker aria-label="Spanish date" locale="es-ES" defaultValue={new Date()} />
    <DatePicker aria-label="German date" locale="de-DE" defaultValue={new Date()} />
  </div>
);

export const CustomFormat = () => (
  <DatePicker
    aria-label="Date"
    defaultValue={new Date()}
    format={(d, locale) => new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(d)}
  />
);

export const States = () => (
  <div style={stack}>
    <DatePicker aria-label="Small" size="sm" />
    <DatePicker aria-label="Large" size="lg" />
    <DatePicker aria-label="Invalid" invalid />
    <DatePicker aria-label="Disabled" disabled defaultValue={new Date()} />
    <div style={{ width: 320 }}>
      <DatePicker aria-label="Full width" fullWidth clearable defaultValue={new Date()} />
    </div>
  </div>
);

export const StandaloneCalendar = () => {
  const [date, setDate] = useState<Date | null>(null);
  return (
    <div style={stack}>
      <Calendar value={date} onChange={setDate} />
      <span>Selected: {date ? date.toDateString() : "none"}</span>
    </div>
  );
};

/** Rendered already open, to review the calendar popup. */
export const Open = { args: { defaultOpen: true, defaultValue: new Date(2026, 11, 6) } };
