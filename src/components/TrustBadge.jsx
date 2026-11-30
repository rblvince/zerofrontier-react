import { useLanguage } from '../i18n/useLanguage.js';
import { LEVEL_APPROVALS } from '../constants.js';

/** Level, its name and how far the next one is (SPEC §2). */
export default function TrustBadge({ volunteer }) {
  const { t } = useLanguage();
  const { trustLevel, approved, isCurator } = volunteer;
  const nextLevel = trustLevel + 1;
  const needed = LEVEL_APPROVALS[nextLevel];
  return (
    <p className="trust-badge">
      <span className="chart-label">{t('trust.level', { level: trustLevel })}</span>
      <strong>{t(`trust.names.${trustLevel}`)}</strong>
      {isCurator && <span className="chart-label">{t('trust.curator')}</span>}
      {needed !== undefined && (
        <span className="annotation">
          {t('trust.next', { count: needed - approved, name: t(`trust.names.${nextLevel}`) })}
        </span>
      )}
    </p>
  );
}
