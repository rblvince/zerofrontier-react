import { useId } from 'react';
import { useLanguage } from '../i18n/useLanguage.js';
import { ROLES, SIZES, TITLE_MAX } from '../constants.js';

/**
 * One of the first missions of a proposal: a square of the map with its title, its "done when", role and size.
 * @param {{ number: number, mission: { title: string, brief: string, role: string, size: string }, onField: (name: string, value: string) => void, onRemove?: () => void }} props
 */
export default function MissionFields({ number, mission, onField, onRemove }) {
  const { t } = useLanguage();
  const id = useId();
  const field = (name) => ({
    id: `${id}-${name}`, value: mission[name], onChange: (e) => onField(name, e.target.value),
  });
  const label = (name) => <label htmlFor={`${id}-${name}`} className="chart-label">{t(`propose.mission.${name}`)}</label>;

  return (
    <fieldset className="propose-mission">
      <legend className="chart-label">{t('propose.mission.legend', { number })}</legend>
      {label('title')}
      <input {...field('title')} className="form-control chart-input" required maxLength={TITLE_MAX} />
      {label('brief')}
      <textarea {...field('brief')} className="form-control chart-input" required rows={2} />
      <div className="propose-row">
        <div>
          {label('role')}
          <select {...field('role')} className="form-select chart-select">
            {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
          </select>
        </div>
        <div>
          {label('size')}
          <select {...field('size')} className="form-select chart-select">
            {SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </div>
      </div>
      {onRemove && <button type="button" className="chart-button is-quiet" onClick={onRemove}>{t('propose.remove')}</button>}
    </fieldset>
  );
}
