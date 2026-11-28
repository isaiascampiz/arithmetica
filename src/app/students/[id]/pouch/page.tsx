import QRCode from 'qrcode';
import { notFound, redirect } from 'next/navigation';
import { staffSession } from '@/lib/auth';
import { repository } from '@/lib/repository';
import { LABEL_QR_OPTIONS } from '@/lib/pouch-label';
import { SingleLabel } from '@/components/pouch/single-label';
export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  try {
    await staffSession();
  } catch {
    redirect('/login');
  }
  const { id } = await params,
    db = await repository.read(),
    student = db.students.find((s) => s.id === id);
  if (!student) notFound();
  const qr = await QRCode.toDataURL(student.token, LABEL_QR_OPTIONS);
  return <SingleLabel student={student} qr={qr} />;
}
