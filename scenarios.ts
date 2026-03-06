
import { Scenario } from './types';

export const scenarios: Scenario[] = [
  {
    id: 'personal',
    title: { id: "Kebutuhan Pribadi", en: "Personal Needs" },
    description: { id: "Kelola pengeluaran pribadimu hari ini.", en: "Manage your personal expenses for today." },
    initialBudget: 200000,
    icon: "👤"
  },
  {
    id: 'school',
    title: { id: "Persiapan Sekolah", en: "School Prep" },
    description: { id: "Beli perlengkapan untuk semester baru.", en: "Buy supplies for the new semester." },
    initialBudget: 500000,
    icon: "🎒"
  },
  {
    id: 'vacation',
    title: { id: "Liburan Keluarga", en: "Family Vacation" },
    description: { id: "Kelola uang saku selama liburan 3 hari.", en: "Manage pocket money for a 3-day trip." },
    initialBudget: 1000000,
    icon: "🏖️"
  },
  {
    id: 'crisis',
    title: { id: "Krisis Tak Terduga", en: "Unexpected Crisis" },
    description: { id: "Gadget rusak di tengah tugas penting.", en: "Broken gadget during an important task." },
    initialBudget: 2000000,
    icon: "🆘"
  },
  {
    id: 'household',
    title: { id: "Belanja Bulanan", en: "Monthly Grocery" },
    description: { id: "Penuhi kebutuhan rumah tangga.", en: "Fulfill household needs." },
    initialBudget: 3000000,
    icon: "🏠"
  }
];
