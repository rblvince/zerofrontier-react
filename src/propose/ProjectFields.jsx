import { useId } from 'react';
import { useLanguage } from '../i18n/useLanguage.js';
import { LANGUAGES, LICENSES, PITCH_MAX, TITLE_MAX } from '../constants.js';

/**
 * The project half of /propose. Controlled: `values` comes from the page, `onField(name, value)` goes back.
 * @param {{ values: Record<string, string|boolean>, categories: { id: number, name: string }[], onField: (name: string, value: string|boolean) => void }} props
 */
export default function ProjectFields({ values, categories, onField }) {
  const { t } = useLanguage();
  const id = useId();
  const text = (name) => ({
    id: `${id}-${name}`, value: values[name], onChange: (e) => onField(name, e.target.value),
  });
  const label = (name) => <label htmlFor={`${id}-${name}`} className="chart-label">{t(`propose.fields.${name}`)}</label>;

  return (
    <fieldset className="propose-block">
      <legend className="section-title">{t('propose.project')}</legend>
      {label('title')}
      <input {...text('title')} className="form-control chart-input" required maxLength={TITLE_MAX} />
      {label('pitch')}
      <input {...text('pitch')} className="form-control chart-input" required maxLength={PITCH_MAX} />
      {label('description')}
      <textarea {...text('description')} className="form-control chart-input" required rows={5} />

      <div className="propose-row">
        <div>
          {label('categoryId')}
          <select {...text('categoryId')} className="form-select chart-select" required>
            <option value="">{t('propose.choose')}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          {label('language')}
          <select {...text('language')} className="form-select chart-select">
            {LANGUAGES.map((code) => <option key={code} value={code}>{t(`languages.${code}`)}</option>)}
          </select>
        </div>
        <div>
          {label('license')}
          <select {...text('license')} className="form-select chart-select" required aria-describedby={`${id}-license-hint`}>
            <option value="">{t('propose.choose')}</option>
            {LICENSES.map((code) => <option key={code} value={code}>{t(`licenses.${code}`)}</option>)}
          </select>
        </div>
      </div>
      <p id={`${id}-license-hint`} className="annotation">{t('propose.licenseHint')}</p>

      {label('homeUrl')}
      <input {...text('homeUrl')} type="url" className="form-control chart-input" required placeholder="https://" aria-describedby={`${id}-home-hint`} />
      <p id={`${id}-home-hint`} className="annotation">{t('propose.homeHint')}</p>
      {label('communityUrl')}
      <input {...text('communityUrl')} type="url" className="form-control chart-input" placeholder="https://" />
      {label('demoUrl')}
      <input {...text('demoUrl')} type="url" className="form-control chart-input" placeholder="https://" />

      <div className="check">
        <input
          id={`${id}-personal`} type="checkbox" checked={values.handlesPersonalData}
          onChange={(e) => onField('handlesPersonalData', e.target.checked)}
        />
        <label htmlFor={`${id}-personal`}>{t('propose.fields.handlesPersonalData')}</label>
      </div>
      {values.handlesPersonalData && (
        <>
          {label('dataPolicy')}
          <textarea {...text('dataPolicy')} className="form-control chart-input" required rows={3} />
        </>
      )}
    </fieldset>
  );
}
