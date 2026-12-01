import { MapPin } from 'lucide-react';
import type { Department, Lang } from '../types';

const TINTS = ['bg-peach/60', 'bg-sage/70', 'bg-lavender/55', 'bg-butter/45'];

export default function DepartmentCard({ d, language, children }: { d: Department; language: Lang; children?: React.ReactNode }) {
  const hi = language === 'hi';
  return (
    <div className={`animate-pop rounded-3xl p-4 ring-2 ring-plum/15 shadow-pop ${TINTS[d.id % TINTS.length]}`}>
      <h3 className="font-display text-xl leading-snug text-plum">{hi ? d.name_hi : d.name}</h3>
      <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 font-bold text-plum ring-2 ring-plum/15">
        <MapPin size={18} className="text-coral" />
        {hi ? `ब्लॉक ${d.block}` : `Block ${d.block}`} · {d.floor_label}
      </p>
      <p className="mt-2 font-medium text-plum/80">{hi ? d.landmark_hi : d.landmark}</p>
      {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
