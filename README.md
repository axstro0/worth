# Worth

A private net worth tracker for iPhone (installable web app).

- Unlimited bank accounts, e-wallets, cash, investments, credit cards and loans
- Other assets (property, vehicles, stocks, business stakes, crypto, collectibles), each with an **Include in net worth** switch
- PHP or USD display with a manually set exchange rate
- Net worth history chart, breakdown and hide-balances mode
- Works offline

## Privacy

All data is stored in your phone's local storage. The app makes no network requests:
the page's Content-Security-Policy sets `connect-src 'none'`, so the browser blocks any attempt.
Use **Settings → Export Backup** to keep a copy.

## Install on iPhone

Open the site in Safari → Share → **Add to Home Screen**. Add it to the Home Screen *before* entering data:
the Home Screen app has its own storage, separate from Safari.

## Run locally

```bash
python3 -m http.server 8765
```
