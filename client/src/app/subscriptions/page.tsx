"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import {
  getVisiblePlansForRole,
  PaymentMethod,
  PlanItem,
  validatePaymentInput,
} from "@/lib/subscriptions";

export default function SubscriptionsPage() {
  const { user, hydrate } = useAuthStore();
  const [activePlan, setActivePlan] = useState("free");
  const [notice, setNotice] = useState("");
  const [checkoutPlan, setCheckoutPlan] = useState<PlanItem | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [paymentError, setPaymentError] = useState("");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [referenceId, setReferenceId] = useState("");

  useEffect(() => {
    hydrate();
    const saved = localStorage.getItem("talentpulse_subscription_plan");
    if (saved) setActivePlan(saved);
  }, [hydrate]);

  const visiblePlans = getVisiblePlansForRole(user?.role);

  const handlePlanClick = (plan: PlanItem) => {
    setNotice("");
    setPaymentError("");
    if (plan.amountInr === 0) {
      setActivePlan(plan.id);
      localStorage.setItem("talentpulse_subscription_plan", plan.id);
      setNotice(`${plan.name} is active on your account.`);
      return;
    }
    if (!user) {
      setNotice("Please login as a Job Seeker or Recruiter to purchase a paid subscription.");
      return;
    }
    setCheckoutPlan(plan);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutPlan) return;

    const err = validatePaymentInput(paymentMethod, {
      upiId,
      cardNumber,
      expiry,
      cvv,
      accountHolder,
      referenceId,
    });
    if (err) {
      setPaymentError(err);
      return;
    }

    setActivePlan(checkoutPlan.id);
    localStorage.setItem("talentpulse_subscription_plan", checkoutPlan.id);
    const methodLabel =
      paymentMethod === "upi"
        ? "UPI"
        : paymentMethod === "card"
        ? "Debit/Credit Card"
        : "Bank Transfer";
    setNotice(
      `Payment Successful via ${methodLabel}! ${checkoutPlan.name} (${checkoutPlan.price}${checkoutPlan.period}) is now active.`
    );
    setCheckoutPlan(null);
    setPaymentError("");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            {user?.role === "RECRUITER"
              ? "Recruiter Plans"
              : user?.role === "SEEKER"
              ? "Job Seeker Plans"
              : "Premium Plans & Perks"}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            TalentPulse AI Subscriptions
          </h1>
          <p className="text-sm text-slate-500">
            {user?.role === "SEEKER"
              ? "Starter Free is included. Upgrade to Pro Job Seeker via UPI, Card, or Bank Transfer."
              : user?.role === "RECRUITER"
              ? "Starter Free is included. Upgrade to Recruiter Premium via UPI, Card, or Bank Transfer."
              : "Choose your role plan to unlock AI career acceleration or hiring tools."}
          </p>
        </div>
        <Link href="/jobs" className="text-xs font-semibold text-indigo-600 hover:underline">
          Browse Active Jobs &rarr;
        </Link>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          {notice}
        </div>
      )}

      <div className={`grid gap-6 ${visiblePlans.length === 2 ? "md:grid-cols-2" : "lg:grid-cols-3"}`}>
        {visiblePlans.map((plan) => {
          const isCurrent = activePlan === plan.id;
          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 shadow-xs transition ${
                plan.highlight
                  ? "border-indigo-500 bg-white ring-1 ring-indigo-500/20"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                    {plan.badge}
                  </span>
                  {isCurrent && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      Current Plan
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-extrabold text-slate-900">{plan.name}</h2>
                <p className="mt-1 text-xs text-slate-500">{plan.description}</p>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900">{plan.price}</span>
                  <span className="text-xs text-slate-500">{plan.period}</span>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Aap ko yeh milega:
                  </p>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <span className="font-bold text-emerald-600">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handlePlanClick(plan)}
                className={`mt-6 w-full rounded-xl py-2.5 text-xs font-bold transition ${
                  isCurrent
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                    : plan.highlight
                    ? "bg-indigo-600 text-white hover:bg-indigo-700"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                {isCurrent
                  ? "Active Plan ✓"
                  : plan.amountInr === 0
                  ? `Switch to ${plan.name}`
                  : `Pay ${plan.price} & Upgrade`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Payment Checkout Modal */}
      {checkoutPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Complete Payment — {checkoutPlan.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Amount Payable: <strong>{checkoutPlan.price} {checkoutPlan.period}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod("upi");
                  setPaymentError("");
                }}
                className={`rounded-xl border py-2 transition ${
                  paymentMethod === "upi"
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                UPI
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod("card");
                  setPaymentError("");
                }}
                className={`rounded-xl border py-2 transition ${
                  paymentMethod === "card"
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                Debit / Credit Card
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod("bank");
                  setPaymentError("");
                }}
                className={`rounded-xl border py-2 transition ${
                  paymentMethod === "bank"
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                Bank Transfer
              </button>
            </div>

            {paymentError && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {paymentError}
              </div>
            )}

            <form onSubmit={handleConfirmPayment} className="mt-4 space-y-3 text-sm">
              {paymentMethod === "upi" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    UPI ID (GPay / PhonePe / Paytm)
                  </label>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@oksbi"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {paymentMethod === "card" && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Card Number (16 digits)
                    </label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4111 2222 3333 4444"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        required
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        placeholder="12/28"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        CVV
                      </label>
                      <input
                        type="password"
                        required
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        placeholder="123"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </>
              )}

              {paymentMethod === "bank" && (
                <>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                    Bank: <strong>HDFC Bank</strong> · A/C: <strong>50200099118822</strong> · IFSC:{" "}
                    <strong>HDFC0000240</strong>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Account Holder Name
                    </label>
                    <input
                      type="text"
                      required
                      value={accountHolder}
                      onChange={(e) => setAccountHolder(e.target.value)}
                      placeholder="Your Full Name"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      NEFT / IMPS / UTR Reference Number
                    </label>
                    <input
                      type="text"
                      required
                      value={referenceId}
                      onChange={(e) => setReferenceId(e.target.value)}
                      placeholder="UTR99887766"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 outline-none focus:border-indigo-500"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Pay {checkoutPlan.price} &amp; Activate
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
