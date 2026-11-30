import { useLanguage } from '../i18n/useLanguage.js';

/** A labelled select bound to one search param; the empty choice means "any". */
export default function FilterSelect({ name, label, options, params, onChange }) {
  const { t } = useLanguage();
  const id = `filter-${name}`;
  return (
    <div className="filter">
      <label htmlFor={id} className="chart-label">{label}</label>
      <select id={id} className="form-select chart-select" value={params.get(name) ?? ''}
        onChange={(e) => onChange(name, e.target.value)}>
        <option value="">{t('filters.any')}</option>
        {options.map(({ value, label: text }) => <option key={value} value={value}>{text}</option>)}
      </select>
    </div>
  );
}
