"use client";

import { useMemo, useState } from "react";
import { CalcActionBar, NumberField, StatCard } from "@/components/calculators/CalcPrimitives";
import { calculateRetirementAge, type Gender, type SgkEntryTier } from "@/lib/calculators";
import { formatCurrency, formatNumber, type Locale } from "@/lib/i18n";

export function RetirementAgeCalculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [birthYear, setBirthYear] = useState<number>(1988);
  const [gender, setGender] = useState<Gender>("male");
  const [entryTier, setEntryTier] = useState<SgkEntryTier>("post_2008");
  const [paidDays, setPaidDays] = useState<number>(3800);
  const [annualDays, setAnnualDays] = useState<number>(360);

  const res = useMemo(
    () =>
      calculateRetirementAge({
        birthYear,
        gender,
        entryTier,
        currentPaidDays: paidDays,
        annualWorkingDays: annualDays,
        currentYear: 2027,
      }),
    [birthYear, gender, entryTier, paidDays, annualDays]
  );

  const handleReset = () => {
    setBirthYear(1988);
    setGender("male");
    setEntryTier("post_2008");
    setPaidDays(3800);
    setAnnualDays(360);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-700 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setGender("male")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              gender === "male"
                ? "bg-[#0B1F3A] text-white dark:bg-emerald-600"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {isTr ? "Erkek" : "Male"}
          </button>
          <button
            type="button"
            onClick={() => setGender("female")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              gender === "female"
                ? "bg-[#0B1F3A] text-white dark:bg-emerald-600"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {isTr ? "Kadın" : "Female"}
          </button>
        </div>
        <CalcActionBar locale={locale} onReset={handleReset} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {isTr ? "İlk SGK Giriş Dönemi (4A)" : "First SGK Insurance Entry Period"}
            </label>
            <div className="grid gap-2">
              {(
                [
                  ["eyt_pre1999", isTr ? "08.09.1999 ve Öncesi (EYT — Yaş Şartı Yok)" : "On/Before Sep 8, 1999 (EYT — No Age Cap)"],
                  ["mid_1999_2008", isTr ? "09.09.1999 – 30.04.2008 (7.000 Gün, 58/60 Yaş)" : "Sep 9, 1999 – Apr 30, 2008 (7,000 Days)"],
                  ["post_2008", isTr ? "01.05.2008 ve Sonrası (7.200 Gün, 58/60+ Yaş)" : "May 1, 2008 & Later (7,200 Days)"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setEntryTier(k)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                    entryTier === k
                      ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <NumberField
            label={isTr ? "Doğum Yılı" : "Birth Year"}
            value={birthYear}
            onChange={setBirthYear}
            min={1955}
            max={2008}
            step={1}
            locale={locale}
          />
          <NumberField
            label={isTr ? "Mevcut SGK Prim Günü" : "Current Paid SGK Days"}
            value={paidDays}
            onChange={setPaidDays}
            min={0}
            max={12000}
            step={100}
            slider
            locale={locale}
          />
          <NumberField
            label={isTr ? "Yıllık Ortalama Prim Günü" : "Expected Annual Paid Days"}
            value={annualDays}
            onChange={setAnnualDays}
            min={60}
            max={360}
            step={30}
            hint={isTr ? "Tam zamanlı: 360 gün/yıl" : "Full-time: 360 days/yr"}
            locale={locale}
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard
              label={isTr ? "Tahmini Emeklilik Yılı" : "Estimated Retirement Year"}
              value={String(res.estimatedRetirementYear)}
              sublabel={
                isTr
                  ? `Emeklilik yaşı: ${res.estimatedRetirementAge} (${res.isEytEligible ? "EYT Kapsamında" : `Yaş şartı: ${res.requiredAge}`})`
                  : `Retirement age: ${res.estimatedRetirementAge} (${res.isEytEligible ? "EYT Eligible" : `Min age: ${res.requiredAge}`})`
              }
              highlight
            />
            <StatCard
              label={isTr ? "Eksik Prim Günü" : "Remaining Paid Days"}
              value={`${formatNumber(res.remainingDays, locale)} ${isTr ? "gün" : "days"}`}
              sublabel={
                isTr
                  ? `Gerekli: ${formatNumber(res.requiredDays, locale)} gün (~${res.yearsToCompleteDays} yıl)`
                  : `Required: ${formatNumber(res.requiredDays, locale)} days (~${res.yearsToCompleteDays} yrs)`
              }
            />
            <StatCard
              label={isTr ? "2027 Askerlik Borçlanması (En Düşük)" : "2027 Military Borrowing Est."}
              value={formatCurrency(res.militaryBorrowCost2027, "TRY")}
              sublabel={isTr ? "644,49 TL/gün (en fazla 540 gün)" : "644.49 TRY/day (up to 540 days)"}
            />
            <StatCard
              label={isTr ? "2027 Doğum Borçlanması (En Düşük)" : "2027 Maternity Borrowing Est."}
              value={formatCurrency(res.maternityBorrowCost2027, "TRY")}
              sublabel={isTr ? "458,30 TL/gün (1 çocuk = 720 gün)" : "458.30 TRY/day (up to 720 days)"}
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
            {isTr ? (
              <p>
                <strong>2027 SGK Notu:</strong> 42.966 TL brüt asgari ücretle 2027&apos;de en düşük günlük doğum borçlanması{" "}
                <strong>458,30 TL</strong>, askerlik borçlanması ise <strong>644,49 TL</strong> olarak güncellendi. Kesin
                hizmet dökümü için e-Devlet SGK Tescil ve Hizmet Dökümü ekranınızı kontrol edebilirsiniz.
              </p>
            ) : (
              <p>
                <strong>2027 SGK Note:</strong> With Turkey&apos;s 42,966 TRY gross minimum wage, 2027 minimum daily
                borrowing rates are <strong>458.30 TRY</strong> (maternity) and <strong>644.49 TRY</strong> (military).
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
