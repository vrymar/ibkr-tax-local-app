import type { TaxComputationResult } from '../types';
import { formatNumber } from '../lib/utils';

interface SummaryCardsProps {
  result: TaxComputationResult;
}

interface SummaryItem {
  title: string;
  value: string;
  tooltip: string;
  accent?: boolean;
}

function SummaryCard({ item }: { item: SummaryItem }) {
  return (
    <article className={`card${item.accent ? ' accent-card' : ''}`} title={item.tooltip}>
      <div className="card-title">{item.title}</div>
      <strong>{item.value}</strong>
    </article>
  );
}

export function SummaryCards({ result }: SummaryCardsProps) {
  const summary = result.summary;

  const tradeItems: SummaryItem[] = [
    {
      title: 'Продажі: дохід, грн',
      value: formatNumber(summary.totalSalesIncomeUah),
      tooltip: 'Загальна сума доходу від продажу цінних паперів у гривні за курсом НБУ на дату продажу.',
    },
    {
      title: 'Продажі: витрати, грн',
      value: formatNumber(summary.totalSalesExpenseUah),
      tooltip: 'Загальна сума витрат на придбання проданих активів у гривні за курсом НБУ на дату придбання.',
    },
    {
      title: 'Прибуток від продажів, грн',
      value: formatNumber(summary.totalSalesProfitUah),
      tooltip: 'Фінансовий результат від продажів: дохід мінус витрати за всіма продажами.',
    },
    {
      title: 'ПДФО / ВЗ по продажах, грн',
      value: `${formatNumber(summary.totalSalesPdfoUah)} / ${formatNumber(summary.totalSalesMilitaryUah)}`,
      tooltip: 'Сума ПДФО та військового збору, розрахована лише для оподатковуваного прибутку від продажів.',
      accent: true,
    },
  ];

  const dividendItems: SummaryItem[] = [
    {
      title: 'Дивіденди, грн',
      value: formatNumber(summary.totalDividendIncomeUah),
      tooltip: 'Загальна сума нарахованих дивідендів у гривні за курсом НБУ на дату виплати або дату звіту.',
    },
    {
      title: 'Податок утримано з дивідендів, грн',
      value: formatNumber(summary.totalDividendTaxUah),
      tooltip: 'Податок, який брокер або емітент уже утримав із дивідендів, перерахований у гривню.',
    },
    {
      title: 'ПДФО / ВЗ по дивідендах, грн',
      value: `${formatNumber(summary.totalDividendPdfoUah)} / ${formatNumber(summary.totalDividendMilitaryUah)}`,
      tooltip: 'Сума українського ПДФО та військового збору, розрахована на базу дивідендів.',
      accent: true,
    },
  ];

  return (
    <section className="panel">
      <h2>3. Підсумок</h2>

      <div className="summary-sections">
        <section className="summary-block">
          <h3>Продажі</h3>
          <div className="grid cards">
            {tradeItems.map((item) => (
              <SummaryCard key={item.title} item={item} />
            ))}
          </div>
        </section>

        <section className="summary-block">
          <h3>Дивіденди</h3>
          <div className="grid cards">
            {dividendItems.map((item) => (
              <SummaryCard key={item.title} item={item} />
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
