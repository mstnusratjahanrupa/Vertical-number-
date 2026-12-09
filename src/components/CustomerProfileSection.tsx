import { useState } from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { CustomerProfile } from '../types/order';

interface CustomerProfileSectionProps {
  customer: CustomerProfile;
}

export function CustomerProfileSection({
  customer,
}: CustomerProfileSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="customer-profile"
      className="p-6 sm:p-8 border-b border-slate-200"
      aria-label="Verified Customer Information"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Verified Customer Information
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Registered account holder identity verified from passport documentation
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{customer.kycStatus}</span>
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-6 items-start">
        {/* Clean Portrait Photo extracted from Passport */}
        <div className="shrink-0">
          <div className="w-28 sm:w-32 aspect-[420/484] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
            {!imgError ? (
              <img
                src={customer.portraitUrl}
                alt={`Portrait of ${customer.fullName}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400 p-3 text-center">
                <UserCheck className="w-8 h-8 mb-1" />
                <span className="text-[11px] font-medium text-slate-600">
                  {customer.fullName}
                </span>
              </div>
            )}
          </div>
          <div className="mt-2 text-center text-[11px] font-mono text-slate-500">
            Passport ID Photo
          </div>
        </div>

        {/* Structured Passport & Identity Fields */}
        <div className="flex-1 w-full">
          <div className="mb-3.5">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {customer.fullName}
            </h3>
            <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
              <span>{customer.nationality}</span>
              <span aria-hidden="true">·</span>
              <span>Sex: {customer.sex}</span>
              <span aria-hidden="true">·</span>
              <span>Place of Birth: {customer.placeOfBirth}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 border-t border-slate-200 pt-3.5 text-xs">
            <div>
              <div className="text-slate-500 font-medium">Passport Number</div>
              <div className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
                {customer.passportNumber}
              </div>
            </div>

            <div>
              <div className="text-slate-500 font-medium">Personal / NID No.</div>
              <div className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
                {customer.personalNumber}
              </div>
            </div>

            <div>
              <div className="text-slate-500 font-medium">Date of Birth</div>
              <div className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
                {customer.dateOfBirth}
              </div>
            </div>

            <div>
              <div className="text-slate-500 font-medium">
                Passport Validity ({customer.issuingAuthority})
              </div>
              <div className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
                {customer.dateOfIssue} — {customer.dateOfExpiry}
              </div>
            </div>

            <div>
              <div className="text-slate-500 font-medium">Father&apos;s Name</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {customer.fatherName}
              </div>
            </div>

            <div>
              <div className="text-slate-500 font-medium">Mother&apos;s Name</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {customer.motherName}
              </div>
            </div>

            <div>
              <div className="text-slate-500 font-medium">Contact Telephone</div>
              <div className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
                {customer.telephone}
              </div>
            </div>

            <div>
              <div className="text-slate-500 font-medium">Permanent Address</div>
              <div className="mt-0.5 font-medium text-slate-800 leading-snug">
                {customer.address}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
