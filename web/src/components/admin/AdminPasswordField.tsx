"use client";

import { useId, useState } from "react";
import { IconEye, IconEyeOff } from "./AdminIcons";

type Props = {
  id?: string;
  name?: string;
  label: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  minLength?: number;
  placeholder?: string;
  disabled?: boolean;
};

export function AdminPasswordField({
  id: idProp,
  name = "password",
  label,
  autoComplete,
  value,
  onChange,
  required,
  minLength,
  placeholder,
  disabled,
}: Props) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [visible, setVisible] = useState(false);

  return (
    <div className="admin-field">
      <label className="admin-label" htmlFor={id}>
        {label}
      </label>
      <div className="admin-input-wrap">
        <input
          id={id}
          name={name}
          className="admin-input admin-input--lg admin-input--with-icon"
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          minLength={minLength}
          placeholder={placeholder}
          disabled={disabled}
        />
        <button
          type="button"
          className="admin-input-icon-btn"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "הסתר סיסמה" : "הצג סיסמה"}
          aria-pressed={visible}
          disabled={disabled}
          tabIndex={disabled ? -1 : 0}
        >
          {visible ? <IconEyeOff /> : <IconEye />}
        </button>
      </div>
    </div>
  );
}