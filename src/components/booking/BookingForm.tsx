'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, Clock, ShieldCheck, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/format';
import type { CurrencyCode, Locale, TourPackage } from '@/types/database';

export function BookingForm({
  packages,
  locale,
  initialPackageSlug,
  initialDepartureId,
  prefillUser,
}: {
  packages: TourPackage[];
  locale: Locale;
  initialPackageSlug?: string;
  initialDepartureId?: string;
  prefillUser?: { name: string | null; email: string | null; whatsapp: string | null } | null;
}) {
  const t = useTranslations('booking');
  const common = useTranslations('common');
  const router = useRouter();

  const initialPkg =
    packages.find((p) => p.slug === initialPackageSlug) ?? packages[0];

  const [selectedPackageId, setSelectedPackageId] = useState(
    initialPkg?.id ?? ''
  );

  const selectedPackage = useMemo(
    () => packages.find((p) => p.id === selectedPackageId) ?? packages[0],
    [packages, selectedPackageId]
  );

  const availableDepartures = useMemo(() => {
    return (selectedPackage?.departures ?? []).filter(
      (d) =>
        d.status === 'open' &&
        d.total_capacity - d.reserved_seats - d.booked_seats > 0
    );
  }, [selectedPackage]);

  const [selectedDepartureId, setSelectedDepartureId] = useState(() => {
    if (
      initialDepartureId &&
      availableDepartures.some((d) => d.id === initialDepartureId)
    ) {
      return initialDepartureId;
    }
    return availableDepartures[0]?.id ?? '';
  });

  const selectedDeparture = useMemo(
    () => availableDepartures.find((d) => d.id === selectedDepartureId) ?? availableDepartures[0],
    [availableDepartures, selectedDepartureId]
  );

  const seatsRemaining = selectedDeparture
    ? Math.max(
        0,
        selectedDeparture.total_capacity -
          selectedDeparture.reserved_seats -
          selectedDeparture.booked_seats
      )
    : selectedPackage?.max_participants ?? 1;

  const [participantCount, setParticipantCount] = useState(1);
  const [currency, setCurrency] = useState<CurrencyCode>(
    locale === 'id' ? 'IDR' : 'USD'
  );
  const [customerName, setCustomerName] = useState(prefillUser?.name ?? '');
  const [customerEmail, setCustomerEmail] = useState(prefillUser?.email ?? '');
  const [customerWhatsapp, setCustomerWhatsapp] = useState(
    prefillUser?.whatsapp ?? ''
  );
  const [emergencyContact, setEmergencyContact] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePackageChange = (nextId: string) => {
    setSelectedPackageId(nextId);
    const nextPkg = packages.find((p) => p.id === nextId);
    const nextDeps = (nextPkg?.departures ?? []).filter(
      (d) =>
        d.status === 'open' &&
        d.total_capacity - d.reserved_seats - d.booked_seats > 0
    );
    setSelectedDepartureId(nextDeps[0]?.id ?? '');
    setParticipantCount(1);
  };

  const unitPrice = selectedPackage
    ? currency === 'USD'
      ? selectedPackage.price_usd
      : selectedPackage.price_idr
    : 0;
  const totalPrice = unitPrice * participantCount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage || !selectedDeparture) {
      setError(
        locale === 'id'
          ? 'Pilih paket dan tanggal keberangkatan yang tersedia.'
          : 'Please select an available package and departure date.'
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: selectedPackage.id,
          departureId: selectedDeparture.id,
          participantCount,
          currency,
          customerName,
          customerEmail,
          customerWhatsapp,
          emergencyContact: emergencyContact || null,
          specialRequests: specialRequests || null,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Failed to create reservation.');
        return;
      }

      const successParams = new URLSearchParams({
        code: json.bookingCode,
        token: json.accessToken,
      });
      router.push(`/booking/success?${successParams.toString()}`);
    } catch {
      setError(
        locale === 'id'
          ? 'Koneksi bermasalah. Silakan coba kembali.'
          : 'Network error. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-6 rounded-2xl border border-forest/12 bg-white p-6 sm:p-8 lg:col-span-7">
        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
            {t('packageLabel')} *
          </label>
          <Select
            value={selectedPackageId}
            onChange={(e) => handlePackageChange(e.target.value)}
          >
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {locale === 'id' ? p.title_id : p.title_en}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
              {t('departureLabel')} *
            </label>
            <Select
              value={selectedDeparture?.id ?? ''}
              onChange={(e) => setSelectedDepartureId(e.target.value)}
              required
            >
              {availableDepartures.length === 0 ? (
                <option value="">
                  {locale === 'id' ? 'Belum ada jadwal terbuka' : 'No open dates'}
                </option>
              ) : (
                availableDepartures.map((d) => {
                  const left =
                    d.total_capacity - d.reserved_seats - d.booked_seats;
                  return (
                    <option key={d.id} value={d.id}>
                      {formatDisplayDate(d.departure_date, locale)} ({left}{' '}
                      {common('seatsLeft')})
                    </option>
                  );
                })
              )}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
                {t('participantsLabel')} *
              </label>
              <Select
                value={participantCount}
                onChange={(e) => setParticipantCount(Number(e.target.value))}
              >
                {Array.from(
                  { length: Math.max(1, Math.min(seatsRemaining, 10)) },
                  (_, i) => i + 1
                ).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
                {t('currencyLabel')}
              </label>
              <Select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              >
                <option value="IDR">IDR (Rp)</option>
                <option value="USD">USD ($)</option>
              </Select>
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
              {t('fullName')} *
            </label>
            <Input
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nadia Kusuma"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
              {t('email')} *
            </label>
            <Input
              required
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
              {t('whatsapp')} *
            </label>
            <Input
              required
              value={customerWhatsapp}
              onChange={(e) => setCustomerWhatsapp(e.target.value)}
              placeholder="+62 812..."
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
              {t('emergencyContact')}
            </label>
            <Input
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="+62 ..."
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">
            {t('specialRequests')}
          </label>
          <Textarea
            rows={3}
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            placeholder={
              locale === 'id'
                ? 'Preferensi makanan vegetarian, alergi, atau permintaan penjemputan Medan...'
                : 'Dietary preferences, allergies, or Medan transfer notes...'
            }
          />
        </div>
      </div>

      <aside className="lg:col-span-5">
        <div className="sticky top-28 rounded-2xl border border-forest/15 bg-forest p-7 text-white">
          <h2 className="font-serif text-2xl font-semibold text-gold">
            {t('summaryTitle')}
          </h2>

          {selectedPackage ? (
            <div className="mt-5 space-y-4 border-b border-white/15 pb-5 text-sm">
              <p className="font-serif text-lg font-semibold">
                {locale === 'id'
                  ? selectedPackage.title_id
                  : selectedPackage.title_en}
              </p>
              <div className="flex items-center gap-2 text-sage/85">
                <Calendar className="h-4 w-4 text-gold" />
                <span>
                  {selectedDeparture
                    ? formatDisplayDate(selectedDeparture.departure_date, locale)
                    : '-'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sage/85">
                <Users className="h-4 w-4 text-gold" />
                <span>
                  {participantCount}{' '}
                  {locale === 'id' ? 'peserta' : 'participants'}
                </span>
              </div>
            </div>
          ) : null}

          <div className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between text-sage/85">
              <span>{t('unitPrice')}</span>
              <span>{formatCurrency(unitPrice, currency, locale)}</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold text-white">
              <span>{t('totalAmount')}</span>
              <span className="font-serif text-2xl text-gold">
                {formatCurrency(totalPrice, currency, locale)}
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-white/10 p-4 text-xs leading-relaxed text-sage/90">
            <p className="flex items-center gap-2 font-semibold text-gold">
              <Clock className="h-4 w-4" />
              {locale === 'id' ? 'Batas Waktu Pembayaran' : '24-Hour Seat Hold'}
            </p>
            <p className="mt-1">{t('holdNotice')}</p>
          </div>

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            className="mt-6 w-full"
            isLoading={loading}
            disabled={!selectedDeparture}
          >
            {t('submitBooking')}
          </Button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-sage/75">
            <ShieldCheck className="h-3.5 w-3.5 text-gold" />
            {locale === 'id'
              ? 'Validasi harga otomatis di server'
              : 'Server-validated pricing & atomic seat hold'}
          </p>
        </div>
      </aside>
    </form>
  );
}
