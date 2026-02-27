import { ReactNode } from 'react';

interface CheckboxProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  description?: ReactNode;
}

export const Checkbox = ({ id, label, checked, onChange, disabled, description }: CheckboxProps) => {
  return (
    <label
      htmlFor={id}
      className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 transition ${
        checked ? 'border-brand-600 bg-brand-50' : 'border-slate-300 bg-white'
      } ${disabled ? 'cursor-not-allowed opacity-60' : 'hover:border-brand-600'}`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
        className="mt-1 h-4 w-4 rounded border-slate-400 text-brand-700 focus:ring-brand-600"
      />
      <span className="text-sm text-slate-700">
        <span className="block font-medium">{label}</span>
        {description ? <span className="text-xs text-slate-500">{description}</span> : null}
      </span>
    </label>
  );
};
