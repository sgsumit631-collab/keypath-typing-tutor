import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { GuideLang, PaymentConfig, SubscriptionState } from '../types';
import { OWNER_INFO } from '../utils/storage';

interface PricingViewProps {
  subscription: SubscriptionState;
  paymentConfig: PaymentConfig;
  lang: GuideLang;
  onActivatePro: () => void;
  onCancelPro: () => void;
  onSavePaymentConfig: (config: PaymentConfig) => void;
  onToggleLang: (lang: GuideLang) => void;
}

const FREE_FEATURES_EN = [
  'Stage 1: Home Row lessons (6 lessons)',
  '15s & 30s timed speed tests',
  'Interactive keyboard & finger placement guide',
  'English & Hinglish instructions toggle',
  'Local WPM & accuracy history',
];

const FREE_FEATURES_HI = [
  'Stage 1: Home Row ke 6 lessons',
  '15s aur 30s ke speed tests',
  'Live keyboard aur finger placement guide',
  'English aur Hinglish tips toggle',
  'Basic WPM aur accuracy history',
];

const PRO_FEATURES_EN = [
  'All 24 lessons across all 5 stages (Top, Bottom, Numbers, Code)',
  'All Speed Test durations (15s, 30s, 60s, 120s)',
  'All modes: Words, Sentences, Hinglish, Numbers & Code',
  'Interactive Key Accuracy Heatmap & custom Weak Keys drill',
  'Direct email support from owner Sumit Kumar',
];

const PRO_FEATURES_HI = [
  'Poore 24 lessons — Top, Bottom, Shift, Numbers aur Code tak',
  'Saare Speed Test timers (15s, 30s, 60s, 120s)',
  'Saare modes: Words, Sentences, Hinglish, Numbers & Code',
  'Full Key Accuracy Heatmap aur Weak Keys custom drill',
  'Owner Sumit Kumar se direct email support',
];

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,64}$/;

function buildUpiLink(upiId: string, payeeName: string, amount: number): string {
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: payeeName.trim() || OWNER_INFO.name,
    am: String(amount),
    cu: 'INR',
    tn: `${OWNER_INFO.planName} Monthly Subscription`,
  });
  return `upi://pay?${params.toString()}`;
}

export function PricingView({
  subscription,
  paymentConfig,
  lang,
  onActivatePro,
  onCancelPro,
  onSavePaymentConfig,
  onToggleLang,
}: PricingViewProps) {
  const [showCheckout, setShowCheckout] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Owner UPI setup form state
  const [upiDraft, setUpiDraft] = useState(paymentConfig.upiId);
  const [payeeDraft, setPayeeDraft] = useState(paymentConfig.payeeName || OWNER_INFO.name);
  const [whatsappDraft, setWhatsappDraft] = useState(paymentConfig.whatsapp);
  const [upiError, setUpiError] = useState('');
  const [upiSavedMsg, setUpiSavedMsg] = useState(false);

  // Checkout UTR input
  const [utrNumber, setUtrNumber] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const isPro = subscription.plan === 'pro';
  const isHi = lang === 'hi';
  const hasValidSavedUpi = UPI_REGEX.test(paymentConfig.upiId.trim());

  // Keep drafts synced if paymentConfig changes externally
  useEffect(() => {
    setUpiDraft(paymentConfig.upiId);
    setPayeeDraft(paymentConfig.payeeName || OWNER_INFO.name);
    setWhatsappDraft(paymentConfig.whatsapp);
  }, [paymentConfig.upiId, paymentConfig.payeeName, paymentConfig.whatsapp]);

  const upiUri = useMemo(() => {
    if (!hasValidSavedUpi) return '';
    return buildUpiLink(
      paymentConfig.upiId,
      paymentConfig.payeeName || OWNER_INFO.name,
      OWNER_INFO.planPriceInr
    );
  }, [hasValidSavedUpi, paymentConfig.upiId, paymentConfig.payeeName]);

  // Generate real scannable QR code data URL whenever UPI URI changes
  useEffect(() => {
    let active = true;
    if (!upiUri) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [upiUri]);

  const handleSaveUpi = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = upiDraft.trim();
    if (!cleaned) {
      setUpiError(
        isHi ? 'Apni asli UPI ID daalo (example: name@ybl).' : 'Please enter a valid UPI ID (example: name@ybl).'
      );
      return;
    }
    if (!UPI_REGEX.test(cleaned)) {
      setUpiError(
        isHi
          ? 'UPI ID sahi format mein nahi hai (jaise yourname@okaxis ya 9876543210@ybl).'
          : 'Invalid UPI ID format. Use a handle like yourname@okaxis or 9876543210@ybl.'
      );
      return;
    }
    setUpiError('');
    onSavePaymentConfig({
      upiId: cleaned,
      payeeName: payeeDraft.trim() || OWNER_INFO.name,
      whatsapp: whatsappDraft.replace(/[^\d+]/g, ''),
    });
    setUpiSavedMsg(true);
    window.setTimeout(() => setUpiSavedMsg(false), 2200);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OWNER_INFO.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Ignore clipboard denial
    }
  };

  const handleCopyUpi = async () => {
    if (!hasValidSavedUpi) return;
    try {
      await navigator.clipboard.writeText(paymentConfig.upiId.trim());
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // Ignore clipboard denial
    }
  };

  const normalizedWhatsapp = paymentConfig.whatsapp.replace(/[^\d]/g, '');
  const proofBody = `Hi ${OWNER_INFO.name},\n\nI have paid ₹${OWNER_INFO.planPriceInr} via UPI for ${OWNER_INFO.planName} (1 month).\nUPI ID paid to: ${paymentConfig.upiId || 'N/A'}\nUTR / Ref Number: ${utrNumber.trim() || '[Enter UTR]'}\nMy Email: ${customerEmail.trim() || '[Enter Email]'}\n\nPlease activate my Pro access. Thanks!`;

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-8 px-4 py-6 sm:px-6 lg:py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800/80">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Simple Monthly Pricing
            <span aria-hidden="true"> · </span>
            Owned by {OWNER_INFO.name}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Subscription Plans
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {isHi
              ? 'Home Row se free start karo, aur poora typing course ₹300/month mein direct UPI payment se unlock karo.'
              : 'Start learning the home row for free. Upgrade to KeyRaftar Pro for ₹300 per month with direct UPI payment.'}
          </p>
        </div>

        <div
          className="flex w-fit items-center rounded-lg border border-slate-200 bg-white p-0.5 shrink-0 dark:border-slate-800 dark:bg-[#161b22]"
          role="group"
          aria-label="Guide language"
        >
          <button
            type="button"
            onClick={() => onToggleLang('en')}
            className={[
              'rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
              lang === 'en'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
            ].join(' ')}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onToggleLang('hi')}
            className={[
              'rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
              lang === 'hi'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
            ].join(' ')}
          >
            Hinglish
          </button>
        </div>
      </div>

      {/* Two-Column Plan Comparison */}
      <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
        {/* Free Plan */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#161b22]">
          <div>
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                Free Plan
              </h2>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {!isPro ? 'Current plan' : 'Starter'}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="font-mono text-4xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
                ₹0
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400">/ month</span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {isHi
                ? 'Beginners ke liye jo Home Row se shuruat karna chahte hain.'
                : 'Everything you need to build proper home-row hand posture.'}
            </p>

            <ul className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-6 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
              {(isHi ? FREE_FEATURES_HI : FREE_FEATURES_EN).map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            {isPro ? (
              <button
                type="button"
                onClick={onCancelPro}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {isHi ? 'Free User View Preview Karo' : 'Preview Free Plan'}
              </button>
            ) : (
              <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-center text-sm font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                Free Preview Active
              </div>
            )}
          </div>
        </div>

        {/* Pro Plan — ₹300/month */}
        <div className="flex flex-col justify-between rounded-xl border-2 border-blue-600 bg-white p-6 sm:p-8 dark:border-blue-500 dark:bg-[#161b22]">
          <div>
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                {OWNER_INFO.planName}
              </h2>
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {isPro ? 'Active plan' : 'Full access'}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="font-mono text-4xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
                ₹{OWNER_INFO.planPriceInr}
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400">/ month</span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {isHi
                ? 'Complete typing course, sabhi speed tests aur UPI se aasaan payment.'
                : 'Complete curriculum, full speed test suite, and direct UPI checkout.'}
            </p>

            <ul className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-6 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
              {(isHi ? PRO_FEATURES_HI : PRO_FEATURES_EN).map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-col gap-2.5">
            {isPro ? (
              <>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-sm dark:border-emerald-800/80 dark:bg-emerald-950/40">
                  <span className="flex items-center gap-2 font-medium text-emerald-800 dark:text-emerald-300">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    {subscription.isOwner
                      ? `Owner Pro Active · ${OWNER_INFO.name}`
                      : 'Pro Active · ₹300/month'}
                  </span>
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {subscription.isOwner ? 'Free' : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCheckout(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  {isHi ? 'UPI Payment Screen Dekho (₹300)' : 'Preview UPI Payment Screen (₹300)'}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setShowCheckout(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <QrCode className="h-4 w-4" />
                  {isHi
                    ? `Pay ₹${OWNER_INFO.planPriceInr} via UPI`
                    : `Pay ₹${OWNER_INFO.planPriceInr} via UPI`}
                </button>
                <button
                  type="button"
                  onClick={onActivatePro}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  {isHi ? 'Owner Pro Wapas On Karo' : 'Return to Owner Pro Access'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Owner UPI Setup & Live QR Preview Card */}
      <section className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12 dark:border-slate-800 dark:bg-[#161b22]">
        <div className="lg:col-span-7">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isHi ? 'Owner Payment Setup' : 'Owner Payment Setup'}
            <span aria-hidden="true"> · </span>
            {OWNER_INFO.name}
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            {isHi ? 'Apni UPI ID Set Karo' : 'Configure Your UPI ID'}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isHi
              ? 'Yahan apni asli Google Pay / PhonePe / Paytm UPI ID save karo. Usse ₹300 ka live scannable QR code aur direct payment link ban jayega.'
              : 'Enter your real Google Pay, PhonePe, or Paytm UPI ID to generate a scannable ₹300 QR code and mobile pay link automatically.'}
          </p>

          <form onSubmit={handleSaveUpi} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="owner-upi-id"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                UPI ID (required)
              </label>
              <input
                id="owner-upi-id"
                type="text"
                value={upiDraft}
                onChange={(e) => {
                  setUpiDraft(e.target.value);
                  if (upiError) setUpiError('');
                }}
                placeholder="example: yourname@ybl"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              {upiError && (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {upiError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="owner-payee-name"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Payee Name
              </label>
              <input
                id="owner-payee-name"
                type="text"
                value={payeeDraft}
                onChange={(e) => setPayeeDraft(e.target.value)}
                placeholder="Sumit Kumar"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="owner-whatsapp"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                WhatsApp Number (optional)
              </label>
              <input
                id="owner-whatsapp"
                type="tel"
                value={whatsappDraft}
                onChange={(e) => setWhatsappDraft(e.target.value)}
                placeholder="919876543210"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
              >
                {isHi ? 'Save UPI Details' : 'Save UPI Details'}
              </button>
              {upiSavedMsg && (
                <span className="flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  {isHi ? 'Saved! QR code ready hai.' : 'Saved — QR code updated.'}
                </span>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {isHi
                  ? 'Abhi ye browser storage mein save hota hai.'
                  : 'Stored locally in this browser.'}
              </span>
            </div>
          </form>
        </div>

        {/* Live QR Preview */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center lg:col-span-5 dark:border-slate-700 dark:bg-slate-900/40">
          {hasValidSavedUpi && qrDataUrl ? (
            <>
              <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
                <img
                  src={qrDataUrl}
                  alt={`UPI QR Code to pay ₹${OWNER_INFO.planPriceInr} to ${paymentConfig.payeeName}`}
                  className="h-44 w-44"
                />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                ₹{OWNER_INFO.planPriceInr} · {paymentConfig.payeeName}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                  {paymentConfig.upiId}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  {copiedUpi ? 'Copied' : 'Copy'}
                </button>
              </div>
              <a
                href={upiUri}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {isHi ? 'UPI App Mein Kholein' : 'Open UPI App (₹300)'}
              </a>
            </>
          ) : (
            <div className="flex flex-col items-center py-6">
              <QrCode className="h-10 w-10 text-slate-400 dark:text-slate-600" />
              <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                {isHi ? 'Abhi UPI ID add nahi hui hai' : 'No UPI ID configured yet'}
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {isHi
                  ? 'Left form mein apni asli UPI ID daalo — yahan turant ₹300 ka scannable QR code aa jayega.'
                  : 'Enter your real UPI ID on the left to generate a live scannable ₹300 QR code.'}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Owner Details Footer Card */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-[#161b22]">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Website Owner & Creator</p>
          <h3 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            {OWNER_INFO.name}
          </h3>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            {isHi
              ? 'Subscription proof ya help ke liye seedha email karein:'
              : 'For payment confirmation or support, contact directly:'}{' '}
            <span className="font-mono text-slate-900 dark:text-slate-200">{OWNER_INFO.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Copy className="h-3.5 w-3.5" />
            {copiedEmail ? 'Copied!' : 'Copy Email'}
          </button>
          <a
            href={`mailto:${OWNER_INFO.email}?subject=${encodeURIComponent(
              `KeyRaftar Pro Subscription (₹${OWNER_INFO.planPriceInr}/month)`
            )}`}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            <Mail className="h-3.5 w-3.5" />
            Email Owner
          </a>
        </div>
      </div>

      {/* UPI Checkout Modal */}
      {showCheckout && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-title"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#161b22]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {OWNER_INFO.planName} · ₹{OWNER_INFO.planPriceInr}/month
                </p>
                <h2
                  id="checkout-title"
                  className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-slate-100"
                >
                  {isHi ? 'UPI se ₹300 Pay Karein' : 'Pay ₹300 via UPI'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCheckout(false)}
                aria-label="Close"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {hasValidSavedUpi ? (
              <>
                <div className="mt-4 flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-900/60">
                  {qrDataUrl && (
                    <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                      <img
                        src={qrDataUrl}
                        alt="UPI Payment QR Code"
                        className="h-40 w-40"
                      />
                    </div>
                  )}
                  <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {paymentConfig.payeeName}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                      {paymentConfig.upiId}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="rounded px-1.5 py-0.5 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/60"
                    >
                      {copiedUpi ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <a
                    href={upiUri}
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open GPay / PhonePe / Paytm (₹{OWNER_INFO.planPriceInr})
                  </a>
                </div>

                <div className="mt-4 flex flex-col gap-3">
                  <div>
                    <label
                      htmlFor="checkout-utr"
                      className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      {isHi
                        ? 'Payment ke baad UTR / Reference No. daalein'
                        : 'UTR / Transaction Reference Number'}
                    </label>
                    <input
                      id="checkout-utr"
                      type="text"
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value)}
                      placeholder="12-digit UTR number"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="checkout-email"
                      className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Your Email (for confirmation)
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <a
                    href={`mailto:${OWNER_INFO.email}?subject=${encodeURIComponent(
                      `KeyRaftar Pro UPI Payment Proof (₹${OWNER_INFO.planPriceInr})`
                    )}&body=${encodeURIComponent(proofBody)}`}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                  >
                    <Mail className="h-4 w-4" />
                    Send Payment Proof by Email
                  </a>

                  {normalizedWhatsapp.length >= 10 && (
                    <a
                      href={`https://wa.me/${normalizedWhatsapp}?text=${encodeURIComponent(
                        proofBody
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send Proof on WhatsApp
                    </a>
                  )}
                </div>

                <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {isHi
                    ? 'Payment receive hote hi owner Sumit Kumar aapka Pro access verify karke activate karenge.'
                    : 'Pro access is manually verified by Sumit Kumar after receiving your UPI transaction reference.'}
                </p>
              </>
            ) : (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-200">
                <p className="font-medium">
                  {isHi ? 'UPI ID abhi set nahi ki gayi hai' : 'Owner UPI ID is not configured yet'}
                </p>
                <p className="mt-1 text-xs leading-relaxed opacity-90">
                  {isHi
                    ? 'Is window ko band karke "Configure Your UPI ID" section mein apni asli UPI ID save karo, tabhi yahan ₹300 ka QR code aur pay button dikhega.'
                    : 'Close this dialog and save your real UPI ID in the "Configure Your UPI ID" section below so customers get the correct QR code and pay link.'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowCheckout(false)}
                  className="mt-3 rounded-lg bg-amber-900 px-4 py-2 text-xs font-medium text-white hover:bg-amber-800 dark:bg-amber-200 dark:text-amber-950"
                >
                  {isHi ? 'UPI ID Add Karne Jao' : 'Go Add UPI ID'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
