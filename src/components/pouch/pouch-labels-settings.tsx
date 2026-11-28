'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Printer } from 'lucide-react';
import type { Snapshot } from '@/lib/model';
import { LABELS_PER_SHEET, LABEL_QR_OPTIONS, activeLabelStudents } from '@/lib/pouch-label';
import { SettingRow } from '@/components/ui/ui-primitives';
import { PouchLabel } from './pouch-label';
import { PouchSheet, type SheetLabel } from './pouch-sheet';

/** Settings → Pouch labels: preview of the label design and one-click bulk printing. */
export function PouchLabelsSettings({ db }: { db: Snapshot }) {
  const students = activeLabelStudents(db),
    sheets = Math.ceil(students.length / LABELS_PER_SHEET);
  const [sample, setSample] = useState('');
  const [sheet, setSheet] = useState<SheetLabel[] | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    // Not a pouch code: the sample can never be mistaken for a real student's label.
    void QRCode.toDataURL('SAMPLE', LABEL_QR_OPTIONS).then((url) => {
      if (active) setSample(url);
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!sheet) return;
    let active = true;
    const done = () => setSheet(null);
    window.addEventListener('afterprint', done);
    const frame = requestAnimationFrame(() => {
      const images = [...document.querySelectorAll<HTMLImageElement>('.pouch-sheet-root img')];
      void Promise.all([
        document.fonts?.ready,
        ...images.map((image) => image.decode().catch(() => undefined)),
      ]).then(() => {
        if (active) window.print();
      });
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('afterprint', done);
    };
  }, [sheet]);
  async function printAll() {
    setError('');
    setPreparing(true);
    try {
      setSheet(
        await Promise.all(
          students.map(async (student) => ({
            id: student.id,
            student,
            qr: await QRCode.toDataURL(student.token, LABEL_QR_OPTIONS),
          })),
        ),
      );
    } catch {
      setError('Labels could not be prepared. Nothing was printed.');
    } finally {
      setPreparing(false);
    }
  }
  return (
    <>
      <div className="settings-row-group">
        <div className="pouch-settings-preview">
          {sample && (
            <PouchLabel
              student={{ name: 'Alex Example', firstName: 'Alex', lastName: 'Example' }}
              qr={sample}
              alt="Sample label QR code"
            />
          )}
          <p className="muted">
            Sample only. Each label uses the student’s existing QR code, so labels printed earlier
            keep working.
          </p>
        </div>
        <SettingRow
          label="Print all labels"
          detail={
            students.length
              ? `${students.length} active student${students.length === 1 ? '' : 's'} · ${sheets} sheet${sheets === 1 ? '' : 's'} of ${LABELS_PER_SHEET}, US Letter, 100% scale`
              : 'No active students to print.'
          }
        >
          <button
            className="primary"
            disabled={!students.length || preparing || !!sheet}
            onClick={() => void printAll()}
          >
            <Printer size={17} />
            {preparing ? 'Preparing…' : 'Print all labels'}
          </button>
        </SettingRow>
      </div>
      <p className="muted pouch-settings-note">
        For a new enrollment, open the student’s profile and choose Show pouch identifier to print a
        single label.
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {sheet && <PouchSheet labels={sheet} />}
    </>
  );
}
