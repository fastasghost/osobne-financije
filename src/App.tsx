import { useMemo, useState } from "react";
import type { AppSettings, Transaction } from "./types";
import {
  dailyExpenses,
  formatEur,
  monthlyExpenses,
  parseDateKey,
  yearlyExpenses,
  yearlyIncome,
} from "./finance";
import {
  loadSettings,
  loadTransactions,
  MAX_STANDARD_DAILY_LIMIT,
  saveSettings,
  saveTransactions,
} from "./storage";
import "./App.css";

type Period = "day" | "month" | "year";

function newId(): string {
  return crypto.randomUUID();
}

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [period, setPeriod] = useState<Period>("day");
  const [flash, setFlash] = useState<string | null>(null);

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [txDate, setTxDate] = useState(() => parseDateKey(new Date()));
  const [txType, setTxType] = useState<"expense" | "income">("expense");

  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [pendingLimit, setPendingLimit] = useState<number | null>(null);
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);

  const todayKey = parseDateKey(new Date());
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const todaySpent = useMemo(
    () => dailyExpenses(transactions, todayKey),
    [transactions, todayKey],
  );

  const monthSpent = useMemo(
    () => monthlyExpenses(transactions, year, month),
    [transactions, year, month],
  );

  const yearSpent = useMemo(
    () => yearlyExpenses(transactions, year),
    [transactions, year],
  );

  const yearEarnedExtra = useMemo(
    () => yearlyIncome(transactions, year),
    [transactions, year],
  );

  const dailyRemaining = Math.max(0, settings.dailyLimit - todaySpent);
  const dailyLimitReached = todaySpent >= settings.dailyLimit;
  const dailyProgress = settings.dailyLimit > 0 ? Math.min(100, (todaySpent / settings.dailyLimit) * 100) : 0;

  const monthlyIncome = settings.monthlySalary;
  const monthlyBalance = monthlyIncome - monthSpent;
  const monthlyDeficit = monthSpent > monthlyIncome && monthlyIncome > 0;

  const persistTx = (next: Transaction[]) => {
    setTransactions(next);
    saveTransactions(next);
  };

  const persistSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const showFlash = (msg: string) => {
    setFlash(msg);
    window.setTimeout(() => setFlash(null), 5000);
  };

  const trySetDailyLimit = (value: number) => {
    if (value <= 0 || Number.isNaN(value)) {
      showFlash("Dnevni limit mora biti pozitivan broj.");
      return;
    }
    if (value > MAX_STANDARD_DAILY_LIMIT && !settings.dailyLimitRaisedAbove200) {
      setPendingLimit(value);
      setLimitModalOpen(true);
      return;
    }
  };

  const confirmRaiseLimit = () => {
    if (pendingLimit == null) return;
    persistSettings({
      ...settings,
      dailyLimit: pendingLimit,
      dailyLimitRaisedAbove200: true,
    });
    showFlash(
      `Dnevni limit povećan na ${formatEur(pendingLimit)}. Pazite na potrošnju iznad standardnih ${MAX_STANDARD_DAILY_LIMIT} €.`,
    );
    setLimitModalOpen(false);
    setPendingLimit(null);
  };

  const addTransaction = () => {
    const num = parseFloat(amount.replace(",", "."));
    if (Number.isNaN(num) || num <= 0) {
      showFlash("Unesite valjan iznos veći od 0.");
      return;
    }

    if (txType === "expense" && txDate === todayKey && dailyLimitReached) {
      setBlockedModalOpen(true);
      return;
    }

    if (txType === "expense" && txDate === todayKey) {
      const after = todaySpent + num;
      if (after > settings.dailyLimit) {
        setBlockedModalOpen(true);
        showFlash(
          `Trošak bi premašio dnevni limit (${formatEur(settings.dailyLimit)}). ${
            settings.dailyLimit >= MAX_STANDARD_DAILY_LIMIT && !settings.dailyLimitRaisedAbove200
              ? "Povećajte dnevni limit iznad 200 € ako je potrebno."
              : "Danas više ne smijete trošiti."
          }`,
        );
        return;
      }
    }

    const tx: Transaction = {
      id: newId(),
      type: txType,
      amount: num,
      description: description.trim() || (txType === "expense" ? "Trošak" : "Primici"),
      date: txDate,
    };
    persistTx([tx, ...transactions]);
    setAmount("");
    setDescription("");
    showFlash(txType === "expense" ? "Trošak zabilježen." : "Primitak zabilježen.");
  };

  const filteredList = useMemo(() => {
    if (period === "day") {
      return transactions.filter((t) => t.date === todayKey);
    }
    if (period === "month") {
      return transactions.filter((t) => {
        const [y, m] = t.date.split("-").map(Number);
        return y === year && m === month;
      });
    }
    return transactions.filter((t) => Number(t.date.split("-")[0]) === year);
  }, [transactions, period, todayKey, year, month]);

  return (
    <div className="app">
      <header className="header">
        <img src="/euro-icon.svg" alt="" className="header-icon" width={48} height={48} />
        <div>
          <h1>Osobne financije Antonio</h1>
          <p>Dnevno · mjesečno · godišnje</p>
        </div>
      </header>

      {flash && <div className="alert alert-info">{flash}</div>}

      {monthlyDeficit && (
        <div className="alert alert-danger" role="alert">
          Upozorenje: mjesečna potrošnja ({formatEur(monthSpent)}) premašuje plaću (
          {formatEur(monthlyIncome)}). Raspoloživa sredstva su u <strong>minusu</strong>:{" "}
          {formatEur(monthlyBalance)}.
        </div>
      )}

      {monthSpent > monthlyIncome && monthlyIncome === 0 && (
        <div className="alert alert-warning" role="alert">
          Imate potrošnju ovog mjeseca ({formatEur(monthSpent)}), ali plaća još nije postavljena.
          Postavite iznos plaće u postavkama.
        </div>
      )}

      {dailyLimitReached && (
        <div className="alert alert-warning" role="alert">
          Dnevni limit ({formatEur(settings.dailyLimit)}) je dosegnut. Danas više ne smijete
          trošiti
          {settings.dailyLimit <= MAX_STANDARD_DAILY_LIMIT && !settings.dailyLimitRaisedAbove200
            ? " — ili povećajte limit iznad 200 € u postavkama."
            : "."}
        </div>
      )}

      <div className="tabs" role="tablist">
        {(
          [
            ["day", "Danas"],
            ["month", "Mjesec"],
            ["year", "Godina"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={period === id}
            className={`tab ${period === id ? "active" : ""}`}
            onClick={() => setPeriod(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <section className="card">
        <h2>
          {period === "day" && "Pregled — danas"}
          {period === "month" && `Pregled — ${month}./${year}.`}
          {period === "year" && `Pregled — ${year}.`}
        </h2>
        <div className="stat-grid">
          {period === "day" && (
            <>
              <div className="stat">
                <div className="stat-label">Potrošeno danas</div>
                <div className="stat-value expense">{formatEur(todaySpent)}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Preostalo (limit)</div>
                <div className="stat-value">{formatEur(dailyRemaining)}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Dnevni limit</div>
                <div className="stat-value">{formatEur(settings.dailyLimit)}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Maks. standard</div>
                <div className="stat-value">{formatEur(MAX_STANDARD_DAILY_LIMIT)}</div>
              </div>
            </>
          )}
          {period === "month" && (
            <>
              <div className="stat">
                <div className="stat-label">Plaća (mjesečno)</div>
                <div className="stat-value income">{formatEur(monthlyIncome)}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Potrošeno</div>
                <div className="stat-value expense">{formatEur(monthSpent)}</div>
              </div>
              <div className="stat" style={{ gridColumn: "1 / -1" }}>
                <div className="stat-label">Raspoloživo (plaća − trošak)</div>
                <div
                  className="stat-value"
                  style={{ color: monthlyBalance < 0 ? "var(--gsk-danger)" : "var(--gsk-success)" }}
                >
                  {formatEur(monthlyBalance)}
                </div>
              </div>
            </>
          )}
          {period === "year" && (
            <>
              <div className="stat">
                <div className="stat-label">Potrošeno (godina)</div>
                <div className="stat-value expense">{formatEur(yearSpent)}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Dodatni primici</div>
                <div className="stat-value income">{formatEur(yearEarnedExtra)}</div>
              </div>
              <div className="stat" style={{ gridColumn: "1 / -1" }}>
                <div className="stat-label">Procijenjena god. plaća (12 × mj.)</div>
                <div className="stat-value income">{formatEur(monthlyIncome * 12)}</div>
              </div>
            </>
          )}
        </div>

        {period === "day" && (
          <div className="progress-wrap">
            <div className="progress-bar">
              <div
                className={`progress-fill ${dailyProgress >= 100 ? "over" : ""}`}
                style={{ width: `${dailyProgress}%` }}
              />
            </div>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Postavke</h2>
        <div className="form-row">
          <label>
            Mjesečna plaća (€)
            <input
              type="number"
              min={0}
              step={0.01}
              value={settings.monthlySalary || ""}
              onChange={(e) => {
                const v = parseFloat(e.target.value) || 0;
                persistSettings({ ...settings, monthlySalary: v });
              }}
            />
          </label>
          <label>
            Dnevni limit (€, max {MAX_STANDARD_DAILY_LIMIT} bez potvrde)
            <input
              type="number"
              min={1}
              step={1}
              value={settings.dailyLimit}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (v > MAX_STANDARD_DAILY_LIMIT && settings.dailyLimit <= MAX_STANDARD_DAILY_LIMIT) {
                  trySetDailyLimit(v);
                } else if (v <= MAX_STANDARD_DAILY_LIMIT) {
                  persistSettings({
                    ...settings,
                    dailyLimit: v,
                    dailyLimitRaisedAbove200: false,
                  });
                } else if (settings.dailyLimitRaisedAbove200 && v > MAX_STANDARD_DAILY_LIMIT) {
                  persistSettings({ ...settings, dailyLimit: v });
                }
              }}
              onBlur={(e) => {
                const v = parseFloat(e.target.value);
                if (v > MAX_STANDARD_DAILY_LIMIT && !settings.dailyLimitRaisedAbove200) {
                  persistSettings({ ...settings, dailyLimit: MAX_STANDARD_DAILY_LIMIT });
                }
              }}
            />
          </label>
        </div>
        {settings.dailyLimit >= MAX_STANDARD_DAILY_LIMIT &&
          !settings.dailyLimitRaisedAbove200 &&
          todaySpent >= MAX_STANDARD_DAILY_LIMIT && (
            <p className="empty" style={{ marginTop: "0.5rem" }}>
              Dosegli ste 200 € danas. Za daljnju potrošnju povećajte dnevni limit u polju iznad.
            </p>
          )}
      </section>

      <section className="card">
        <h2>Novi unos</h2>
        <div className="form-row">
          <label>
            Vrsta
            <select value={txType} onChange={(e) => setTxType(e.target.value as "expense" | "income")}>
              <option value="expense">Trošak</option>
              <option value="income">Primitak</option>
            </select>
          </label>
          <label>
            Datum
            <input type="date" value={txDate} onChange={(e) => setTxDate(e.target.value)} />
          </label>
          <label>
            Iznos (€)
            <input
              type="number"
              min={0.01}
              step={0.01}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          <label>
            Opis
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="npr. namirnice"
            />
          </label>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={addTransaction}
          disabled={txType === "expense" && txDate === todayKey && dailyLimitReached}
        >
          Spremi
        </button>
      </section>

      <section className="card">
        <h2>Transakcije ({filteredList.length})</h2>
        {filteredList.length === 0 ? (
          <p className="empty">Nema unosa za odabrano razdoblje.</p>
        ) : (
          <ul className="tx-list">
            {filteredList.map((t) => (
              <li key={t.id} className="tx-item">
                <div>
                  <div className="tx-desc">{t.description}</div>
                  <div className="tx-meta">{t.date}</div>
                </div>
                <span className={`tx-amount ${t.type}`}>
                  {t.type === "expense" ? "−" : "+"}
                  {formatEur(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {limitModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <h3>Povećanje dnevnog limita</h3>
            <p>
              Standardni dnevni limit ne smije prelaziti <strong>{MAX_STANDARD_DAILY_LIMIT} €</strong>{" "}
              bez vaše potvrde. Želite li postaviti limit na{" "}
              <strong>{pendingLimit != null ? formatEur(pendingLimit) : ""}</strong>?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setLimitModalOpen(false);
                  setPendingLimit(null);
                }}
              >
                Odustani
              </button>
              <button type="button" className="btn btn-secondary" onClick={confirmRaiseLimit}>
                Povećaj limit
              </button>
            </div>
          </div>
        </div>
      )}

      {blockedModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <h3>Potrošnja blokirana</h3>
            <p>
              Dnevni limit je iskorišten. Danas više ne smijete dodavati troškove dok ne povećate
              dnevni limit (potrebno iznad {MAX_STANDARD_DAILY_LIMIT} €) ili sutra ne nastavite s
              novim limitom.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={() => setBlockedModalOpen(false)}>
                Razumijem
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}