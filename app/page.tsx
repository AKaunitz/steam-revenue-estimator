"use client";

import { FormEvent, useMemo, useState } from "react";
import { calculateRevenue, DEFAULT_ASSUMPTIONS, type CalculatorInput, type RevenueResult } from "./calculator";

const currencies = [
  { code: "USD", symbol: "$", locale: "en-US" },
  { code: "EUR", symbol: "€", locale: "de-DE" },
  { code: "GBP", symbol: "£", locale: "en-GB" },
  { code: "RUB", symbol: "₽", locale: "ru-RU" },
  { code: "CNY", symbol: "¥", locale: "zh-CN" },
] as const;

type CurrencyCode = (typeof currencies)[number]["code"];

const toNumber = (value: string) => {
  if (!value.trim()) return undefined;
  const number = Number(value.replace(",", "."));
  return Number.isFinite(number) && number >= 0 ? number : undefined;
};

export default function Home() {
  const [reviews, setReviews] = useState("");
  const [followers, setFollowers] = useState("");
  const [wishlists, setWishlists] = useState("");
  const [price, setPrice] = useState("14.99");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [assumptions, setAssumptions] = useState(DEFAULT_ASSUMPTIONS);
  const [result, setResult] = useState<RevenueResult | null>(null);
  const [error, setError] = useState("");

  const currencyInfo = useMemo(() => currencies.find((item) => item.code === currency) ?? currencies[0], [currency]);
  const money = (value: number) => new Intl.NumberFormat(currencyInfo.locale, {
    style: "currency", currency, maximumFractionDigits: value > 1000 ? 0 : 2,
  }).format(value);
  const integer = (value: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input: CalculatorInput = {
      reviews: toNumber(reviews), followers: toNumber(followers), wishlists: toNumber(wishlists),
      price: toNumber(price) ?? 0, assumptions,
    };

    if (!input.reviews && !input.followers && !input.wishlists) {
      setError("Add at least one signal: reviews, followers, or wishlists.");
      setResult(null);
      return;
    }
    if (input.price <= 0) {
      setError("Enter a game price greater than zero.");
      setResult(null);
      return;
    }
    setError("");
    setResult(calculateRevenue(input));
  };

  const updateAssumption = (key: keyof typeof assumptions, value: string) => {
    const parsed = Math.max(0, Number(value) || 0);
    setAssumptions((current) => ({ ...current, [key]: parsed }));
  };

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Steam Revenue Estimator home">
          <span className="brandMark" aria-hidden="true">S/R</span><span>Steam Revenue Estimator</span>
        </a>
        <nav className="topActions" aria-label="Page actions">
          <a className="methodLink" href="#methodology">Methodology <span>↘</span></a>
          <a
            className="supportButton"
            href="https://www.patreon.com/c/KineticFox"
            target="_blank"
            rel="noreferrer"
          >
            Support the author <span>↗</span>
          </a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="heroCopy">
          <p className="eyebrow"><span /> Independent market estimate</p>
          <h1>Turn public Steam signals into a revenue range.</h1>
          <p className="lede">Enter any one, two, or all three signals. We triangulate estimated sales, then work down from gross to your approximate take-home revenue.</p>
          <div className="signalLegend" aria-label="Supported signals">
            <span>01 Reviews</span><i>→</i><span>02 Followers</span><i>→</i><span>03 Wishlists</span>
          </div>
        </div>
        <div className="heroNote">
          <span className="noteIndex">EST / 01</span>
          <p>Built for direction, not accounting. Every result is a range because Steam performance varies widely by game.</p>
        </div>
      </section>

      <section className="workspace" aria-label="Revenue calculator">
        <form className="inputPanel" onSubmit={submit}>
          <div className="panelHeader">
            <div><p className="panelKicker">Public signals</p><h2>What do you know?</h2></div>
            <span className="optionalBadge">1–3 values</span>
          </div>

          <div className="signalInputs">
            <label className="field">
              <span><b>Steam reviews</b><small>Post-launch</small></span>
              <input inputMode="numeric" min="0" step="1" type="number" value={reviews} onChange={(e) => setReviews(e.target.value)} placeholder="e.g. 420" />
              <em>× 30–80 estimated owners</em>
            </label>
            <label className="field">
              <span><b>Community followers</b><small>Public</small></span>
              <input inputMode="numeric" min="0" step="1" type="number" value={followers} onChange={(e) => setFollowers(e.target.value)} placeholder="e.g. 1,200" />
              <em>× 7–20 implied wishlists</em>
            </label>
            <label className="field">
              <span><b>Wishlists</b><small>Optional / private</small></span>
              <input inputMode="numeric" min="0" step="1" type="number" value={wishlists} onChange={(e) => setWishlists(e.target.value)} placeholder="e.g. 15,000" />
              <em>8–30% launch conversion</em>
            </label>
          </div>

          <div className="priceRow">
            <label className="field priceField">
              <span><b>Base price</b><small>Before discounts</small></span>
              <div className="moneyInput"><span>{currencyInfo.symbol}</span><input min="0" step="0.01" type="number" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
            </label>
            <label className="field currencyField">
              <span><b>Currency</b><small>No FX conversion</small></span>
              <select value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)}>
                {currencies.map((item) => <option key={item.code} value={item.code}>{item.code}</option>)}
              </select>
            </label>
          </div>

          <details className="assumptions">
            <summary>Adjust assumptions <span>+</span></summary>
            <div className="assumptionGrid">
              <Assumption label="Sales + regional pricing" value={assumptions.discountRate} suffix="%" onChange={(v) => updateAssumption("discountRate", v)} />
              <Assumption label="Refunds + chargebacks" value={assumptions.refundRate} suffix="%" onChange={(v) => updateAssumption("refundRate", v)} />
              <Assumption label="Blended VAT / sales tax" value={assumptions.taxRate} suffix="%" onChange={(v) => updateAssumption("taxRate", v)} />
              <Assumption label="Steam revenue share" value={assumptions.steamCutRate} suffix="%" onChange={(v) => updateAssumption("steamCutRate", v)} />
              <Assumption label="Withholding tax" value={assumptions.withholdingRate} suffix="%" onChange={(v) => updateAssumption("withholdingRate", v)} />
            </div>
          </details>

          {error && <p className="error" role="alert">{error}</p>}
          <button className="calculateButton" type="submit"><span>Calculate revenue</span><b>↗</b></button>
        </form>

        <section className={`resultPanel ${result ? "hasResult" : ""}`} aria-live="polite">
          {!result ? (
            <div className="emptyResult">
              <span className="receiptIcon" aria-hidden="true">≈</span>
              <p className="panelKicker">Your estimate</p>
              <h2>Ready when you are.</h2>
              <p>Add at least one public signal and press Calculate. Wishlists are optional.</p>
              <div className="emptySteps"><span>Gross</span><i>−</i><span>Adjustments</span><i>−</i><span>Steam</span><i>=</i><b>Net</b></div>
            </div>
          ) : (
            <>
              <div className="resultHeader">
                <div><p className="panelKicker">Estimated developer revenue</p><h2>Net Revenue</h2></div>
                <span className="confidence">{result.signalCount} signal{result.signalCount > 1 ? "s" : ""} blended</span>
              </div>
              <div className="netValue">{money(result.mid.net)}</div>
              <div className="rangeLine"><span>{money(result.low.net)}</span><div><i style={{ width: "52%" }} /></div><span>{money(result.high.net)}</span></div>
              <p className="rangeCaption">Conservative → expected → optimistic</p>

              <div className="metricPair">
                <div><span>Estimated units</span><b>{integer(result.mid.units)}</b><small>{integer(result.low.units)}–{integer(result.high.units)}</small></div>
                <div><span>Gross Revenue</span><b>{money(result.mid.gross)}</b><small>{money(result.low.gross)}–{money(result.high.gross)}</small></div>
              </div>

              <div className="waterfall">
                <WaterfallRow label="List-price gross" value={result.mid.gross} money={money} />
                <WaterfallRow label={`Sales & regional pricing (${assumptions.discountRate}%)`} value={-result.mid.discount} money={money} negative />
                <WaterfallRow label={`Refunds & chargebacks (${assumptions.refundRate}%)`} value={-result.mid.refunds} money={money} negative />
                <WaterfallRow label={`VAT / sales tax (${assumptions.taxRate}%)`} value={-result.mid.taxes} money={money} negative />
                <WaterfallRow label={`Steam cut (${assumptions.steamCutRate}%)`} value={-result.mid.steamCut} money={money} negative />
                {assumptions.withholdingRate > 0 && <WaterfallRow label={`Withholding tax (${assumptions.withholdingRate}%)`} value={-result.mid.withholding} money={money} negative />}
                <div className="netRow"><span>Net Revenue</span><b>{money(result.mid.net)}</b></div>
              </div>
              <p className="resultNote">Before publisher share, development costs, and your own income or corporate tax.</p>
            </>
          )}
        </section>
      </section>

      <section className="methodology" id="methodology">
        <div className="methodIntro">
          <p className="eyebrow"><span /> Transparent methodology</p><h2>No mystery multiplier.</h2>
          <p>Each signal creates an independent unit-sales estimate. When you provide more than one, the calculator blends them with reviews weighted highest; it never adds overlapping audiences together.</p>
        </div>
        <div className="methodCards">
          <article><span>01</span><h3>Reviews → owners</h3><p>Reviews × 30–80. This is the Boxleiter-style range requested for the project; 50× is the expected case.</p><a href="https://www.gamedeveloper.com/business/using-steam-reviews-to-estimate-sales" target="_blank" rel="noreferrer">Read the study ↗</a></article>
          <article><span>02</span><h3>Followers → wishlists</h3><p>Followers × 7–20, with 12× expected, then the wishlist conversion model is applied.</p><a href="https://gameworldobserver.com/2023/06/22/how-to-count-wishlists-steam-followers-multiplier" target="_blank" rel="noreferrer">See the survey ↗</a></article>
          <article><span>03</span><h3>Wishlists → sales</h3><p>8–30% launch-period conversion, with 18% expected. Outcomes vary sharply by genre, price, rating, and list age.</p><a href="https://partner.steamgames.com/doc/marketing/wishlist" target="_blank" rel="noreferrer">Steamworks context ↗</a></article>
          <article><span>04</span><h3>Gross → net</h3><p>Discounts, regional pricing, refunds, taxes, Steam share, and optional withholding are deducted in sequence.</p><a href="https://partner.steamgames.com/doc/finance/taxfaq?l=english&language=english" target="_blank" rel="noreferrer">Steam finance FAQ ↗</a></article>
        </div>
      </section>

      <footer><p>Steam Revenue Estimator</p><span>Directional estimates only · Not affiliated with Valve Corporation</span><a href="#top">Back to top ↑</a></footer>
    </main>
  );
}

function Assumption({ label, value, suffix, onChange }: { label: string; value: number; suffix: string; onChange: (value: string) => void }) {
  return <label><span>{label}</span><div><input type="number" min="0" max="100" step="0.5" value={value} onChange={(e) => onChange(e.target.value)} /><b>{suffix}</b></div></label>;
}

function WaterfallRow({ label, value, money, negative = false }: { label: string; value: number; money: (value: number) => string; negative?: boolean }) {
  return <div className="waterfallRow"><span>{label}</span><b className={negative ? "negative" : ""}>{negative ? "−" : ""}{money(Math.abs(value))}</b></div>;
}