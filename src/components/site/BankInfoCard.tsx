"use client";

import { useState } from "react";
import { Check, Copy, Landmark, Mail, ShieldCheck } from "lucide-react";

export type BankDetails = {
  bankHolder: string;
  bankName: string;
  bankBranch: string;
  bankAccount: string;
  bankSwift: string;
  bankIban: string;
  email: string;
};

type Props = {
  bank: BankDetails;
  orderNo?: string;
  compact?: boolean;
};

export function BankInfoCard({ bank, orderNo, compact = false }: Props) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function copyValue(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // Clipboard API unavailable; ignore gracefully
    }
  }

  return (
    <div className="card overflow-hidden border-amber-200/80 bg-white shadow-card">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#fe0000] via-amber-400 to-[#b80000]" />
      <div className={compact ? "p-5" : "p-6"}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#fe0000] to-[#990000] text-white shadow">
              <Landmark className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-bold text-gray-900">Bank Transfer Information</h3>
              <p className="text-xs text-gray-500">Direct Swiss Bank Transfer (CHF)</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Verified Account
          </span>
        </div>

        <dl className="mt-4 divide-y divide-gray-100 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">Account Holder</dt>
            <dd className="font-semibold text-gray-900">{bank.bankHolder}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">Bank</dt>
            <dd className="font-semibold text-gray-900">{bank.bankName}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">Branch</dt>
            <dd className="text-gray-700">{bank.bankBranch}</dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">A/C No</dt>
            <dd className="flex items-center gap-2">
              <span className="font-mono font-semibold text-gray-900">{bank.bankAccount}</span>
              <CopyButton copied={copiedKey === "ac"} onClick={() => copyValue("ac", bank.bankAccount)} label="Copy Account Number" />
            </dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">SWIFT / BIC</dt>
            <dd className="flex items-center gap-2">
              <span className="font-mono font-semibold text-gray-900">{bank.bankSwift}</span>
              <CopyButton copied={copiedKey === "swift"} onClick={() => copyValue("swift", bank.bankSwift)} label="Copy SWIFT code" />
            </dd>
          </div>
        </dl>

        <div className="mt-3 rounded-xl border border-amber-200 bg-gradient-to-r from-[#fff8f6] to-amber-50/60 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700">IBAN</p>
              <p className="mt-0.5 font-mono text-sm font-extrabold tracking-wide text-gray-900 sm:text-base">
                {bank.bankIban}
              </p>
            </div>
            <CopyButton
              copied={copiedKey === "iban"}
              onClick={() => copyValue("iban", bank.bankIban)}
              label="Copy IBAN"
              prominent
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs text-gray-600">
          <span className="flex items-center gap-1.5 font-medium text-gray-700">
            <Mail className="h-3.5 w-3.5 text-brand-600" /> Payment / Remittance Email:
          </span>
          <a href={`mailto:${bank.email}`} className="font-semibold text-brand-600 hover:underline">
            {bank.email}
          </a>
        </div>

        {orderNo && (
          <div className="mt-3 rounded-xl border border-amber-300/70 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950">
            Please include order reference <b className="font-mono">{orderNo}</b> when transferring payment and send your transfer slip to{" "}
            <a href={`mailto:${bank.email}`} className="font-semibold underline">
              {bank.email}
            </a>
            .
          </div>
        )}
      </div>
    </div>
  );
}

function CopyButton({
  copied,
  onClick,
  label,
  prominent = false,
}: {
  copied: boolean;
  onClick: () => void;
  label: string;
  prominent?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={
        prominent
          ? "inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-brand-700 shadow-sm ring-1 ring-brand-200 transition hover:bg-brand-50"
          : "inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] font-semibold text-gray-700 transition hover:border-brand-300 hover:text-brand-700"
      }
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600" />
          <span className="text-emerald-700">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}
