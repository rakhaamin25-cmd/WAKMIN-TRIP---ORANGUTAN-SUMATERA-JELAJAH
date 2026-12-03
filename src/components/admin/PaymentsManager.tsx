'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, ShieldCheck, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/format';
import type { Booking, Payment } from '@/types/database';

export type PaymentWithBooking = Payment & {
  booking?: Booking | null;
};

export function PaymentsManager({
  initialPayments,
}: {
  initialPayments: PaymentWithBooking[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const openSecureProof = async (proofPath: string) => {
    setError(null);
    const res = await fetch(
      `/api/admin/payments?path=${encodeURIComponent(proofPath)}`
    );
    const json = await res.json();
    if (!res.ok || !json.signedUrl) {
      setError(json.error ?? 'Unable to generate secure proof URL.');
      return;
    }
    window.open(json.signedUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDecision = async (
    paymentId: string,
    action: 'verify' | 'reject'
  ) => {
    setBusyId(paymentId);
    setError(null);
    try {
      const res = await fetch('/api/admin/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId,
          action,
          rejectionReason: action === 'reject' ? rejectionReason : null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Failed to update payment status.');
      } else {
        setRejectingId(null);
        setRejectionReason('');
        router.refresh();
      }
    } catch {
      setError('Network error.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div className="space-y-4">
        {initialPayments.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-forest/12 bg-white p-6"
          >
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-forest">
                    {p.booking?.booking_code ?? p.booking_id}
                  </span>
                  <Badge
                    variant={
                      p.status === 'verified'
                        ? 'success'
                        : p.status === 'rejected'
                          ? 'danger'
                          : p.status === 'under_review'
                            ? 'orangutan'
                            : 'warning'
                    }
                  >
                    {p.status}
                  </Badge>
                </div>
                <p className="text-sm font-semibold text-forest">
                  {p.booking?.customer_name ?? '-'} ·{' '}
                  {formatCurrency(p.amount, p.currency, 'en')}
                </p>
                <p className="text-xs text-charcoal/70">
                  Sender Bank: {p.bank_name || '-'} · Account:{' '}
                  {p.account_holder || '-'} · Transfer Date:{' '}
                  {p.transfer_date || '-'}
                </p>
                {p.verified_at ? (
                  <p className="text-xs text-jungle">
                    Reviewed on {formatDisplayDate(p.verified_at, 'en', 'dd MMM yyyy HH:mm')}
                    {p.rejection_reason ? ` — Reason: ${p.rejection_reason}` : ''}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {p.proof_path ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openSecureProof(p.proof_path!)}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View Proof (Signed URL)
                  </Button>
                ) : (
                  <span className="text-xs text-charcoal/55">No proof uploaded</span>
                )}

                {p.status !== 'verified' ? (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      isLoading={busyId === p.id}
                      onClick={() => handleDecision(p.id, 'verify')}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verify Payment
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      disabled={busyId === p.id}
                      onClick={() => setRejectingId(p.id)}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </>
                ) : null}
              </div>
            </div>

            {rejectingId === p.id ? (
              <div className="mt-4 flex flex-col gap-3 border-t border-forest/10 pt-4 sm:flex-row">
                <Input
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter rejection reason for customer (required)..."
                  className="flex-1"
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    isLoading={busyId === p.id}
                    onClick={() => handleDecision(p.id, 'reject')}
                  >
                    Confirm Reject
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setRejectingId(null);
                      setRejectionReason('');
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        ))}

        {initialPayments.length === 0 ? (
          <div className="rounded-2xl border border-forest/12 bg-white p-10 text-center text-sm text-charcoal/65">
            No payment records found.
          </div>
        ) : null}
      </div>
    </div>
  );
}
