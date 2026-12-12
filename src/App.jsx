import { useState, useEffect, useRef } from "react";
import {
  Home,
  DollarSign,
  CalendarCheck,
  Clock,
  Calendar as CalendarIcon,
  CreditCard,
  Building2,
  Briefcase,
} from "lucide-react";

// ============================================================================
// CONSTANTS & HELPER FUNCTIONS
// Pure data and formatting helpers live outside components so they aren't
// recreated on every render.
// ============================================================================
const TZ = "America/Chicago";
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TODAY_KEY = "2026-12-8";
const DAY_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_LABELS = {
  Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday",
  Fri: "Friday", Sat: "Saturday", Sun: "Sunday",
};

const SCREENS = [
  { id: "home", label: "Home", Icon: Home },
  { id: "terms", label: "My Terms", badge: "New", Icon: DollarSign },
  { id: "bookings", label: "Bookings", Icon: CalendarCheck },
  { id: "clock", label: "Clock In", badge: "New", Icon: Clock },
  { id: "calendar", label: "Calendar", badge: "New", Icon: CalendarIcon },
  { id: "pay", label: "Pay", Icon: CreditCard },
  { id: "practices", label: "Practices", badge: "New tab", Icon: Building2 },
  { id: "practiceview", label: "For Practices", Icon: Briefcase },
];

const INITIAL_DAY_HOURS = { Mon: 8, Tue: 8, Wed: 0, Thu: 8, Fri: 6, Sat: 0, Sun: 0 };
const INITIAL_DAY_STATE = { Mon: true, Tue: true, Wed: false, Thu: true, Fri: true, Sat: false, Sun: false };
const INITIAL_DAY_WINDOWS = {
  Mon: "8 AM – 5 PM", Tue: "8 AM – 5 PM", Wed: "",
  Thu: "8 AM – 5 PM", Fri: "8 AM – 2 PM", Sat: "", Sun: "",
};
const BOOKED_BY_DAY = {
  Thu: "Brightpath Dental",
  Fri: "Lakeside Family Dentistry",
  Mon: "Northgate Dental Studio",
};

const INITIAL_CAL_SHIFTS = {
  "2026-12-5": [{ practice: "SmileCraft Dental — Joliet", time: "9:00 AM – 2:00 PM", detail: "$65 + $15 weekend boost", total: "$400", status: "paid" }],
  "2026-12-10": [{ practice: "Brightpath Dental — Naperville", time: "8:00 AM – 5:00 PM", detail: "At your rate · 11 mi away", total: "$520", status: "booked" }],
  "2026-12-11": [{ practice: "Lakeside Family Dentistry — Bolingbrook", time: "8:00 AM – 2:00 PM", detail: "At your rate · 8 mi away", total: "$390", status: "booked" }],
  "2026-12-14": [{ practice: "Northgate Dental Studio — Downers Grove", time: "8:00 AM – 5:00 PM", detail: "At your rate · 17 mi away", total: "$520", status: "booked" }],
  "2026-12-15": [{ practice: "Riverwalk Dental — Aurora", time: "9:00 AM – 3:00 PM", detail: "Waiting on your reply — see Bookings", total: "$390", status: "request" }],
};

const PRACTICE_OPTIONS = [
  "Brightpath Dental — Naperville",
  "Lakeside Family Dentistry — Bolingbrook",
  "Northgate Dental Studio — Downers Grove",
  "Riverwalk Dental — Aurora",
  "SmileCraft Dental — Joliet",
  "Prairie Path Orthodontics — Wheaton",
];

const HIRING_PRACTICES = [
  { id: "bd", initials: "BD", name: "Brightpath Dental", loc: "Naperville · 11 mi", week: true, dist: 11, needs: "Needs an RDH Thu Dec 10 & Tue Dec 15", detail: "full days, 8–5. Inside your published hours.", tags: [{ label: "General dentistry" }, { label: "Books at your rate" }], cta: "Thu is already booked ✓", goto: "bookings" },
  { id: "sc", initials: "SC", name: "SmileCraft Dental", loc: "Joliet · 6 mi", week: true, dist: 6, needs: "Needs an RDH today, 1–5 PM", detail: "hygienist called out. Same-day boost applies at your rate.", tags: [{ label: "Family practice" }, { label: "+$10 same-day", boost: true }], cta: "Review the request", goto: "home" },
  { id: "lf", initials: "LF", name: "Lakeside Family Dentistry", loc: "Bolingbrook · 8 mi", week: true, dist: 8, needs: "Needs an RDH Fri Dec 11, 8–2", detail: "maternity cover, may extend into January.", tags: [{ label: "Family practice" }, { label: "Repeat booker" }], cta: "Fri is already booked ✓", goto: "bookings" },
  { id: "rw", initials: "RW", name: "Riverwalk Dental", loc: "Aurora · 14 mi", week: false, dist: 14, needs: "Requesting Tue Dec 15, 9–3", detail: "waiting on your reply.", tags: [{ label: "General dentistry" }, { label: "New to DentalMatch" }], cta: "Answer the request", goto: "bookings" },
  { id: "ng", initials: "NG", name: "Northgate Dental Studio", loc: "Downers Grove · 17 mi", week: false, dist: 17, needs: "Needs an RDH Mon Dec 14, full day", detail: "plus two Fridays in January.", tags: [{ label: "Cosmetic + general" }, { label: "Books at your rate" }], cta: "Mon is already booked ✓", goto: "bookings" },
  { id: "pp", initials: "PP", name: "Prairie Path Orthodontics", loc: "Wheaton · 19 mi", week: true, dist: 19, needs: "Needs an RDH Sat Dec 12, 9–1", detail: "weekend rate with your +$15 boost.", tags: [{ label: "Ortho" }, { label: "+$15 weekend", boost: true }], offerButton: true },
];

const LISTED_PRACTICES = [
  { id: "gp", initials: "GP", name: "Gentle Pines Dental", loc: "Plainfield · 3 mi", note: "Fully staffed — two full-time hygienists. Last booked a temp in October, for a vacation week.", tags: ["General dentistry", "4.9 ★ practice rating"], defaultFollowing: false },
  { id: "mk", initials: "MK", name: "Maple & King Dental", loc: "Naperville · 10 mi", note: "No temp needs posted. Office manager says they usually need cover around spring break and summer vacations.", tags: ["Family practice", "Seasonal needs"], defaultFollowing: true },
  { id: "wd", initials: "WD", name: "Willow Dental Care", loc: "Romeoville · 7 mi", note: "Just joined DentalMatch to build a backup list before their hygienist's maternity leave in March.", tags: ["General dentistry", "Planning ahead"], defaultFollowing: false },
  { id: "cd", initials: "CD", name: "Cedar Dental Group", loc: "Lockport · 12 mi", note: "Fully staffed. Booked temps twice last year — both times with less than a week's notice.", tags: ["Multi-doctor practice", "Short-notice history"], defaultFollowing: false },
  { id: "sk", initials: "SK", name: "Sunny Kids Dentistry", loc: "Bolingbrook · 9 mi", note: "Pediatric office, staffed through the holidays. Needs spike when school is out — June through August.", tags: ["Pediatrics", "Summer demand"], defaultFollowing: false },
  { id: "hd", initials: "HD", name: "Heritage Dental Arts", loc: "Wheaton · 18 mi", note: "Boutique practice, one hygienist. Listed so they have a vetted backup the day she calls out.", tags: ["Cosmetic", "Backup list"], defaultFollowing: false },
];

function fmt(n) { return n.toLocaleString("en-US"); }
function money(n) { return "$" + n.toFixed(2); }
function dkey(y, m, d) { return `${y}-${m + 1}-${d}`; }
function hourLabel(h) {
  const ap = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:00 ${ap}`;
}

function chicagoTime(date, withSeconds) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hour: "numeric", minute: "2-digit",
    second: withSeconds ? "2-digit" : undefined, hour12: true,
  }).format(date);
}
function chicagoTimeZone(date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hour: "numeric", timeZoneName: "short",
  }).formatToParts(date);
  const found = parts.find((p) => p.type === "timeZoneName");
  return found ? found.value : "CT";
}
function chicagoDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, weekday: "long", month: "long", day: "numeric", year: "numeric",
  }).format(date);
}
function fmtDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const sec = totalSec % 60;
  return `${h}:${m < 10 ? "0" : ""}${m}:${sec < 10 ? "0" : ""}${sec}`;
}
function encodeShift(payload) {
  const json = JSON.stringify(payload);
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeShift(code) {
  let b64 = code.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  return JSON.parse(decodeURIComponent(escape(atob(b64))));
}
function lunchLabel(periods, totalMs) {
  if (!periods.length) return "No lunch break taken";
  const ranges = periods.map((p) => `${chicagoTime(p.start, false)} – ${chicagoTime(p.end, false)}`).join(", ");
  return `${ranges} · ${fmtDuration(totalMs)} total`;
}
function shiftTotals(p) {
  const worked = p.w;
  const gross = (worked / 3600000) * p.r;
  const fee = gross * 0.15;
  return {
    practice: p.p, pro: p.n, id: p.id,
    date: chicagoDate(new Date(p.i)),
    inAt: `${chicagoTime(new Date(p.i), false)} ${chicagoTimeZone(new Date(p.i))}`,
    outAt: `${chicagoTime(new Date(p.o), false)} ${chicagoTimeZone(new Date(p.o))}`,
    lunch: lunchLabel(p.lp.map((r) => ({ start: new Date(r[0]), end: new Date(r[1]) })), p.l),
    hours: `${fmtDuration(worked)} (${(worked / 3600000).toFixed(2)} hrs)`,
    rate: `${money(p.r)}/hr`,
    gross, fee, net: gross - fee,
  };
}

// ============================================================================
// REUSABLE UI COMPONENT: ToggleSwitch
// Props: pressed (boolean), onToggle (callback), label (aria-label)
// ============================================================================
function ToggleSwitch({ pressed, onToggle, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pressed}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-7 w-13 shrink-0 rounded-full border transition-colors ${
        pressed ? "border-sky-500 bg-sky-500" : "border-slate-300 bg-slate-200"
      }`}
    >
      <span
        className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
          pressed ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

// ============================================================================
// SCREEN 1: HomeScreen
// ============================================================================
function HomeScreen({
  rate, offeredHours, offeredDays, bookedCount, dayState, dayWindows,
  clockState, clockNowStr, workedMsVal, lunchMsVal, clockPractice,
  onHomeClockAction, onGoto, homeReqStatus, onAcceptHomeReq, onDeclineHomeReq,
}) {
  const homeBtnLabel =
    clockState === "idle" ? "Clock in"
    : clockState === "working" ? "Start lunch break"
    : clockState === "lunch" ? "End lunch break"
    : "Send shift link";

  const homeStatusText =
    clockState === "idle" ? "Not clocked in"
    : clockState === "working" ? `On shift at ${clockPractice} · worked ${fmtDuration(workedMsVal)}`
    : clockState === "lunch" ? `On lunch break · ${fmtDuration(lunchMsVal)} so far`
    : `Shift complete · worked ${fmtDuration(workedMsVal)} · link ready to send the practice`;

  return (
    <section aria-label="Hygienist home" className="space-y-4">
      <div>
        <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-blue-800">
          Signed in as Jordan M., RDH · Plainfield, IL
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Your week, on your terms
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
          You post the hours. You set the rate. Practices book you — and you get paid through Stripe. No agency middleman quoting your price for you.
        </p>
      </div>

      {/* Live clock strip */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="min-w-[180px] flex-1">
          <div className="text-xs font-bold text-slate-500">Chicago time now · Central</div>
          <div className="text-2xl font-extrabold tabular-nums text-slate-900">{clockNowStr}</div>
          <div className="text-xs text-slate-500">{homeStatusText}</div>
        </div>
        <button
          type="button"
          onClick={onHomeClockAction}
          className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-sky-600"
        >
          {homeBtnLabel}
        </button>
        <button
          type="button"
          onClick={() => onGoto("clock")}
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-slate-100"
        >
          Time clock
        </button>
      </div>

      {/* 4 KPI Stat cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Your rate</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">${rate}/hr</div>
          <button type="button" onClick={() => onGoto("terms")} className="mt-1 text-xs font-bold text-sky-600 underline">
            Change it anytime →
          </button>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Hours offered</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">{offeredHours} hrs</div>
          <div className="mt-1 text-xs text-slate-500">Across {offeredDays} days this week</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Booked shifts</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">{bookedCount}</div>
          <div className="mt-1 text-xs text-slate-500">Next: Thu Dec 10, 8 AM</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">On the way to you</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">$1,240</div>
          <div className="mt-1 text-xs text-slate-500">Via Stripe · next payout Fri</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-4">
          {/* Open hours card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-extrabold text-slate-900">Your open hours</h3>
              <button
                type="button"
                onClick={() => onGoto("terms")}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Edit hours
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              These blocks are live. Any practice on DentalMatch can book them at your rate.
            </p>
            <div className="mt-3 divide-y divide-dashed divide-slate-200">
              {DAY_ORDER.filter((d) => dayState[d]).length === 0 ? (
                <p className="py-3 text-xs text-slate-500">
                  No hours published. Turn on a day in My Terms to start getting booked.
                </p>
              ) : (
                DAY_ORDER.filter((d) => dayState[d]).map((d) => {
                  const booked = BOOKED_BY_DAY[d];
                  return (
                    <div key={d} className="flex items-center gap-3 py-2.5">
                      <div className="min-w-[105px]">
                        <strong className="block text-sm text-slate-900">{DAY_LABELS[d]}</strong>
                        <span className="text-xs text-slate-500">{dayWindows[d]}</span>
                      </div>
                      <div className="flex-1 text-xs text-slate-600">
                        {booked ? `Booked by ${booked}` : "Open — visible to all practices"}
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          booked ? "bg-blue-50 text-blue-800" : "bg-sky-50 text-sky-700"
                        }`}
                      >
                        {booked ? "Booked" : "Open"}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* New booking request card */}
          {homeReqStatus !== "declined" && (
            <div
              className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition ${
                homeReqStatus === "accepted" ? "opacity-70" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-slate-900">New booking request</h3>
                <span className="rounded-full bg-sky-500 px-2.5 py-0.5 text-xs font-bold text-white">
                  Same-day +$10 applied
                </span>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-extrabold text-blue-800">
                  SM
                </div>
                <div>
                  <strong className="text-sm text-slate-900">SmileCraft Dental — Joliet</strong>
                  <div className="text-xs text-slate-600">
                    Wants you <strong>today, 1:00–5:00 PM</strong> (4 hrs) at your rate + same-day boost
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="text-base font-extrabold text-slate-900">
                  ${rate + 10}/hr · ${(rate + 10) * 4} total
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={homeReqStatus === "accepted"}
                    onClick={onDeclineHomeReq}
                    className="rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    disabled={homeReqStatus === "accepted"}
                    onClick={onAcceptHomeReq}
                    className="rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-sky-600 disabled:opacity-60"
                  >
                    {homeReqStatus === "accepted" ? "Accepted ✓" : "Accept shift"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {/* Hero CTA */}
          <div className="rounded-2xl bg-blue-700 p-6 text-white shadow-sm">
            <h2 className="text-xl font-extrabold">You're the one offering now</h2>
            <p className="mt-1.5 text-sm text-sky-100">
              Practices used to post a shift and name the price. Now you publish your hours and your rate — practices come to you.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onGoto("terms")}
                className="rounded-xl bg-sky-100 px-4 py-2.5 text-sm font-extrabold text-blue-800 hover:bg-white"
              >
                Set my rate &amp; hours
              </button>
              <button
                type="button"
                onClick={() => onGoto("practices")}
                className="rounded-xl border border-white/50 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-white/10"
              >
                Browse practices
              </button>
            </div>
          </div>

          {/* Stripe summary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="inline-flex items-center gap-2 text-sm font-extrabold text-blue-800">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-700 text-xs text-white">S</span>
              Paid through Stripe
            </div>
            <div className="mt-3 divide-y divide-dashed divide-slate-200">
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <strong className="block text-sm text-slate-900">Available balance</strong>
                  <span className="text-xs text-slate-500">Ready to cash out to your bank</span>
                </div>
                <span className="text-lg font-extrabold text-slate-900">$486.00</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <strong className="block text-sm text-slate-900">Pending</strong>
                  <span className="text-xs text-slate-500">2 shifts clearing · lands Friday</span>
                </div>
                <span className="text-lg font-extrabold text-slate-900">$1,240.00</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onGoto("pay")}
              className="mt-3 w-full rounded-xl bg-blue-700 py-2.5 text-sm font-bold text-white hover:bg-sky-600"
            >
              See payouts &amp; cash out
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// SCREEN 2: TermsScreen
// ============================================================================
function TermsScreen({
  rate, onRateChange, boosts, onToggleBoost, dayState, dayHours,
  onToggleDay, offeredHours, startHour, endHour, onStartHourChange, onEndHourChange,
  radius, onRadiusChange, publishState, onPublish,
}) {
  return (
    <section aria-label="Set your rate and hours" className="space-y-4">
      <div>
        <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-blue-800">
          Hygienist · My terms
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          You set the rate. You set the hours.
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
          Instead of answering postings at a practice's price, you publish what you charge and when you're available. Practices book on your terms.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-4">
          {/* Rate slider */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900">Your hourly rate</h3>
            <p className="mt-1 text-xs text-slate-500">
              Shown to every practice next to your name. Bookings already made keep the rate they were booked at.
            </p>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-5xl font-extrabold text-blue-700">${rate}</span>
              <span className="text-base font-bold text-slate-500">/ hour</span>
            </div>
            <input
              type="range"
              min="58"
              max="95"
              step="1"
              value={rate}
              onChange={(e) => onRateChange(parseInt(e.target.value, 10))}
              aria-label="Hourly rate in dollars"
              className="mt-2 w-full accent-sky-500"
            />
            <div className="flex justify-between text-xs font-bold text-slate-400">
              <span>$58 floor</span>
              <span>Chicago RDH range</span>
              <span>$95</span>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              The $58/hr floor keeps rates sustainable for everyone on the platform. There's no ceiling — scarce skills and short notice earn more.
            </p>
          </div>

          {/* Boost switches */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900">Rate boosts</h3>
            <p className="mt-1 text-xs text-slate-500">
              Automatic add-ons on top of your rate. Practices see them before they book.
            </p>
            <div className="mt-3 divide-y divide-dashed divide-slate-200">
              {[
                { key: "sameDay", title: "Same-day booking", desc: "Booked for today, inside 24 hours", badge: "+$10/hr" },
                { key: "weekend", title: "Weekend & holiday", desc: "Saturdays, Sundays, and holidays", badge: "+$15/hr" },
                { key: "earlyLate", title: "Early / late hours", desc: "Starts before 7 AM or ends after 6 PM", badge: "+$5/hr" },
              ].map((b) => (
                <div key={b.key} className="flex items-center gap-3 py-3">
                  <div className="flex-1">
                    <strong className="block text-sm text-slate-900">{b.title}</strong>
                    <span className="text-xs text-slate-500">{b.desc}</span>
                  </div>
                  <span className="rounded-full bg-sky-500 px-2.5 py-0.5 text-xs font-bold text-white">
                    {b.badge}
                  </span>
                  <ToggleSwitch
                    pressed={boosts[b.key]}
                    onToggle={() => onToggleBoost(b.key)}
                    label={`Toggle ${b.title}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {/* Available hours */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900">Your available hours</h3>
            <p className="mt-1 text-xs text-slate-500">
              Tap the days you'll work, then set your usual window. Practices can only book inside these blocks.
            </p>
            <div className="mt-4 grid grid-cols-4 gap-1.5 sm:grid-cols-7">
              {DAY_ORDER.map((d) => {
                const on = dayState[d];
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onToggleDay(d)}
                    className={`rounded-xl border py-2 text-center text-xs font-extrabold transition ${
                      on
                        ? "border-blue-700 bg-blue-700 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <div>{d}</div>
                    <div className={`text-[11px] font-semibold ${on ? "text-sky-100" : "text-slate-400"}`}>
                      {on ? `${dayHours[d] || 8} hrs` : "off"}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="start-time" className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Day starts
                </label>
                <select
                  id="start-time"
                  value={startHour}
                  onChange={(e) => onStartHourChange(parseInt(e.target.value, 10))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>{hourLabel(h)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="end-time" className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Day ends
                </label>
                <select
                  id="end-time"
                  value={endHour}
                  onChange={(e) => onEndHourChange(parseInt(e.target.value, 10))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>{hourLabel(h)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-3">
              <label htmlFor="radius" className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                How far you'll travel
              </label>
              <select
                id="radius"
                value={radius}
                onChange={(e) => onRadiusChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
              >
                <option>Within 10 miles of Plainfield</option>
                <option>Within 25 miles of Plainfield</option>
                <option>Within 40 miles of Plainfield</option>
                <option>Anywhere in the Chicago area</option>
              </select>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onPublish}
                className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-600"
              >
                Publish my hours
              </button>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-blue-800">
                {publishState}
              </span>
            </div>
          </div>

          {/* Weekly estimate */}
          <div className="rounded-2xl bg-blue-700 p-5 text-white shadow-sm">
            <div className="text-xs font-extrabold uppercase tracking-wider text-sky-100">
              If every offered hour books
            </div>
            <div className="mt-1 text-3xl font-extrabold">
              ${fmt(offeredHours * rate)} <span className="text-base font-semibold">/ week</span>
            </div>
            <p className="mt-1 text-xs text-sky-100">
              {offeredHours} hrs × ${rate}/hr — paid to you through Stripe, minus the 15% DentalMatch fee already reflected in your payout view. Boosts add on top.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// SCREEN 3: BookingsScreen
// ============================================================================
function BookingsScreen({ rate, reqStatus, onAcceptReq, onDeclineReq }) {
  const bookedShifts = [
    { dow: "Thu", dom: "10", mon: "Dec", practice: "Brightpath Dental — Naperville", desc: "8:00 AM – 5:00 PM · 8 hrs after lunch · 11 mi away", pay: `$${rate}/hr · $${rate * 8}` },
    { dow: "Fri", dom: "11", mon: "Dec", practice: "Lakeside Family Dentistry — Bolingbrook", desc: "8:00 AM – 2:00 PM · 6 hrs · 8 mi away", pay: `$${rate}/hr · $${rate * 6}` },
    { dow: "Mon", dom: "14", mon: "Dec", practice: "Northgate Dental Studio — Downers Grove", desc: "8:00 AM – 5:00 PM · 8 hrs after lunch · 17 mi away", pay: `$${rate}/hr · $${rate * 8}` },
  ];

  return (
    <section aria-label="Bookings" className="space-y-4">
      <div>
        <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-blue-800">
          Hygienist · Bookings
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Shifts booked on your terms
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
          Every shift here was booked inside the hours you published, at the rate you set. Accept or decline requests — declining never hurts your standing.
        </p>
      </div>

      <div className="space-y-3">
        {bookedShifts.map((s) => (
          <div key={s.practice} className="flex gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="w-14 shrink-0 rounded-xl border border-slate-200 bg-slate-50 py-2 text-center">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">{s.dow}</div>
              <div className="text-xl font-extrabold text-slate-900">{s.dom}</div>
              <div className="text-xs font-bold text-slate-500">{s.mon}</div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <strong className="text-sm text-slate-900">{s.practice}</strong>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-800">Booked</span>
              </div>
              <div className="mt-0.5 text-xs text-slate-500">{s.desc}</div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-slate-500">At your rate</span>
                <span className="text-sm font-extrabold text-slate-900">{s.pay}</span>
              </div>
            </div>
          </div>
        ))}

        {reqStatus !== "declined" && (
          <div
            className={`flex gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition ${
              reqStatus === "accepted" ? "opacity-70" : ""
            }`}
          >
            <div className="w-14 shrink-0 rounded-xl border border-slate-200 bg-slate-50 py-2 text-center">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Tue</div>
              <div className="text-xl font-extrabold text-slate-900">15</div>
              <div className="text-xs font-bold text-slate-500">Dec</div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <strong className="text-sm text-slate-900">Riverwalk Dental — Aurora</strong>
                <span className="rounded-full bg-sky-500 px-2.5 py-0.5 text-xs font-bold text-white">
                  Request · reply by tonight
                </span>
              </div>
              <div className="mt-0.5 text-xs text-slate-500">
                Asking for 9:00 AM – 3:00 PM · 6 hrs · inside your published hours
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">${rate}/hr · ${rate * 6}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={reqStatus === "accepted"}
                    onClick={onDeclineReq}
                    className="rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    disabled={reqStatus === "accepted"}
                    onClick={onAcceptReq}
                    className="rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-sky-600 disabled:opacity-60"
                  >
                    {reqStatus === "accepted" ? "Accepted ✓" : "Accept"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="w-14 shrink-0 rounded-xl border border-slate-200 bg-slate-50 py-2 text-center">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Sat</div>
            <div className="text-xl font-extrabold text-slate-900">5</div>
            <div className="text-xs font-bold text-slate-500">Dec</div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <strong className="text-sm text-slate-900">SmileCraft Dental — Joliet</strong>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-blue-800">
                Paid via Stripe ✓
              </span>
            </div>
            <div className="mt-0.5 text-xs text-slate-500">Worked 9:00 AM – 2:00 PM · weekend boost applied</div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-slate-500">${rate} + $15 weekend</span>
              <span className="text-sm font-extrabold text-slate-900">${rate + 15}/hr · ${(rate + 15) * 5}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// SCREEN 4: ClockScreen
// ============================================================================
function ClockScreen({
  rate, clockState, clockNowStr, clockDateStr, clockPractice, onPracticeChange,
  clockInAt, lunchCount, workedMsVal, lunchMsVal, clockLog, completedShift,
  onClockIn, onLunchStart, onLunchEnd, onCompleteShift, onReset,
  onCopyText, onOpenReceipt, completePanelRef,
}) {
  const statusMap = {
    idle: { text: "Not clocked in", cls: "bg-slate-100 text-slate-600" },
    working: { text: "On shift", cls: "bg-sky-50 text-blue-800 border border-sky-200" },
    lunch: { text: "On lunch break", cls: "bg-sky-500 text-white" },
    done: { text: "Shift complete", cls: "bg-sky-50 text-blue-800 border border-sky-200" },
  };
  const st = statusMap[clockState];
  const totals = completedShift ? shiftTotals(completedShift.payload) : null;

  return (
    <section aria-label="Clock in and out" className="space-y-4">
      <div>
        <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-blue-800">
          Hygienist · Time clock
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Clock in. Take lunch. Complete your shift.
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
          Your shift runs on current Central time in Chicago. Clock in when you arrive, track your lunch break, then tap <strong>Complete shift</strong> when you leave to generate a summary link for the practice.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-slate-900">Right now in Chicago</h3>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${st.cls}`}>{st.text}</span>
          </div>

          <div className="py-4 text-center">
            <div className="text-4xl font-extrabold tabular-nums tracking-tight text-slate-900 sm:text-5xl">
              {clockNowStr}
            </div>
            <div className="mt-1 text-sm font-bold text-slate-600">{clockDateStr}</div>
            <div className="mt-0.5 text-xs font-bold text-slate-400">
              Central Time · America/Chicago · 12-hour clock
            </div>
          </div>

          <div className="mt-2">
            <label htmlFor="clock-practice" className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Practice for this shift
            </label>
            <select
              id="clock-practice"
              value={clockPractice}
              disabled={clockState !== "idle"}
              onChange={(e) => onPracticeChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 disabled:opacity-60"
            >
              {PRACTICE_OPTIONS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={clockState !== "idle"}
              onClick={onClockIn}
              className="rounded-xl bg-blue-700 px-3 py-3 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-50"
            >
              Clock in
            </button>
            <button
              type="button"
              disabled={clockState !== "working"}
              onClick={onLunchStart}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
            >
              Start lunch break
            </button>
            <button
              type="button"
              disabled={clockState !== "lunch"}
              onClick={onLunchEnd}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
            >
              End lunch break
            </button>
            <button
              type="button"
              disabled={!(clockState === "working" || clockState === "lunch")}
              onClick={onCompleteShift}
              className="rounded-xl bg-blue-800 px-3 py-3 text-sm font-bold text-white hover:bg-blue-900 disabled:opacity-50"
            >
              {clockState === "done" ? "Shift completed ✓" : "Complete shift"}
            </button>
          </div>

          {clockState === "done" && (
            <button
              type="button"
              onClick={onReset}
              className="mt-3 w-full rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Start a new shift
            </button>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Time worked</div>
              <div className="mt-0.5 text-xl font-extrabold tabular-nums text-slate-900">{fmtDuration(workedMsVal)}</div>
              <div className="text-xs text-slate-500">Lunch not counted</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Lunch break</div>
              <div className="mt-0.5 text-xl font-extrabold tabular-nums text-slate-900">{fmtDuration(lunchMsVal)}</div>
              <div className="text-xs text-slate-500">
                {clockState === "lunch"
                  ? "On lunch now"
                  : lunchCount
                  ? `${lunchCount} lunch ${lunchCount === 1 ? "break" : "breaks"} taken`
                  : "No lunch taken yet"}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Clocked in</div>
              <div className="mt-0.5 text-base font-extrabold tabular-nums text-slate-900">
                {clockInAt ? `${chicagoTime(clockInAt, false)} ${chicagoTimeZone(clockInAt)}` : "—"}
              </div>
              <div className="text-xs text-slate-500">Central time</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Estimated pay</div>
              <div className="mt-0.5 text-xl font-extrabold tabular-nums text-slate-900">
                ${((workedMsVal / 3600000) * rate).toFixed(2)}
              </div>
              <div className="text-xs text-slate-500">At ${rate}/hr, before 15% fee</div>
            </div>
          </div>

          {completedShift && totals && (
            <div
              ref={completePanelRef}
              className="mt-4 rounded-2xl border border-sky-200 bg-sky-50 p-4"
              aria-live="polite"
            >
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-blue-800">
                Shift complete ✓
              </span>
              <h3 className="mt-2 text-base font-extrabold text-slate-900">
                Your link for the practice is ready
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Send this link to <strong>{totals.practice}</strong> so they can review your hours and approve pay.
              </p>

              <div className="mt-3 divide-y divide-dashed divide-sky-200 text-xs">
                {[
                  ["Practice", totals.practice],
                  ["Date", totals.date],
                  ["Clocked in", totals.inAt],
                  ["Lunch break", totals.lunch],
                  ["Clocked out", totals.outAt],
                  ["Total hours worked", totals.hours],
                  ["Your rate", totals.rate],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 py-1.5">
                    <span className="text-slate-600">{k}</span>
                    <span className="text-right font-bold text-slate-900">{v}</span>
                  </div>
                ))}
                <div className="flex justify-between gap-3 py-2">
                  <span className="font-extrabold text-slate-900">Expected pay</span>
                  <span className="text-base font-extrabold text-blue-700">{money(totals.gross)}</span>
                </div>
                <div className="flex justify-between gap-3 py-1.5">
                  <span className="text-slate-600">DentalMatch fee (15%)</span>
                  <span className="font-bold text-slate-900">−{money(totals.fee)}</span>
                </div>
                <div className="flex justify-between gap-3 py-1.5">
                  <span className="text-slate-600">Your expected payout via Stripe</span>
                  <span className="font-bold text-slate-900">{money(totals.net)}</span>
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={completedShift.link}
                  onClick={(e) => e.target.select()}
                  aria-label="Completed shift link"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                />
                <button
                  type="button"
                  onClick={() => onCopyText(completedShift.link, "Link copied — paste it into a text or email.")}
                  className="rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-600"
                >
                  Copy
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2">
                <a
                  href={`sms:?&body=${encodeURIComponent(completedShift.message)}`}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-center text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  Text it to the practice
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(`Completed shift — ${totals.date} · ${totals.hours} · ${money(totals.gross)}`)}&body=${encodeURIComponent(completedShift.message)}`}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-center text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  Email it to the practice
                </a>
                <button
                  type="button"
                  onClick={() => onCopyText(completedShift.message, "Message copied — hours, expected pay, and link included.")}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  Copy message
                </button>
                <button
                  type="button"
                  onClick={() => onOpenReceipt(completedShift.payload)}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  Preview what they see
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900">Today's time log</h3>
            <p className="mt-0.5 text-xs text-slate-500">Every tap is stamped with the Chicago time it happened.</p>
            <div className="mt-3 divide-y divide-dashed divide-slate-200">
              {clockLog.length === 0 ? (
                <p className="py-3 text-xs text-slate-500">
                  Nothing yet — tap <strong>Clock in</strong> when you arrive at the practice and your shift starts here.
                </p>
              ) : (
                clockLog.map((e, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 py-2.5">
                    <div>
                      <strong className="block text-sm text-slate-900">{e.label}</strong>
                      <span className="text-xs text-slate-500">{e.detail}</span>
                    </div>
                    <span className="whitespace-nowrap text-xs font-extrabold tabular-nums text-slate-900">
                      {chicagoTime(e.at, true)} {chicagoTimeZone(e.at)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900">How the hours add up</h3>
            <div className="mt-3 divide-y divide-dashed divide-slate-200 text-xs">
              <div className="py-2.5">
                <strong className="block text-sm text-slate-900">Clock in to Complete shift</strong>
                <span className="text-slate-500">Your full time at the practice in Central time.</span>
              </div>
              <div className="py-2.5">
                <strong className="block text-sm text-slate-900">Minus your lunch break</strong>
                <span className="text-slate-500">Lunch doesn't count toward paid hours.</span>
              </div>
              <div className="py-2.5">
                <strong className="block text-sm text-slate-900">Complete shift &amp; send the link</strong>
                <span className="text-slate-500">Creates a link to text or email the practice for approval.</span>
              </div>
              <div className="py-2.5">
                <strong className="block text-sm text-slate-900">Paid through Stripe</strong>
                <span className="text-slate-500">Worked hours × your rate, released after approval.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// SCREEN 5: CalendarScreen
// ============================================================================
function CalendarScreen({ rate, calShifts, onAddCalShift }) {
  const [cursor, setCursor] = useState({ y: 2026, m: 11 }); // 0-indexed: 11 = December
  const [selectedKey, setSelectedKey] = useState(TODAY_KEY);
  const [showAddForm, setShowAddForm] = useState(false);
  const [shiftType, setShiftType] = useState("booked");
  const [practiceInput, setPracticeInput] = useState("");
  const [startHour, setStartHour] = useState(8);
  const [endHour, setEndHour] = useState(17);

  const openWeekdays = { 1: true, 2: true, 4: true, 5: true };
  const firstDow = new Date(cursor.y, cursor.m, 1).getDay();
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();

  const [selY, selM, selD] = selectedKey.split("-").map((n) => parseInt(n, 10));
  const selDate = new Date(selY, selM - 1, selD);
  const dayShifts = calShifts[selectedKey] || [];
  const hrs = endHour - startHour;

  function handlePrev() {
    setCursor((prev) => (prev.m === 0 ? { y: prev.y - 1, m: 11 } : { y: prev.y, m: prev.m - 1 }));
  }
  function handleNext() {
    setCursor((prev) => (prev.m === 11 ? { y: prev.y + 1, m: 0 } : { y: prev.y, m: prev.m + 1 }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (hrs <= 0) return;
    const isOpen = shiftType === "open";
    const shift = {
      practice: isOpen ? "Open hours — offered by you" : practiceInput.trim() || "Practice (name to confirm)",
      time: `${hourLabel(startHour)} – ${hourLabel(endHour)}`,
      detail: isOpen ? "Practices can book this block at your rate" : "Added by you · at your rate",
      total: isOpen ? `up to $${fmt(hrs * rate)}` : `$${fmt(hrs * rate)}`,
      status: isOpen ? "open" : "booked",
    };
    onAddCalShift(selectedKey, shift, isOpen, `${MONTHS[selM - 1].slice(0, 3)} ${selD}`);
    setPracticeInput("");
    setShowAddForm(false);
  }

  const dotColor = {
    booked: "bg-blue-700",
    request: "bg-sky-400",
    open: "bg-sky-500",
    paid: "bg-emerald-500",
  };

  return (
    <section aria-label="Calendar" className="space-y-4">
      <div>
        <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-blue-800">
          Hygienist · Calendar
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Your month at a glance
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
          Booked shifts, open requests, and the hours you're offering — all on one calendar. Tap any day to inspect or add a shift.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <button type="button" onClick={handlePrev} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
              ← Prev
            </button>
            <h3 className="text-base font-extrabold text-slate-900">
              {MONTHS[cursor.m]} {cursor.y}
            </h3>
            <button type="button" onClick={handleNext} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
              Next →
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-extrabold uppercase text-slate-400">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span key={d}>{d}</span>)}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: firstDow }, (_, i) => <span key={`b-${i}`} className="min-h-[3.2rem]" />)}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const key = dkey(cursor.y, cursor.m, day);
              const shifts = calShifts[key] || [];
              const hasOpen = !shifts.length && openWeekdays[new Date(cursor.y, cursor.m, day).getDay()];
              const isSelected = key === selectedKey;
              const isToday = key === TODAY_KEY;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  aria-label={`${MONTHS[cursor.m]} ${day}, ${cursor.y}`}
                  className={`flex min-h-[3.2rem] flex-col items-center justify-center gap-1 rounded-xl border text-sm font-bold transition ${
                    isSelected
                      ? "border-blue-700 bg-blue-700 text-white"
                      : isToday
                      ? "border-sky-500 bg-sky-50 text-slate-900"
                      : "border-transparent bg-slate-50 text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  <span>{day}</span>
                  <span className="flex h-2 items-center gap-1">
                    {shifts.slice(0, 3).map((s, idx) => (
                      <span key={idx} className={`h-1.5 w-1.5 rounded-full ${dotColor[s.status]}`} />
                    ))}
                    {hasOpen && <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-bold text-slate-600">
            <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-blue-700" />Booked</span>
            <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-sky-400" />Request</span>
            <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-sky-500" />Hours offered</span>
            <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-emerald-500" />Worked &amp; paid</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-slate-900">
                {DAYS[selDate.getDay()]}, {MONTHS[selM - 1].slice(0, 3)} {selD}
              </h3>
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-blue-800">
                {selectedKey === TODAY_KEY ? "Today" : dayShifts.length ? `${dayShifts.length} item(s)` : "Open"}
              </span>
            </div>

            <div className="mt-3 divide-y divide-dashed divide-slate-200">
              {dayShifts.length === 0 ? (
                <p className="py-2 text-xs text-slate-500">
                  {openWeekdays[selDate.getDay()]
                    ? "No bookings yet — you're offering your usual hours this day, or add a shift below."
                    : "Nothing scheduled, and this day isn't in your published hours."}
                </p>
              ) : (
                dayShifts.map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0 flex-1">
                      <strong className="block truncate text-sm text-slate-900">{s.practice}</strong>
                      <span className="text-xs text-slate-500">{s.time} · {s.detail}</span>
                    </div>
                    <span className="text-sm font-extrabold text-slate-900">{s.total}</span>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="mt-3 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-600"
            >
              {showAddForm ? "Close" : "+ Add a shift"}
            </button>

            {showAddForm && (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-dashed border-slate-200 pt-4">
                <div>
                  <label htmlFor="cal-type" className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    What are you adding?
                  </label>
                  <select
                    id="cal-type"
                    value={shiftType}
                    onChange={(e) => setShiftType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
                  >
                    <option value="booked">A booked shift — a practice confirmed with me</option>
                    <option value="open">Open hours — offer a block practices can book</option>
                  </select>
                </div>

                {shiftType === "booked" && (
                  <div>
                    <label htmlFor="cal-practice" className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Practice
                    </label>
                    <input
                      id="cal-practice"
                      type="text"
                      list="cal-practice-list"
                      value={practiceInput}
                      onChange={(e) => setPracticeInput(e.target.value)}
                      placeholder="Start typing a practice name"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
                    />
                    <datalist id="cal-practice-list">
                      {PRACTICE_OPTIONS.map((p) => <option key={p} value={p} />)}
                    </datalist>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cal-start" className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-slate-500">Starts</label>
                    <select
                      id="cal-start"
                      value={startHour}
                      onChange={(e) => setStartHour(parseInt(e.target.value, 10))}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
                    >
                      {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{hourLabel(h)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cal-end" className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-slate-500">Ends</label>
                    <select
                      id="cal-end"
                      value={endHour}
                      onChange={(e) => setEndHour(parseInt(e.target.value, 10))}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
                    >
                      {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{hourLabel(h)}</option>)}
                    </select>
                  </div>
                </div>

                <p className="text-xs text-slate-600">
                  {hrs <= 0
                    ? "The end time needs to be after the start time."
                    : shiftType === "open"
                    ? `${hrs} hrs offered at $${rate}/hr — up to $${fmt(hrs * rate)} if booked.`
                    : `${hrs} hrs × $${rate}/hr = $${fmt(hrs * rate)} — Stripe pays you after the shift.`}
                </p>

                <div className="flex gap-2">
                  <button type="submit" disabled={hrs <= 0} className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-600 disabled:opacity-50">
                    Add to calendar
                  </button>
                  <button type="button" onClick={() => setShowAddForm(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900">Shifts land here automatically</h3>
            <p className="mt-1 text-xs text-slate-600">
              Requests you accept in Bookings appear on the calendar the moment you accept them, and worked shifts flip to "Paid via Stripe" once your payout is on its way.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// SCREEN 6: PayScreen
// ============================================================================
function PayScreen({ rate, cashedOut, onCashOut, onShowToast }) {
  const gross = 8 * rate;
  const fee = Math.round(gross * 0.15);
  const net = gross - fee;

  return (
    <section aria-label="Pay and Stripe payouts" className="space-y-4">
      <div>
        <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-blue-800">
          Hygienist · Pay
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Your money, straight to your bank
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
          Practices pay through DentalMatch when they book. Stripe moves the money to you — no invoicing the office, no waiting on a paper check.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold text-blue-800">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-700 text-xs text-white">S</span>
                Stripe payouts
              </span>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-blue-800">
                Connected ✓
              </span>
            </div>

            <div className="mt-3 divide-y divide-dashed divide-slate-200">
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <strong className="block text-sm text-slate-900">Available balance</strong>
                  <span className="text-xs text-slate-500">
                    {cashedOut ? "On its way to Chase checking ••4296 · ~30 min" : "Ready now · Chase checking ••4296"}
                  </span>
                </div>
                <span className="text-xl font-extrabold text-slate-900">{cashedOut ? "$0.00" : "$486.00"}</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <strong className="block text-sm text-slate-900">Pending</strong>
                  <span className="text-xs text-slate-500">Shifts from Dec 7 &amp; Dec 8 · arrive Fri Dec 11</span>
                </div>
                <span className="text-xl font-extrabold text-slate-900">$1,240.00</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <strong className="block text-sm text-slate-900">Payout schedule</strong>
                  <span className="text-xs text-slate-500">Automatic every Friday, or cash out instantly</span>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">Weekly</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={cashedOut}
                onClick={onCashOut}
                className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-55"
              >
                {cashedOut ? "Sent ✓" : "Cash out $486 now"}
              </button>
              <button
                type="button"
                onClick={() => onShowToast("Payout settings open in Stripe — bank account, schedule, and tax forms live there.")}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Payout settings
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Instant cash-outs land in about 30 minutes for a 1% Stripe fee. Standard Friday payouts are free.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900">Recent payouts</h3>
            <div className="mt-2 divide-y divide-dashed divide-slate-200">
              {[
                { title: "Fri Dec 4 payout", sub: "3 shifts · SmileCraft, Brightpath, Lakeside", amt: "$1,315.00" },
                { title: "Fri Nov 27 payout", sub: "2 shifts · Northgate, Riverwalk", amt: "$910.00" },
                { title: "Instant cash-out", sub: "Nov 24 · 1 shift · 1% fee ($5.20)", amt: "$514.80" },
              ].map((p) => (
                <div key={p.title} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-sm text-slate-900">{p.title}</strong>
                    <span className="text-xs text-slate-500">{p.sub}</span>
                  </div>
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-blue-800">In your bank</span>
                  <span className="text-sm font-extrabold text-slate-900">{p.amt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900">How you get paid</h3>
            <div className="mt-3 space-y-3 text-xs">
              {[
                ["1", "Practice books your hours", "They pay the full shift total up front through DentalMatch — card on file, charged at booking."],
                ["2", "You work the shift", "Clock in, take your lunch break, then tap Complete shift — all stamped in Central time."],
                ["3", "Stripe releases your pay", "Your rate for the hours worked, plus any boosts, minus the 15% platform fee."],
                ["4", "It lands in your bank", "Automatically every Friday, or instantly whenever you tap Cash out."],
              ].map(([num, title, desc]) => (
                <div key={num} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-extrabold text-blue-800">
                    {num}
                  </span>
                  <div>
                    <strong className="block text-sm text-slate-900">{title}</strong>
                    <span className="text-slate-600">{desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900">What a booked shift pays you</h3>
            <p className="mt-0.5 text-xs text-slate-500">Example: an 8-hour weekday shift at your current rate.</p>
            <div className="mt-3 divide-y divide-dashed divide-slate-200 text-sm">
              <div className="flex justify-between py-2">
                <span>8 hrs × ${rate}/hr</span>
                <strong className="text-slate-900">${gross}.00</strong>
              </div>
              <div className="flex justify-between py-2">
                <span>DentalMatch fee (15%)</span>
                <strong className="text-slate-900">−${fee}.00</strong>
              </div>
              <div className="flex justify-between py-2">
                <strong className="text-slate-900">You receive</strong>
                <strong className="text-lg text-blue-700">${net}.00</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// SCREEN 7: PracticesScreen
// ============================================================================
function PracticesScreen({ onGoto, onShowToast }) {
  const [tab, setTab] = useState("hiring");
  const [filter, setFilter] = useState("all");
  const [satOffered, setSatOffered] = useState(false);
  const [following, setFollowing] = useState(() =>
    Object.fromEntries(LISTED_PRACTICES.map((p) => [p.id, p.defaultFollowing]))
  );

  const visibleHiring = HIRING_PRACTICES.filter((p) => {
    if (filter === "week") return p.week;
    if (filter === "near") return p.dist <= 12;
    return true;
  });

  function toggleFollow(p) {
    setFollowing((prev) => {
      const next = !prev[p.id];
      onShowToast(
        next
          ? `Following ${p.name} — you'll be first to know when they need a temp.`
          : `Unfollowed ${p.name}.`
      );
      return { ...prev, [p.id]: next };
    });
  }

  return (
    <section aria-label="Practices" className="space-y-4">
      <div>
        <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-blue-800">
          Hygienist · Practices
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Practices near Plainfield
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
          Every practice on DentalMatch, in two lists: the ones who need a hygienist right now, and the ones listed for later.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "hiring"}
          onClick={() => setTab("hiring")}
          className={`rounded-full border px-4 py-2 text-sm font-extrabold transition ${
            tab === "hiring" ? "border-blue-700 bg-blue-700 text-white" : "border-slate-200 bg-white text-slate-700"
          }`}
        >
          Hiring now <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs">{HIRING_PRACTICES.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "listed"}
          onClick={() => setTab("listed")}
          className={`rounded-full border px-4 py-2 text-sm font-extrabold transition ${
            tab === "listed" ? "border-blue-700 bg-blue-700 text-white" : "border-slate-200 bg-white text-slate-700"
          }`}
        >
          Listed practices <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs">{LISTED_PRACTICES.length}</span>
        </button>
      </div>

      {tab === "hiring" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Filter</span>
            {[
              { id: "all", label: "All" },
              { id: "week", label: "This week" },
              { id: "near", label: "Within 12 mi" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                  filter === f.id
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleHiring.map((p) => (
              <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-extrabold text-blue-800">
                    {p.initials}
                  </div>
                  <div>
                    <strong className="text-sm text-slate-900">{p.name}</strong>
                    <div className="text-xs text-slate-500">{p.loc}</div>
                  </div>
                </div>
                <div className="mt-3 rounded-xl bg-sky-50 p-3 text-xs text-slate-700">
                  <strong className="text-blue-800">{p.needs}</strong> — {p.detail}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span
                      key={t.label}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        t.boost ? "bg-sky-500 text-white" : "border border-slate-200 bg-slate-50 text-slate-600"
                      }`}
                    >
                      {t.label}
                    </span>
                  ))}
                </div>
                <div className="mt-3">
                  {p.offerButton ? (
                    <button
                      type="button"
                      disabled={satOffered}
                      onClick={() => {
                        setSatOffered(true);
                        onShowToast("Prairie Path Orthodontics can now book your Saturday at $80/hr with the weekend boost.");
                      }}
                      className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                    >
                      {satOffered ? "Saturday offered ✓" : "Offer my Saturday"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onGoto(p.goto)}
                      className="rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-600"
                    >
                      {p.cta}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
            <h3 className="text-sm font-extrabold text-slate-900">Listed ≠ looking — yet</h3>
            <p className="mt-1 text-xs text-slate-600">
              Follow the practices you'd want to work at, and you'll be first to know the moment they post a need.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {LISTED_PRACTICES.map((p) => {
              const isFollowing = following[p.id];
              return (
                <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-extrabold text-blue-800">
                        {p.initials}
                      </div>
                      <div>
                        <strong className="text-sm text-slate-900">{p.name}</strong>
                        <div className="text-xs text-slate-500">{p.loc}</div>
                      </div>
                    </div>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-bold text-slate-500">
                      Not hiring now
                    </span>
                  </div>
                  <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                    {p.note}
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <span key={t} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                        {t}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-pressed={isFollowing}
                    onClick={() => toggleFollow(p)}
                    className={`mt-3 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      isFollowing
                        ? "border-sky-200 bg-sky-50 text-blue-800"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {isFollowing ? "★ Following — you'll be notified" : "☆ Follow for future openings"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

// ============================================================================
// SCREEN 8: PracticeViewScreen
// ============================================================================
function PracticeViewScreen({ onShowToast }) {
  const [availFilter, setAvailFilter] = useState("Thu Dec 10");
  const [bookedPros, setBookedPros] = useState({});
  const [listingFilled, setListingFilled] = useState(false);

  const pros = [
    { id: "jm", initials: "JM", name: "Jordan M., RDH", loc: "Plainfield · 11 mi from you", rating: "★★★★★ 5.0 · 42 shifts", rate: 65, pronouns: "her rate", tags: ["Thu 8–5 open", "Fri 8–2 open", "+$10 same-day"], total: "$520" },
    { id: "tp", initials: "TP", name: "Taylor P., RDH", loc: "Naperville · 2 mi from you", rating: "★★★★★ 4.9 · 67 shifts", rate: 72, pronouns: "his rate", tags: ["Thu 7–3 open", "20 yrs experience", "Local anesthesia"], total: "$576" },
    { id: "ar", initials: "AR", name: "Alex R., RDH", loc: "Lisle · 6 mi from you", rating: "★★★★☆ 4.8 · 23 shifts", rate: 60, pronouns: "their rate", tags: ["Thu 9–5 open", "Sat 9–1 open", "+$15 weekend"], total: "$480" },
  ];

  function handleBook(id) {
    setBookedPros((prev) => ({ ...prev, [id]: true }));
    onShowToast("Booked. The hygienist gets a confirmation, and Stripe pays them after the shift.");
  }

  return (
    <section aria-label="Practice view" className="space-y-4">
      <div>
        <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-blue-800">
          Signed in as Brightpath Dental · Naperville (practice)
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Hygienists set their terms. You book the hours.
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
          Browse hygienists who've published their availability, see exactly what they charge — boosts included — and book.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Available</span>
        {["Thu Dec 10", "This week", "Weekends", "Within 15 mi"].map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={availFilter === f}
            onClick={() => setAvailFilter(f)}
            className={`rounded-full border px-3 py-1 text-xs font-bold ${
              availFilter === f ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {pros.map((p) => {
          const booked = !!bookedPros[p.id];
          return (
            <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sm font-extrabold text-blue-800">
                  {p.initials}
                </div>
                <div>
                  <strong className="text-sm text-slate-900">{p.name}</strong>
                  <div className="text-xs text-slate-500">{p.loc}</div>
                </div>
              </div>
              <div className="mt-2 text-xs font-bold text-sky-600">{p.rating}</div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold text-blue-700">${p.rate}</span>
                <span className="text-xs text-slate-500">/hr · {p.pronouns}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <span key={t} className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    {t}
                  </span>
                ))}
              </div>
              <button
                type="button"
                disabled={booked}
                onClick={() => handleBook(p.id)}
                className="mt-4 w-full rounded-xl bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-sky-600 disabled:opacity-60"
              >
                {booked ? "Booked ✓ — pay at booking via Stripe" : `Book Thu · ${p.total} total`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-extrabold text-slate-900">What changed for practices</h3>
          <div className="mt-3 divide-y divide-dashed divide-slate-200 text-xs">
            <div className="py-2.5">
              <strong className="block text-sm text-slate-900">You state the need, not the price</strong>
              <span className="text-slate-600">Hygienists' published rates are the price — no bidding, no negotiating in DMs.</span>
            </div>
            <div className="py-2.5">
              <strong className="block text-sm text-slate-900">One payment, handled</strong>
              <span className="text-slate-600">Pay at booking through DentalMatch. Automatic refunds on eligible cancellations.</span>
            </div>
            <div className="py-2.5">
              <strong className="block text-sm text-slate-900">Your listing stays up when you're staffed</strong>
              <span className="text-slate-600">Hygienists follow you and hear about your next opening first.</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-extrabold text-slate-900">Your practice listing</h3>
          <p className="mt-1 text-xs text-slate-500">
            Brightpath Dental appears in both practice lists depending on whether you have an open need.
          </p>
          <div className="mt-3 divide-y divide-dashed divide-slate-200 text-xs">
            <div className="flex items-center justify-between py-2.5">
              <div><strong className="block text-sm text-slate-900">Right now</strong><span className="text-slate-500">Status</span></div>
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5 font-bold text-blue-800">
                {listingFilled ? "Listed" : "Hiring now"}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <div><strong className="block text-sm text-slate-900">Followers</strong><span className="text-slate-500">Hygienists notified first</span></div>
              <span className="font-extrabold text-slate-900">18 RDHs</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !listingFilled;
              setListingFilled(next);
              onShowToast(next ? "Need filled: Brightpath moved to Listed practices." : "Need posted: Brightpath moved to Hiring now.");
            }}
            className="mt-3 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            {listingFilled ? "Preview: post a new need" : "Preview: mark need as filled"}
          </button>
          <p className="mt-2 text-xs text-slate-500">
            {listingFilled
              ? "Filled — Brightpath's card now sits in the Listed practices tab. Its 18 followers stay attached."
              : "Need posted — Brightpath's card now sits in the Hiring now tab."}
          </p>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// MODAL: ReceiptModal (Practice preview of completed shift link)
// ============================================================================
function ReceiptModal({ payload, onClose, onShowToast }) {
  const [approved, setApproved] = useState(false);

  useEffect(() => {
    setApproved(false);
  }, [payload]);

  if (!payload) return null;
  const t = shiftTotals(payload);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="mx-auto max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="bg-blue-700 p-5 text-white">
          <div className="flex items-start justify-between gap-2">
            <span className="text-sm font-extrabold">DentalMatch</span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-sky-100 px-3 py-1 text-xs font-bold text-blue-800 hover:bg-white"
            >
              Close
            </button>
          </div>
          <h2 id="receipt-title" className="mt-3 text-xl font-extrabold">Completed shift</h2>
          <p className="mt-0.5 text-xs text-sky-100">{t.pro} has completed a shift at {t.practice}.</p>
        </div>

        <div className="p-5">
          <div className="divide-y divide-dashed divide-slate-200 text-xs">
            {[
              ["Professional", t.pro],
              ["Practice", t.practice],
              ["Date", t.date],
              ["Clocked in", t.inAt],
              ["Lunch break", t.lunch],
              ["Clocked out", t.outAt],
              ["Total hours worked", t.hours],
              ["Rate", t.rate],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-2">
                <span className="text-slate-500">{k}</span>
                <span className="font-bold text-slate-900">{v}</span>
              </div>
            ))}
            <div className="flex justify-between gap-3 py-2.5">
              <span className="font-extrabold text-slate-900">Expected pay amount</span>
              <span className="text-lg font-extrabold text-blue-700">{money(t.gross)}</span>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Approving confirms the hours worked and the expected pay amount; payment is then released to the professional through Stripe.
          </p>
          <button
            type="button"
            disabled={approved}
            onClick={() => {
              setApproved(true);
              onShowToast("Hours approved. The expected pay amount is released to the professional through Stripe.");
            }}
            className="mt-4 w-full rounded-xl bg-blue-700 py-2.5 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-60"
          >
            {approved ? "Hours approved ✓ — pay releasing via Stripe" : "Approve hours & pay"}
          </button>
          <p className="mt-3 text-center text-xs text-slate-400">Shift {t.id} · DentalMatch</p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PERSISTENCE HELPERS (localStorage)
// Wrapped in try/catch so the app stays safe in restricted/sandboxed browsers.
// ============================================================================
const STORAGE_KEY = "dentalmatch-app-state-v1";

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn("Could not read saved DentalMatch state:", err);
  }
  return null;
}

function reviveDate(val) {
  return val ? new Date(val) : null;
}

// ============================================================================
// ROOT COMPONENT: App
// Holds shared app state (current screen, rate, hours, clock, calendar, toast)
// ============================================================================
export default function App() {
  // Read saved state once on initial mount
  const [saved] = useState(() => loadSavedState());

  const [screen, setScreen] = useState(() => saved?.screen || "home");
  const [toastMsg, setToastMsg] = useState("");
  const toastTimerRef = useRef(null);

  // Rate & availability state
  const [rate, setRate] = useState(() => saved?.rate ?? 65);
  const [boosts, setBoosts] = useState(() => saved?.boosts || { sameDay: true, weekend: true, earlyLate: false });
  const [dayState, setDayState] = useState(() => saved?.dayState || INITIAL_DAY_STATE);
  const [dayHours, setDayHours] = useState(() => saved?.dayHours || INITIAL_DAY_HOURS);
  const [dayWindows, setDayWindows] = useState(() => saved?.dayWindows || INITIAL_DAY_WINDOWS);
  const [startHour, setStartHour] = useState(() => saved?.startHour ?? 8);
  const [endHour, setEndHour] = useState(() => saved?.endHour ?? 17);
  const [radius, setRadius] = useState(() => saved?.radius || "Within 25 miles of Plainfield");
  const [publishState, setPublishState] = useState(() => saved?.publishState || "● Live — practices can book you");

  // Bookings & requests state
  const [bookedCount, setBookedCount] = useState(() => saved?.bookedCount ?? 3);
  const [homeReqStatus, setHomeReqStatus] = useState(() => saved?.homeReqStatus || "pending");
  const [reqStatus, setReqStatus] = useState(() => saved?.reqStatus || "pending");

  // Calendar state
  const [calShifts, setCalShifts] = useState(() => saved?.calShifts || INITIAL_CAL_SHIFTS);

  // Pay state
  const [cashedOut, setCashedOut] = useState(() => saved?.cashedOut ?? false);

  // Time clock state (JSON stores Dates as ISO strings, so we revive them back to Date objects)
  const [now, setNow] = useState(() => new Date());
  const [clockState, setClockState] = useState(() => saved?.clockState || "idle"); // idle | working | lunch | done
  const [clockPractice, setClockPractice] = useState(() => saved?.clockPractice || PRACTICE_OPTIONS[0]);
  const [clockInAt, setClockInAt] = useState(() => reviveDate(saved?.clockInAt));
  const [clockOutAt, setClockOutAt] = useState(() => reviveDate(saved?.clockOutAt));
  const [lunchStartAt, setLunchStartAt] = useState(() => reviveDate(saved?.lunchStartAt));
  const [lunchTotalMs, setLunchTotalMs] = useState(() => saved?.lunchTotalMs ?? 0);
  const [lunchCount, setLunchCount] = useState(() => saved?.lunchCount ?? 0);
  const [lunchPeriods, setLunchPeriods] = useState(() =>
    (saved?.lunchPeriods || []).map((p) => ({ start: new Date(p.start), end: new Date(p.end) }))
  );
  const [clockLog, setClockLog] = useState(() =>
    (saved?.clockLog || []).map((e) => ({ ...e, at: new Date(e.at) }))
  );
  const [completedShift, setCompletedShift] = useState(() => saved?.completedShift || null);
  const [receiptPayload, setReceiptPayload] = useState(null);
  const completePanelRef = useRef(null);

  // Side effect: persist state to localStorage whenever any tracked value changes
  useEffect(() => {
    try {
      const payload = {
        screen, rate, boosts, dayState, dayHours, dayWindows,
        startHour, endHour, radius, publishState,
        bookedCount, homeReqStatus, reqStatus, calShifts, cashedOut,
        clockState, clockPractice,
        clockInAt: clockInAt ? clockInAt.toISOString() : null,
        clockOutAt: clockOutAt ? clockOutAt.toISOString() : null,
        lunchStartAt: lunchStartAt ? lunchStartAt.toISOString() : null,
        lunchTotalMs, lunchCount,
        lunchPeriods: lunchPeriods.map((p) => ({ start: p.start.toISOString(), end: p.end.toISOString() })),
        clockLog: clockLog.map((e) => ({ ...e, at: e.at.toISOString() })),
        completedShift,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.warn("Could not save DentalMatch state:", err);
    }
  }, [
    screen, rate, boosts, dayState, dayHours, dayWindows,
    startHour, endHour, radius, publishState,
    bookedCount, homeReqStatus, reqStatus, calShifts, cashedOut,
    clockState, clockPractice, clockInAt, clockOutAt, lunchStartAt,
    lunchTotalMs, lunchCount, lunchPeriods, clockLog, completedShift,
  ]);

  // Derived values (computed directly from state)
  const offeredHours = DAY_ORDER.reduce((sum, d) => (dayState[d] ? sum + (dayHours[d] || 8) : sum), 0);
  const offeredDays = DAY_ORDER.filter((d) => dayState[d]).length;
  const clockNowStr = `${chicagoTime(now, true)} ${chicagoTimeZone(now)}`;
  const clockDateStr = chicagoDate(now);
  const lunchMsVal = lunchTotalMs + (clockState === "lunch" && lunchStartAt ? now - lunchStartAt : 0);
  const endRef = clockState === "done" && clockOutAt ? clockOutAt : now;
  const workedMsVal = clockInAt ? Math.max(0, endRef - clockInAt - (lunchTotalMs + (clockState === "lunch" && lunchStartAt ? endRef - lunchStartAt : 0))) : 0;

  function showToast(msg) {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 3200);
  }

  // Side effect: tick the live clock every second, and clean up on unmount
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Side effect: check URL hash on first mount for a shared shift receipt link
  useEffect(() => {
    if (window.location.hash.startsWith("#shift=")) {
      try {
        setReceiptPayload(decodeShift(window.location.hash.slice(7)));
      } catch {
        // Ignore malformed hash
      }
    }
  }, []);

  function navigate(nextScreen) {
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleToggleDay(d) {
    const turningOn = !dayState[d];
    setDayState((prev) => ({ ...prev, [d]: turningOn }));
    if (turningOn && !dayHours[d]) {
      setDayHours((prev) => ({ ...prev, [d]: 8 }));
      setDayWindows((prev) => ({ ...prev, [d]: "8 AM – 5 PM" }));
    }
    setPublishState("● Changed — tap Publish to update");
  }

  function handleToggleBoost(key) {
    setBoosts((prev) => {
      const next = !prev[key];
      showToast(next ? "Boost turned on — practices will see it before booking." : "Boost turned off.");
      return { ...prev, [key]: next };
    });
  }

  function handleClockIn() {
    if (clockState !== "idle") return;
    const t = new Date();
    setClockInAt(t);
    setClockState("working");
    setClockLog((prev) => [...prev, { label: "Clocked in", detail: clockPractice, at: t }]);
    showToast(`Clocked in at ${chicagoTime(t, false)} ${chicagoTimeZone(t)} — have a good shift.`);
  }

  function handleLunchStart() {
    if (clockState !== "working") return;
    const t = new Date();
    setLunchStartAt(t);
    setLunchCount((c) => c + 1);
    setClockState("lunch");
    setClockLog((prev) => [...prev, { label: "Lunch break started", detail: "Paid time paused", at: t }]);
    showToast(`Lunch break started at ${chicagoTime(t, false)} ${chicagoTimeZone(t)}.`);
  }

  function handleLunchEnd() {
    if (clockState !== "lunch" || !lunchStartAt) return;
    const t = new Date();
    const newTotal = lunchTotalMs + (t - lunchStartAt);
    setLunchPeriods((prev) => [...prev, { start: lunchStartAt, end: t }]);
    setLunchTotalMs(newTotal);
    setLunchStartAt(null);
    setClockState("working");
    setClockLog((prev) => [...prev, { label: "Lunch break ended", detail: `Back on shift · lunch ${fmtDuration(newTotal)}`, at: t }]);
    showToast(`Welcome back — lunch ended at ${chicagoTime(t, false)} ${chicagoTimeZone(t)}.`);
  }

  function handleCompleteShift() {
    if (clockState !== "working" && clockState !== "lunch") return;
    const t = new Date();
    let finalLunchPeriods = lunchPeriods;
    let finalLunchTotal = lunchTotalMs;
    const extraLogs = [];

    if (clockState === "lunch" && lunchStartAt) {
      finalLunchPeriods = [...lunchPeriods, { start: lunchStartAt, end: t }];
      finalLunchTotal = lunchTotalMs + (t - lunchStartAt);
      setLunchPeriods(finalLunchPeriods);
      setLunchTotalMs(finalLunchTotal);
      setLunchStartAt(null);
      extraLogs.push({ label: "Lunch break ended", detail: `Back on shift · lunch ${fmtDuration(finalLunchTotal)}`, at: t });
    }

    const worked = Math.max(0, t - clockInAt - finalLunchTotal);
    const shiftId = "DM-" + t.getTime().toString(36).toUpperCase().slice(-6);
    const payload = {
      id: shiftId,
      n: "Jordan M., RDH",
      p: clockPractice,
      i: clockInAt.toISOString(),
      o: t.toISOString(),
      lp: finalLunchPeriods.map((r) => [r.start.toISOString(), r.end.toISOString()]),
      l: finalLunchTotal,
      w: worked,
      r: rate,
    };
    const link = `https://dentalmatchllc.com/shift/${shiftId}#shift=${encodeShift(payload)}`;
    const tot = shiftTotals(payload);
    const message =
      `Hi ${tot.practice} — my shift is complete.\n` +
      `Clocked in: ${tot.inAt}\nLunch break: ${tot.lunch}\nClocked out: ${tot.outAt}\n` +
      `Total hours worked: ${tot.hours}\nExpected pay: ${money(tot.gross)} (${tot.rate})\n` +
      `Please approve my hours here: ${link}\nThank you! — Jordan M., RDH (via DentalMatch)`;

    setClockOutAt(t);
    setClockState("done");
    setCompletedShift({ payload, link, message });
    setClockLog((prev) => [
      ...prev,
      ...extraLogs,
      { label: "Shift completed — clocked out", detail: `${tot.practice} · worked ${tot.hours} · ${money(tot.gross)}`, at: t },
    ]);
    showToast(`Shift complete — ${tot.hours} worked, ${money(tot.gross)} expected pay.`);
    setTimeout(() => completePanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
  }

  function handleClockReset() {
    setClockState("idle");
    setClockInAt(null);
    setClockOutAt(null);
    setLunchStartAt(null);
    setLunchTotalMs(0);
    setLunchCount(0);
    setLunchPeriods([]);
    setClockLog([]);
    setCompletedShift(null);
  }

  function handleHomeClockAction() {
    if (clockState === "idle") {
      navigate("clock");
      handleClockIn();
    } else if (clockState === "working") {
      handleLunchStart();
    } else if (clockState === "lunch") {
      handleLunchEnd();
    } else {
      navigate("clock");
      setTimeout(() => completePanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
    }
  }

  function copyText(text, doneMsg) {
    function fallback() {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); showToast(doneMsg); }
      catch { showToast("Copy didn't work here — long-press the link to copy it."); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(doneMsg), fallback);
    } else {
      fallback();
    }
  }

  const isHygienistView = screen !== "practiceview";

  return (
    <div className="min-h-screen bg-slate-50 pb-24 text-slate-700 md:pb-12">
      {/* Prototype sticky header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="text-lg font-extrabold text-blue-700">DentalMatch</span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                New screens · React
              </span>
            </div>

            <div className="flex rounded-full border border-slate-200 bg-slate-100 p-0.5" role="group" aria-label="Point of view">
              <button
                type="button"
                aria-pressed={isHygienistView}
                onClick={() => navigate("home")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  isHygienistView ? "bg-blue-700 text-white" : "text-slate-600"
                }`}
              >
                Hygienist view
              </button>
              <button
                type="button"
                aria-pressed={!isHygienistView}
                onClick={() => navigate("practiceview")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  !isHygienistView ? "bg-blue-700 text-white" : "text-slate-600"
                }`}
              >
                Practice view
              </button>
            </div>
          </div>

          {/* Desktop screen navigation */}
          <nav className="mt-2.5 hidden flex-wrap gap-2 md:flex" aria-label="Mockup screens">
            {SCREENS.map((s) => {
              const active = screen === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-current={active ? "true" : "false"}
                  onClick={() => navigate(s.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-sky-400" : "bg-slate-300"}`} />
                  <span>{s.label}</span>
                  {s.badge && (
                    <span className="rounded-full bg-blue-700 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                      {s.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Active screen */}
      <main className="mx-auto max-w-5xl px-4 py-6">
        {screen === "home" && (
          <HomeScreen
            rate={rate}
            offeredHours={offeredHours}
            offeredDays={offeredDays}
            bookedCount={bookedCount}
            dayState={dayState}
            dayWindows={dayWindows}
            clockState={clockState}
            clockNowStr={clockNowStr}
            workedMsVal={workedMsVal}
            lunchMsVal={lunchMsVal}
            clockPractice={clockPractice}
            onHomeClockAction={handleHomeClockAction}
            onGoto={navigate}
            homeReqStatus={homeReqStatus}
            onAcceptHomeReq={() => {
              setHomeReqStatus("accepted");
              setBookedCount((c) => c + 1);
              showToast("Accepted — SmileCraft Dental is booked. Pay lands via Stripe after the shift.");
            }}
            onDeclineHomeReq={() => {
              setHomeReqStatus("declined");
              showToast("Declined. SmileCraft Dental can ask for another day — no penalty to you.");
            }}
          />
        )}

        {screen === "terms" && (
          <TermsScreen
            rate={rate}
            onRateChange={setRate}
            boosts={boosts}
            onToggleBoost={handleToggleBoost}
            dayState={dayState}
            dayHours={dayHours}
            onToggleDay={handleToggleDay}
            offeredHours={offeredHours}
            startHour={startHour}
            endHour={endHour}
            onStartHourChange={setStartHour}
            onEndHourChange={setEndHour}
            radius={radius}
            onRadiusChange={setRadius}
            publishState={publishState}
            onPublish={() => {
              setPublishState("● Live — practices can book you");
              showToast(`Published: ${offeredHours} hrs/week at $${rate}/hr. Practices can book you now.`);
            }}
          />
        )}

        {screen === "bookings" && (
          <BookingsScreen
            rate={rate}
            reqStatus={reqStatus}
            onAcceptReq={() => {
              setReqStatus("accepted");
              setBookedCount((c) => c + 1);
              showToast("Accepted — Riverwalk Dental is booked. Pay lands via Stripe after the shift.");
            }}
            onDeclineReq={() => {
              setReqStatus("declined");
              showToast("Declined. Riverwalk Dental can ask for another day — no penalty to you.");
            }}
          />
        )}

        {screen === "clock" && (
          <ClockScreen
            rate={rate}
            clockState={clockState}
            clockNowStr={clockNowStr}
            clockDateStr={clockDateStr}
            clockPractice={clockPractice}
            onPracticeChange={setClockPractice}
            clockInAt={clockInAt}
            lunchCount={lunchCount}
            workedMsVal={workedMsVal}
            lunchMsVal={lunchMsVal}
            clockLog={clockLog}
            completedShift={completedShift}
            onClockIn={handleClockIn}
            onLunchStart={handleLunchStart}
            onLunchEnd={handleLunchEnd}
            onCompleteShift={handleCompleteShift}
            onReset={handleClockReset}
            onCopyText={copyText}
            onOpenReceipt={setReceiptPayload}
            completePanelRef={completePanelRef}
          />
        )}

        {screen === "calendar" && (
          <CalendarScreen
            rate={rate}
            calShifts={calShifts}
            onAddCalShift={(key, shift, isOpen, label) => {
              setCalShifts((prev) => ({ ...prev, [key]: [...(prev[key] || []), shift] }));
              if (!isOpen) setBookedCount((c) => c + 1);
              showToast(
                isOpen
                  ? `Open hours added for ${label} — practices can book that block now.`
                  : `Shift added for ${label} — it's on your calendar and in your booked count.`
              );
            }}
          />
        )}

        {screen === "pay" && (
          <PayScreen
            rate={rate}
            cashedOut={cashedOut}
            onCashOut={() => {
              setCashedOut(true);
              showToast("$486.00 is on its way to your bank via Stripe instant payout.");
            }}
            onShowToast={showToast}
          />
        )}

        {screen === "practices" && <PracticesScreen onGoto={navigate} onShowToast={showToast} />}

        {screen === "practiceview" && <PracticeViewScreen onShowToast={showToast} />}

        <div className="mt-8 flex flex-col items-center gap-2 text-center text-xs text-slate-400">
          <p>DentalMatch concept mockup — your changes are saved automatically in this browser.</p>
          <button
            type="button"
            onClick={() => {
              try { localStorage.removeItem(STORAGE_KEY); } catch {}
              setScreen("home");
              setRate(65);
              setBoosts({ sameDay: true, weekend: true, earlyLate: false });
              setDayState(INITIAL_DAY_STATE);
              setDayHours(INITIAL_DAY_HOURS);
              setDayWindows(INITIAL_DAY_WINDOWS);
              setStartHour(8);
              setEndHour(17);
              setRadius("Within 25 miles of Plainfield");
              setPublishState("● Live — practices can book you");
              setBookedCount(3);
              setHomeReqStatus("pending");
              setReqStatus("pending");
              setCalShifts(INITIAL_CAL_SHIFTS);
              setCashedOut(false);
              handleClockReset();
              showToast("Demo data reset to defaults.");
            }}
            className="font-bold text-slate-500 underline hover:text-slate-700"
          >
            Reset demo data
          </button>
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-1 py-1.5 backdrop-blur md:hidden" aria-label="Mockup screens">
        <div className="mx-auto grid max-w-lg grid-cols-7 gap-0.5">
          {SCREENS.filter((s) => s.id !== "practiceview").map((s) => {
            const Icon = s.Icon;
            const active = screen === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-current={active ? "true" : "false"}
                onClick={() => navigate(s.id)}
                className={`flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-bold ${
                  active ? "text-blue-700" : "text-slate-500"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Practice receipt preview modal */}
      <ReceiptModal
        payload={receiptPayload}
        onClose={() => setReceiptPayload(null)}
        onShowToast={showToast}
      />

      {/* Toast notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-center text-xs font-bold text-white shadow-lg md:bottom-6"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
