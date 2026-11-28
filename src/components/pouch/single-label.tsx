import { PouchLabel } from './pouch-label';
import { PrintButton } from './print-button';

/** One 2.5 × 2.5 in label with its print controls; shared by the server page and static shell. */
export function SingleLabel({
  student,
  qr,
}: {
  student: { name: string; firstName?: string; lastName?: string };
  qr: string;
}) {
  return (
    <main className="pouch-print-page">
      <style>{'@page{size:2.5in 2.5in;margin:0}'}</style>
      <div className="pouch-print-tools">
        <h1>Pouch label</h1>
        <p>2.5 × 2.5 inches · print at 100% scale</p>
        <PrintButton />
      </div>
      <div className="pouch-print-label">
        <PouchLabel student={student} qr={qr} alt={'Pouch QR for ' + student.name} />
      </div>
    </main>
  );
}
