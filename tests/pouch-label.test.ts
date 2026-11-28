import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activeLabelStudents,
  chunkLabels,
  labelName,
  labelNamePoints,
} from '../src/lib/pouch-label';

const student = (id: string, name: string) =>
  ({
    id,
    name,
    initials: '',
    color: '',
    earlyLearner: false,
    subjects: [],
    level: '',
    token: 'AR-' + id,
  }) as never;

test('label names split into first and last, preferring stored fields', () => {
  assert.deepEqual(labelName({ name: 'Ada Example Lovelace' }), {
    first: 'Ada',
    last: 'Example Lovelace',
  });
  assert.deepEqual(
    labelName({ name: 'Ada Example Lovelace', firstName: 'Ada Example', lastName: 'Lovelace' }),
    {
      first: 'Ada Example',
      last: 'Lovelace',
    },
  );
  assert.deepEqual(labelName({ name: 'Cher' }), { first: 'Cher', last: '' });
});

test('long names shrink to fit but never below the minimum', () => {
  assert.equal(labelNamePoints({ name: 'Ada Lee' }), 15);
  const long = labelNamePoints({ name: 'Maximilian Alexander Fictional-Hyphenated' });
  assert.ok(long < 15 && long >= 8);
  assert.equal(labelNamePoints({ name: 'X'.repeat(80) }), 8);
});

test('only active students are labeled, sorted by last then first name, without mutating input', () => {
  const db = {
    students: [
      student('3', 'Zed Young'),
      student('1', 'Amy Zane'),
      student('2', 'Bo Young'),
      student('4', 'Gone Away'),
    ],
    operations: { students: { '4': { active: false } } },
  } as never as Parameters<typeof activeLabelStudents>[0];
  const before = db.students.map((s) => s.id).join();
  assert.deepEqual(
    activeLabelStudents(db).map((s) => s.id),
    ['2', '3', '1'],
  );
  assert.equal(db.students.map((s) => s.id).join(), before);
});

test('sheets hold twelve labels', () => {
  assert.deepEqual(
    chunkLabels(Array.from({ length: 25 }, (_, i) => i)).map((p) => p.length),
    [12, 12, 1],
  );
  assert.deepEqual(chunkLabels([]), []);
});
