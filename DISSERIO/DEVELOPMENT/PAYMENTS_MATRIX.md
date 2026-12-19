# PAYMENTS MATRIX (черновик, проверено 20.12.2026)

Допущение: продавец — ИП в Казахстане (по данным проекта; **подтвердить**, OWNER_ACTIONS 5/28). Если страна юрлица или счёта другая, матрицу пересчитать. Реальных платежей нет; всё ниже — план и sandbox.

## 1. Способы приёма

| Способ | Кому продаём | Что подтверждено источником | Автоподтверждение (webhook) | Возвраты | Статус для DISSERIO |
|---|---|---|---|---|---|
| Kaspi QR / удалённая оплата по ссылке (Kaspi Pay, есть у владельца) | Покупатели в РК с Kaspi.kz | Приём Kaspi QR для ИП/ТОО; ссылка на оплату — покупатель сам вводит сумму, кассиру приходит уведомление | **Нет** (уведомление в приложении, не API) | вручную в Kaspi Pay | Только ручные заказы услуг: счёт → ссылка → менеджер отмечает оплату |
| «Платежи на Kaspi.kz» (поставщики услуг) | РК | отдельная заявка и договор | по договору (уточнить) | по договору | Запросить у Kaspi: договор, тест-среда, уведомление об оплате, комиссии, выплаты |
| Kaspi QR API (MPP) | РК | регламент MPP: scan/checkout/notifyPayment/refund, IPSec | да, но для MPP-провайдеров | да | Не считать доступным без подтверждения Kaspi |
| Paddle (MoR) | весь мир (кроме санкционных) | продаёт в 200+ стран, сам считает и платит налоги; есть отзыв продавца из РК; для части стран возможна SWIFT-комиссия ~$15 за выплату | да | да (Paddle) | Кандидат №1 для SaaS/инструментов; KYC владельца |
| Dodo Payments (MoR) | весь мир | Казахстан и Вьетнам в списке стран мерчантов и выплат; принимает карты, Apple/Google Pay; тенге через Adaptive Currency | да | да | Кандидат №2 |
| Polar (MoR) | весь мир | выплаты через Stripe Connect Express только в странах их списка | да | да | Проверить, есть ли KZ в списке при онбординге |
| Bybit Pay | держатели Bybit | API create_pay с webhookUrl, валюта USDT; мерчант проходит KYB | да | — | Только после проверки законности крипто-приёма для ИП РК и санкций; не включать сейчас |
| Прочие криптошлюзы | — | — | — | — | Не включать до юриста |

## 2. Архитектура (одна для всех продуктов)
- `PaymentProvider` (интерфейс): `create_checkout`, `verify_webhook`, `refund`, `fetch_settlements`.
- Адаптеры: `ManualKaspiLink` (ручное подтверждение админом, без webhook), `Paddle`, `Dodo`; позже `KaspiOnline` (после договора).
- Ledger (двойная запись) для кредитов/кошелька; идемпотентность по `provider_event_id`; ежедневная сверка.
- Выбор провайдера: страна покупателя + продукт + валюта. РК + услуга → Kaspi-ссылка; инструменты/SaaS → MoR.
- Карты не храним; только hosted checkout.

## 3. Что нужно от владельца (одним списком)
1. Подтвердить страну и форму бизнеса (ИП РК?) и счёт для выплат.
2. Kaspi: подключены ли «Платежи на Kaspi.kz» или только QR/ссылки; договор и комиссии.
3. Выбрать MoR (Paddle или Dodo) и пройти KYC самому; ключи — в GitHub Secrets.
4. Цены и оферта — после расчёта себестоимости (MONETIZATION.md).

## Источники
- Kaspi: см. PROJECT_PASSPORT.md §15 (guide.kaspi.kz, kaspipay.kz/documents/p5r.pdf)
- Paddle: https://developer.paddle.com/concepts/sell/supported-countries-locales ; опыт продавца из РК: https://astanahub.com/en/blog/platezhi-za-saas-dollary-cherez-paddle-tenge-cherez-lokalnyi-shliuz-i-gde-ia-poteriala-tri-nedeli
- Dodo: https://docs.dodopayments.com/miscellaneous/accepted-countries-and-territories ; https://dodopayments.com/payments-in/kazakhstan
- Polar: https://polar.sh/docs/merchant-of-record/supported-countries
- Bybit Pay: https://bybit-exchange.github.io/pay-docs/scan-payment/create-payment
