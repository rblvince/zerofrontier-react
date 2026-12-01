// Fixed lists of SPEC §2, mirrored from the API's lib/constants.js.
export const ROLES = ['code', 'art', 'audio', 'writing', 'design', 'curation'];
export const SIZES = ['S', 'M', 'L'];
export const LANGUAGES = ['en', 'it', 'es', 'fr', 'de', 'pt'];

// SPEC §2: the level that unlocks each size, and the approvals that raise a level.
export const SIZE_UNLOCK = { S: 0, M: 1, L: 2 };
export const LEVEL_APPROVALS = { 1: 1, 2: 3 };
export const NICKNAME_PATTERN = '[A-Za-z0-9_\\-]{2,24}';
export const TOOLS_MAX = 200;
export const NOTE_MAX = 280;
export const LICENSES = ['MIT', 'APACHE_2', 'CC_BY_4', 'CC_BY_SA_4'];
export const TITLE_MAX = 120;
export const PITCH_MAX = 160;
// A proposal needs at least this many missions, and at least half of them S.
export const MIN_MISSIONS = 3;

// Days a delivery waits in review before the curator's desk lists it (backend REVIEW_FALLBACK_DAYS).
export const REVIEW_FALLBACK_DAYS = 7;

// Recovery password (backend PASSWORD_MIN): the API also refuses more than 72 bytes.
export const PASSWORD_MIN = 8;
