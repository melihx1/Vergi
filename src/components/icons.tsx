import {
  Wallet, Landmark, Car, Receipt, Home, Building2, Briefcase, KeyRound, TrendingUp, Users, Stamp, Fuel, Smartphone,
  FileSignature, Plane, IdCard, Building, FileText, Calculator, type LucideIcon,
} from "lucide-react";

export const ICONS: Record<string, LucideIcon> = {
  Wallet, Landmark, Car, Receipt, Home, Building2, Briefcase, KeyRound, TrendingUp, Users, Stamp, Fuel, Smartphone,
  FileSignature, Plane, IdCard, Building, FileText,
};
export function CalcIcon({ name, className }: { name: string; className?: string }) {
  const I = ICONS[name] ?? Calculator;
  return <I className={className} strokeWidth={1.75} />;
}
