import { Button, Entry } from "shared/ui";
import type { EntryProps } from "shared/ui/entry/Entry.types";
import { countries } from "../constants/countries";
import s from "./CountrySelector.module.scss"

const CountrySelector: React.FC<EntryProps> = ({
  id,
  name,
  label,
  className = "",
  value,
  error,
  touched,
  placeholder,
  required = false,
  disabled = false,
  autoComplete,
  checked,
  onChange,
  onBlur,
  onFocus,
}) => {

  return (
    <div className={s.selector}>
      <Entry
        id={id}
        className={className}
        name={name}
        placeholder={placeholder}
        disabled={disabled}
        checked={checked}
        label={label}
        type="select"
        autoComplete={autoComplete}
        options={countries}
        value={value}
        error={error}
        touched={touched}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        required={required}
      />
      <Button size='size-1' >
        Определить
      </Button>
    </div>

  )
}

export default CountrySelector