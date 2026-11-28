import type { Snapshot, Student } from './model';

/** Labels are 2.5 in square; twelve (3 × 4) fill one US Letter sheet with 0.5 in margins. */
export const LABELS_PER_SHEET = 12;
export const LABEL_QR_OPTIONS = {
  width: 440,
  margin: 4,
  errorCorrectionLevel: 'M',
} as const;

type Named = Pick<Student, 'name' | 'firstName' | 'lastName'>;

/** Split a display name so the first name can be emphasized for early readers. */
export function labelName(student: Named) {
  const first = student.firstName?.trim(),
    last = student.lastName?.trim();
  if (first && last) return { first, last };
  const parts = student.name.trim().split(/\s+/);
  return { first: parts[0] || '', last: parts.slice(1).join(' ') };
}

/** Largest point size (max 15, min 8) at which the full name fits one line of the label. */
export function labelNamePoints(student: Named) {
  const { first, last } = labelName(student),
    characters = Math.max(1, (first + ' ' + last).trim().length);
  return Math.round(Math.min(15, Math.max(8, 158 / (characters * 0.6))) * 10) / 10;
}

/** Withdrawn students are excluded; ordering is stable for filing the printed sheets. */
export function activeLabelStudents(db: Pick<Snapshot, 'students' | 'operations'>) {
  return db.students
    .filter((student) => db.operations?.students[student.id]?.active !== false)
    .sort((a, b) => {
      const x = labelName(a),
        y = labelName(b);
      return (
        x.last.localeCompare(y.last, 'en', { sensitivity: 'base' }) ||
        x.first.localeCompare(y.first, 'en', { sensitivity: 'base' }) ||
        a.id.localeCompare(b.id)
      );
    });
}

export function chunkLabels<T>(items: T[], size = LABELS_PER_SHEET) {
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) pages.push(items.slice(i, i + size));
  return pages;
}
