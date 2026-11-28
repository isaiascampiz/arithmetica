'use client';
import { createPortal } from 'react-dom';
import { chunkLabels } from '@/lib/pouch-label';
import { PouchLabel } from './pouch-label';

export type SheetLabel = {
  id: string;
  student: { name: string; firstName?: string; lastName?: string };
  qr: string;
};

/**
 * Print-only sheets (12 per US Letter page, dashed cut guides). Rendered into document.body so
 * the app shell can be hidden while printing; invisible on screen.
 */
export function PouchSheet({ labels }: { labels: SheetLabel[] }) {
  return createPortal(
    <div className="pouch-sheet-root" aria-hidden="true">
      <style>{'@page{size:8.5in 11in;margin:0}'}</style>
      {chunkLabels(labels).map((page, index) => (
        <section className="pouch-sheet-page" key={index}>
          {page.map((label) => (
            <div className="pouch-sheet-cell" key={label.id}>
              <PouchLabel student={label.student} qr={label.qr} alt="" />
            </div>
          ))}
        </section>
      ))}
    </div>,
    document.body,
  );
}
