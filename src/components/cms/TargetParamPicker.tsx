import { ScreenId } from '../../types';
import { useStore } from '../../context/StoreContext';

interface TargetParamPickerProps {
  targetScreen: ScreenId | undefined;
  value: string;
  onChange: (value: string | undefined) => void;
  className?: string;
}

const REGION_OPTIONS = ['Europe', 'Middle East', 'Asia', 'Caucasus', 'Cruises', 'Family', 'Honeymoon', 'Adventure', 'City Break', 'Luxury', 'Winter'];

export function TargetParamPicker({ targetScreen, value, onChange, className = '' }: TargetParamPickerProps) {
  const { state } = useStore();

  const baseClass = `w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg ${className}`;

  if (targetScreen === 'package-detail') {
    return (
      <select value={value} onChange={(e) => onChange(e.target.value || undefined)} className={baseClass}>
        <option value="">Select package...</option>
        {state.packages.map((p) => (
          <option key={p.id} value={p.slug}>
            {p.title} ({p.status})
          </option>
        ))}
      </select>
    );
  }

  if (targetScreen === 'destination') {
    return (
      <select value={value} onChange={(e) => onChange(e.target.value || undefined)} className={baseClass}>
        <option value="">Select destination...</option>
        {state.destinations.map((d) => (
          <option key={d.id} value={d.slug}>
            {d.name}, {d.country} ({d.status})
          </option>
        ))}
      </select>
    );
  }

  if (targetScreen === 'service') {
    return (
      <select value={value} onChange={(e) => onChange(e.target.value || undefined)} className={baseClass}>
        <option value="">Select service...</option>
        {state.services.map((s) => (
          <option key={s.id} value={s.slug}>
            {s.name} ({s.slug})
          </option>
        ))}
      </select>
    );
  }

  if (targetScreen === 'packages') {
    return (
      <select value={value} onChange={(e) => onChange(e.target.value || undefined)} className={baseClass}>
        <option value="">All Packages (no filter)</option>
        {REGION_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>
            Filter: {opt}
          </option>
        ))}
      </select>
    );
  }

  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value || undefined)}
      placeholder="Optional param"
      className={baseClass}
    />
  );
}
