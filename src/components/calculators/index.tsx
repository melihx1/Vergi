"use client";
import type { ComponentType } from "react";
import { SalaryCalculator } from "./salary";
import { IncomeTaxCalculator } from "./income-tax";
import { MtvCalculator } from "./mtv";
import {
  CapitalGainsCalculator, CorporateTaxCalculator, DeedCalculator, FreelanceCalculator, ImeiFees, InheritanceCalculator, InvoiceCalculator,
  LicenseFees, OivCalculator, OtvCalculator, PassportFees, PropertyTaxCalculator, RentCalculator, StampCalculator, VatCalculator,
} from "./misc";
import type { CalcProps } from "./shared";

const EmployerCost = (p: CalcProps) => <SalaryCalculator {...p} employerFocus />;

export const CALCULATOR_COMPONENTS: Record<string, ComponentType<CalcProps>> = {
  "maas-hesaplama": SalaryCalculator,
  "gelir-vergisi-hesaplama": IncomeTaxCalculator,
  "mtv-hesaplama": MtvCalculator,
  "kdv-hesaplama": VatCalculator,
  "emlak-vergisi-hesaplama": PropertyTaxCalculator,
  "kurumlar-vergisi-hesaplama": CorporateTaxCalculator,
  "serbest-meslek-vergisi-hesaplama": FreelanceCalculator,
  "kira-geliri-vergisi-hesaplama": RentCalculator,
  "deger-artis-kazanci-hesaplama": CapitalGainsCalculator,
  "veraset-intikal-vergisi-hesaplama": InheritanceCalculator,
  "damga-vergisi-hesaplama": StampCalculator,
  "otv-hesaplama": OtvCalculator,
  "ozel-iletisim-vergisi-hesaplama": OivCalculator,
  "tapu-harci-hesaplama": DeedCalculator,
  "pasaport-harci-hesaplama": PassportFees,
  "ehliyet-harci-hesaplama": LicenseFees,
  "telefon-imei-kayit-harci": ImeiFees,
  "isveren-maliyeti-hesaplama": EmployerCost,
  "fatura-kdv-hesaplama": InvoiceCalculator,
};

export function CalculatorWidget({ slug, params }: CalcProps & { slug: string }) {
  const C = CALCULATOR_COMPONENTS[slug];
  return C ? <C params={params} /> : null;
}
