'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { Snapshot, Student } from '@/lib/model';
import { request } from '@/lib/client';
import { LABEL_QR_OPTIONS } from '@/lib/pouch-label';
import { SingleLabel } from './single-label';

/** Public static shell; label contents are fetched only through the staff-authorized API. */
export function StaticPouch() {
  const [label, setLabel] = useState<{ student: Student; qr: string } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    const restored = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    window.addEventListener('pageshow', restored);
    const id = location.pathname.match(/^\/students\/([^/]+)\/pouch\/?$/)?.[1];
    if (!id) {
      setError('Pouch label not found.');
      return () => window.removeEventListener('pageshow', restored);
    }
    void request<Snapshot>('/api/state')
      .then(async (db) => {
        const student = db.students.find((item) => item.id === decodeURIComponent(id));
        if (!student) throw new Error('Student not found.');
        const qr = await QRCode.toDataURL(student.token, LABEL_QR_OPTIONS);
        if (active) setLabel({ student, qr });
      })
      .catch((failure: Error) => {
        if (active) setError(failure.message);
      });
    return () => {
      active = false;
      window.removeEventListener('pageshow', restored);
    };
  }, []);
  if (!label)
    return (
      <main className="pouch-print-page">
        <p role={error ? 'alert' : 'status'}>{error || 'Loading pouch label…'}</p>
      </main>
    );
  return <SingleLabel student={label.student} qr={label.qr} />;
}
