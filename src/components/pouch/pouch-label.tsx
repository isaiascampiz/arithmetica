'use client';
import { useState } from 'react';
import Image from 'next/image';
import { labelName, labelNamePoints } from '@/lib/pouch-label';
import './pouch-label.css';

type LabelStudent = { name: string; firstName?: string; lastName?: string };

/**
 * The one pouch label design, shared by the single-label page and the Settings sheet.
 * The Kumon logo is licensed branding kept outside the public repository; when the file is
 * absent the label falls back to a plain wordmark so printing never breaks.
 */
export function PouchLabel({
  student,
  qr,
  alt,
}: {
  student: LabelStudent;
  qr: string;
  alt: string;
}) {
  const [logoMissing, setLogoMissing] = useState(false),
    { first, last } = labelName(student);
  return (
    <article className="pouch-label">
      <header>
        {logoMissing ? (
          <b className="pouch-label-wordmark">KUMON</b>
        ) : (
          <Image
            className="pouch-label-logo"
            src="/brand/kumon-logo.png"
            alt="Kumon"
            width={403}
            height={94}
            unoptimized
            onError={() => setLogoMissing(true)}
          />
        )}
        <span className="pouch-label-city">YUBA CITY</span>
      </header>
      <Image className="pouch-label-qr" src={qr} alt={alt} width={140} height={140} unoptimized />
      <p className="pouch-label-name" style={{ fontSize: labelNamePoints(student) + 'pt' }}>
        <strong>{first}</strong>
        {last && ' ' + last}
      </p>
    </article>
  );
}
