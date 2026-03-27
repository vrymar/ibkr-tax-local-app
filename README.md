# IBKR Tax Helper UA Local

Локальний односторінковий застосунок на TypeScript + React для обробки XML-звітів Interactive Brokers у браузері.

## Що вміє

- імпортує XML Flex Query / Activity Statement від IBKR
- парсить `Trades > Lot`
- парсить `CorporateActions > CorporateAction`
- парсить `StockGrantActivities > StockGrantActivity`
- рахує продажі в режимі **UAH by event**:
  - дохід у грн = `proceeds * курс НБУ на дату продажу`
  - витрати у грн = `cost * курс НБУ на дату набуття/openDateTime`
- рахує **legacy helper mode**:
  - `fifoPnlRealized * курс НБУ на дату продажу`
- показує compare-mode між двома підходами
- окремо обробляє RSU vesting та RSU withholding
- окремо показує corporate actions
- експортує CSV / JSON / TXT

## Запуск

```bash
npm install
npm run dev
```

Потім відкрити локальну адресу Vite, зазвичай:

```bash
http://127.0.0.1:5173
```

## Build

```bash
npm run build
npm run preview
```

## Важливо

- застосунок **не має бекенда**
- XML обробляється локально у браузері
- курси беруться з **НБУ API** напряму з фронтенда
- якщо НБУ не повертає курс на конкретну дату, можна вибрати політику fallback на попередню доступну дату

## Обмеження поточної версії

- не реалізовано повний окремий модуль для дивідендів / withholding tax по dividends
- не реалізовано складні сценарії реконструкції cost basis через corporate actions; для податкового розрахунку береться `cost` безпосередньо з `Lot`
- точність розрахунку залежить від коректності полів `cost`, `proceeds`, `openDateTime`, `fifoPnlRealized` в XML
- це інженерний калькулятор для перевірки й підготовки розрахунку, а не офіційний податковий висновок

## Формування XML в Interactive Brokers

Для формування Flex-запиту вам потрібно перейти у вкладку звіти в обліковому записі на сайті Interactive Brokers.

1. Увійти до облікового запису [Interactive Brokers](https://www.interactivebrokers.co.uk/sso/Login).
2. Вкладка `Performance & Reports \ Flex-запросы`
3. В таблиці `Activity Flex Query` натискаємо `+`
4. Указуємо обов'язкове ім'я в полі `Query Name`
5. У таблиці `Sections` вибираємо `Cash Transaction → Dividends, Payment in Lieu of Dividends, Withholding Tax, 871(m) Withholding, Other Income, Brokers interest received, Bond Interest Paid, Bond Interest Received, Detail` та ставимо галочку `Select all → Save`.
6. У таблиці `Section`s вибираємо `Corporate Actions → Detail` та ставимо галочку `Select all → Save`
7. У таблиці `Sections` вибираємо `Grant Activity → Detail` та ставимо галочку `Select all → Save`
8. У таблиці `Sections` вибираємо `Trades → Closed Lots, Execution` (якщо у вас були операції з опціонами) та ставимо галочку `Select all → Save`. 
> ВАЖЛИВО!: Не перевіряв з опціонами. Скоріш за все не працює з ними.
9. Вибираємо `Display Account Alias in Place of Account ID? → Yes`
10. Натискаємо `Continue → Create — Ok`
11. У вас має з'явитися рядок з ім'ям яке ви зазначили раніше, праворуч від назви, натисніть стрілку → `Run`
12. У діалоговому вікні, виберіть `Period → Custom Date Range` та вкажіть термін за який плануєте формувати звіт, зазвичай, це один календарний рік.
13. В діалозі, натисніть кнопку `Run` та дочекайтесь коли запит буде сформовано.
14. Вигрузіть XML-файл запиту та завантажте в цей додаток.

## Video Sources
https://www.youtube.com/watch?v=Hc6UvE30R6A&t=2s
https://www.youtube.com/watch?v=VPPTnm6brXU&list=PL6cskJvTJdDx2-dP8tQhV19hjKgPBRhH4&index=20
