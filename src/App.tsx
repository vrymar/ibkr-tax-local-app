import { useState } from 'react';
import { DividendsTable, SalesTable } from './components/DataTables';
import { FileUpload } from './components/FileUpload';
import { SettingsPanel } from './components/SettingsPanel';
import { SummaryCards } from './components/SummaryCards';
import { mapToDomainEvents } from './lib/domainMapper';
import { exportResultJson, exportSalesCsv, exportSummaryTxt } from './lib/exporters';
import { parseIbkrXml } from './lib/ibkrParser';
import { computeTaxes } from './lib/taxEngine';
import type { TaxComputationResult, UploadState, UserSettings } from './types';

const defaultSettings: UserSettings = {
  pdfoRate: 0.18,
  militaryRate: 0.05,
  dividendPdfoRate: 0.09,
};

function App() {
  const [upload, setUpload] = useState<UploadState | null>(null);
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [result, setResult] = useState<TaxComputationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelected(file: File) {
    setError(null);
    setResult(null);
    const text = await file.text();
    setUpload({ fileName: file.name, xmlText: text });
  }

  async function handleCalculate() {
    if (!upload?.xmlText) {
      setError('Спочатку завантаж XML-файл.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const parsed = parseIbkrXml(upload.xmlText);
      const domain = mapToDomainEvents(parsed);
      const computed = await computeTaxes({
        sales: domain.saleEvents,
        rsuVestings: domain.rsuVestings,
        rsuWithholdings: domain.rsuWithholdings,
        dividends: domain.dividends,
        corporateActions: domain.corporateActions,
        settings,
        baseWarnings: domain.warnings,
      });
      setResult(computed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Невідома помилка під час обчислення.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <h1>IBKR Tax Helper UA Local</h1>
        <div className="muted">Локальний React/TypeScript калькулятор для IBKR XML з курсами НБУ на точну дату події.</div>
        <div className="hint">
          Формула для інвестиційного прибутку: дохід у грн = сума продажу × курс НБУ на дату продажу; витрати у грн = сума
          придбання × курс НБУ на дату придбання; прибуток = дохід - витрати. Для дивідендів сума в гривні рахується за курсом
          НБУ на дату виплати.
        </div>
      </header>

      <FileUpload onFileSelected={handleFileSelected} fileName={upload?.fileName} />
      <SettingsPanel settings={settings} onChange={setSettings} />

      <section className="panel">
        <div className="row gap wrap">
          <button type="button" onClick={() => void handleCalculate()} disabled={loading || !upload}>
            {loading ? 'Розрахунок...' : 'Розрахувати'}
          </button>
          <button type="button" disabled={!result} onClick={() => result && exportSalesCsv(result)}>
            Експорт CSV
          </button>
          <button type="button" disabled={!result} onClick={() => result && exportResultJson(result)}>
            Експорт JSON
          </button>
          <button type="button" disabled={!result} onClick={() => result && exportSummaryTxt(result)}>
            Експорт TXT
          </button>
        </div>
        {error ? <div className="error-box">{error}</div> : null}
      </section>

      {result ? (
        <>
          <SummaryCards result={result} />
          <SalesTable lines={result.sales} />
          {result.dividends.length > 0 ? <DividendsTable lines={result.dividends} /> : null}
        </>
      ) : null}
    </main>
  );
}

export default App;
