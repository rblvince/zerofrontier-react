import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiSend } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { useAction } from '../hooks/useAction.js';
import { useLanguage } from '../i18n/useLanguage.js';
import { useKey } from '../key/useKey.js';
import { MIN_MISSIONS } from '../constants.js';
import ActionError from '../components/ActionError.jsx';
import LoadState from '../components/LoadState.jsx';
import ProjectFields from '../propose/ProjectFields.jsx';
import MissionFields from '../propose/MissionFields.jsx';
import { countSmall } from '../propose/countSmall.js';
import { buildProposal } from '../propose/buildProposal.js';

const EMPTY_PROJECT = {
  title: '', pitch: '', description: '', categoryId: '', language: 'en', license: '',
  homeUrl: '', communityUrl: '', demoUrl: '', handlesPersonalData: false, dataPolicy: '',
};
const newMission = (id) => ({ id, title: '', brief: '', role: 'code', size: 'S' });
const FIRST_MISSIONS = Array.from({ length: MIN_MISSIONS }, (_, i) => newMission(i + 1));

/** /propose (SPEC §6): the project and its first missions; the caller becomes captain, a curator publishes. */
export default function ProposePage() {
  const { t } = useLanguage();
  const { key } = useKey();

  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title" className="page-title">{t('pages.propose.title')}</h1>
      <p className="lead-text">{t('pages.propose.lead')}</p>
      {key ? <ProposeForm volunteerKey={key} /> : <p><Link to="/me">{t('propose.keyHint')}</Link></p>}
    </section>
  );
}

function ProposeForm({ volunteerKey }) {
  const { t } = useLanguage();
  const categories = useApi('/categories');
  const [project, setProject] = useState(EMPTY_PROJECT);
  const [missions, setMissions] = useState(FIRST_MISSIONS);
  const [proposed, setProposed] = useState(null);
  const propose = useAction(async () => {
    const created = await apiSend('POST', '/projects', { body: buildProposal(project, missions), key: volunteerKey });
    setProposed(created);
  });

  if (proposed) {
    return (
      <div role="status" className="mission-done">
        <p>{t('propose.done')}</p>
        <Link to="/me">{t('propose.toDesk')}</Link>
      </div>
    );
  }

  const counter = countSmall(missions.map((m) => m.size));
  const setProjectField = (name, value) => setProject((current) => ({ ...current, [name]: value }));
  const setMissionField = (id) => (name, value) => setMissions((current) => current.map((m) => (m.id === id ? { ...m, [name]: value } : m)));
  const addMission = () => setMissions((current) => [...current, newMission(Math.max(...current.map((m) => m.id)) + 1)]);
  const removeMission = (id) => () => setMissions((current) => current.filter((m) => m.id !== id));
  const canRemove = missions.length > MIN_MISSIONS;
  const submit = (event) => {
    event.preventDefault();
    propose.run();
  };

  return (
    <form className="propose-form" onSubmit={submit}>
      {categories.error && <LoadState error={categories.error} />}
      <ProjectFields values={project} categories={categories.data ?? []} onField={setProjectField} />
      <fieldset className="propose-block">
        <legend className="section-title">{t('propose.missions')}</legend>
        <p role="status" className={counter.isReady ? 'propose-counter is-ready' : 'propose-counter'}>
          {t('propose.counter', counter)}{counter.isReady ? ' ✓' : ` — ${t('propose.rule', { min: MIN_MISSIONS })}`}
        </p>
        {missions.map((m, index) => (
          <MissionFields
            key={m.id} number={index + 1} mission={m}
            onField={setMissionField(m.id)} onRemove={canRemove ? removeMission(m.id) : undefined}
          />
        ))}
        <button type="button" className="chart-button is-quiet" onClick={addMission}>{t('propose.add')}</button>
      </fieldset>
      <button type="submit" className="chart-button" disabled={!counter.isReady || propose.isBusy}>{t('propose.submit')}</button>
      <ActionError error={propose.error} />
    </form>
  );
}
