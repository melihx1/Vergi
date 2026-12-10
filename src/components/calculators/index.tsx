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
  "maas-hesaplama-2027": SalaryCalculator,
  "gelir-vergisi-hesaplama-2027": IncomeTaxCalculator,
  "mtv-hesaplama-2027": MtvCalculator,
  "kdv-hesaplama-2027": VatCalculator,
  "emlak-vergisi-hesaplama-2027": PropertyTaxCalculator,
  "kurumlar-vergisi-hesaplama-2027": CorporateTaxCalculator,
  "serbest-meslek-vergisi-hesaplama-2027": FreelanceCalculator,
  "kira-geliri-vergisi-hesaplama-2027": RentCalculator,
  "deger-artis-kazanci-hesaplama-2027": CapitalGainsCalculator,
  "veraset-intikal-vergisi-hesaplama-2027": InheritanceCalculator,
  "damga-vergisi-hesaplama-2027": StampCalculator,
  "otv-hesaplama-2027": OtvCalculator,
  "ozel-iletisim-vergisi-hesaplama-2027": OivCalculator,
  "tapu-harci-hesaplama-2027": DeedCalculator,
  "pasaport-harci-hesaplama-2027": PassportFees,
  "ehliyet-harci-hesaplama-2027": LicenseFees,
  "telefon-imei-kayit-harci-2027": ImeiFees,
  "isveren-maliyeti-hesaplama-2027": EmployerCost,
  "fatura-kdv-hesaplama-2027": InvoiceCalculator,
};

export function CalculatorWidget({ slug, params }: CalcProps & { slug: string }) {
  const C = CALCULATOR_COMPONENTS[slug];
  return C ? <C params={params} /> : null;
}
