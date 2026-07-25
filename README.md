# Steam Revenue Estimator

Статический калькулятор примерной выручки Steam-игры по одному, двум или трём доступным сигналам: количеству обзоров, подписчикам центра сообщества и вишлистам. Вишлисты вводить необязательно.

Калькулятор показывает диапазон продаж и проводит ожидаемую выручку через скидки и региональные цены, возвраты, VAT / sales tax, долю Steam и опциональный withholding tax. Итог — примерный **Net Revenue** разработчика до расходов, доли издателя и корпоративного налога.

## Методика

- Reviews → owners: `30× / 50× / 80×`.
- Followers → wishlists: `7× / 12× / 20×`, затем wishlist conversion.
- Wishlists → sales: `8% / 18% / 30%` для консервативного, ожидаемого и оптимистичного сценария.
- При нескольких сигналах оценки не складываются: они смешиваются с весами `reviews 3`, `wishlists 2`, `followers 1`.
- Финансовые параметры можно менять прямо в интерфейсе.

Результаты ориентировочные: жанр, возраст игры и вишлистов, рейтинг, источники трафика, региональная структура и история скидок могут сильно изменить фактические значения.

## Локальный запуск

Требуется Node.js 22+.

```bash
npm install
npm run dev
```

Откройте `http://localhost:3000`.

Проверки:

```bash
npm test
npm run lint
npm run build
```

## Публикация на GitHub Pages

1. Создайте GitHub-репозиторий и отправьте проект в ветку `main` или `master`.
2. В настройках репозитория откройте **Settings → Pages**.
3. В **Build and deployment → Source** выберите **GitHub Actions**.
4. Workflow `.github/workflows/deploy-pages.yml` соберёт статический сайт и опубликует его автоматически.

Проект не требует API, базы данных или секретов.

## Источники

- [Using Steam reviews to estimate sales](https://www.gamedeveloper.com/business/using-steam-reviews-to-estimate-sales)
- [Followers-to-wishlists survey](https://gameworldobserver.com/2023/06/22/how-to-count-wishlists-steam-followers-multiplier)
- [Steamworks: Wishlists](https://partner.steamgames.com/doc/marketing/wishlist)
- [Steamworks: Taxes FAQ](https://partner.steamgames.com/doc/finance/taxfaq?l=english&language=english)

Not affiliated with Valve Corporation. Directional estimates only.