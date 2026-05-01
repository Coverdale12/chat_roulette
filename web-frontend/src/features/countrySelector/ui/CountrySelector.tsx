import { Button, Entry } from "shared/ui";
import type { EntryProps } from "shared/ui/entry/Entry.types";
import { countries } from "../constants/countries";
import s from "./CountrySelector.module.scss"
import getGeoLocation from "entities/geolocation/api/getGeoLocation";
import { fetchCountryByCoords } from "shared/api";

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
}) => {
  const handleClick = async () => {
    try {
      const { latitude, longitude } = await getGeoLocation();
      const data = await fetchCountryByCoords(latitude, longitude);
      const newCountryCode = data.address.country_code;

      // Создаем событие и вызываем onChange напрямую
      const fakeEvent = {
        target: {
          name: name,
          value: newCountryCode,
          id: id,
          type: 'select'
        }
      } as unknown as React.ChangeEvent<HTMLSelectElement>;

      onChange?.(fakeEvent);
    } catch (error) {
      console.error(error);
    }
  };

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
        required={required}
      />
      <Button size='size-1' onClick={handleClick}>
        Определить
      </Button>
    </div>
  )
}

export default CountrySelector;