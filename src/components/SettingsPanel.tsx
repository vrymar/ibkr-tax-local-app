import type { UserSettings } from '../types';

interface SettingsPanelProps {
  settings: UserSettings;
  onChange: (settings: UserSettings) => void;
}

function toPercentValue(value: number): number {
  return value * 100;
}

function fromPercentValue(value: string): number {
  return (Number(value) || 0) / 100;
}

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  return (
    <section className="panel">
      <h2>2. Податкові ставки</h2>
      <div className="grid two-columns">
        <label>
          <span>ПДФО для інвестприбутку, %</span>
          <input
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={toPercentValue(settings.pdfoRate)}
            onChange={(e) => onChange({ ...settings, pdfoRate: fromPercentValue(e.target.value) })}
          />
        </label>

        <label>
          <span>ПДФО для дивідендів, %</span>
          <input
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={toPercentValue(settings.dividendPdfoRate)}
            onChange={(e) => onChange({ ...settings, dividendPdfoRate: fromPercentValue(e.target.value) })}
          />
        </label>

        <label>
          <span>Військовий збір, %</span>
          <input
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={toPercentValue(settings.militaryRate)}
            onChange={(e) => onChange({ ...settings, militaryRate: fromPercentValue(e.target.value) })}
          />
        </label>
      </div>
    </section>
  );
}
