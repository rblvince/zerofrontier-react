// The form as the API expects it (SPEC §5, POST /projects): trimmed text, no empty optional links.

const OPTIONAL_LINKS = ['communityUrl', 'demoUrl'];

/**
 * @param {Record<string, string|boolean>} project the form's project fields
 * @param {{ title: string, brief: string, role: string, size: string }[]} missions
 * @returns {object} the request body
 */
export function buildProposal(project, missions) {
  const links = Object.fromEntries(
    OPTIONAL_LINKS.map((field) => [field, project[field].trim()]).filter(([, value]) => value),
  );
  return {
    title: project.title.trim(),
    pitch: project.pitch.trim(),
    description: project.description.trim(),
    categoryId: Number(project.categoryId),
    language: project.language,
    license: project.license,
    homeUrl: project.homeUrl.trim(),
    ...links,
    handlesPersonalData: project.handlesPersonalData,
    ...(project.handlesPersonalData && { dataPolicy: project.dataPolicy.trim() }),
    missions: missions.map(({ title, brief, role, size }) => ({ title: title.trim(), brief: brief.trim(), role, size })),
  };
}
