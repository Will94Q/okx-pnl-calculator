# OKX 損益計算機 · Crypto Trade P&L Calculator

計算在 [OKX](https://www.okx.com) 用 USDT 買賣虛擬貨幣（BTC、PENGU…）時，**扣掉手續費後每一筆交易實際賺／賠多少 USDT**。

純靜態單頁（HTML / CSS / 原生 JavaScript），無需安裝、無需後端，瀏覽器打開即可用；支援電腦與手機（RWD）。所有歷史紀錄僅存在你自己的瀏覽器（localStorage），不會上傳到任何伺服器。

## 功能

- 輸入買入價、賣出價、數量（或改用「投入本金 USDT」自動換算數量）與手續費率
- 計算淨損益、報酬率、買賣手續費、總成本、賣出淨額
- 一鍵把試算加入歷史紀錄，顯示累計淨損益與筆數
- 單筆刪除／清空全部
- 賺綠賠紅的語意色、深色介面、自製 SVG icon

## 手續費說明

OKX 現貨一般用戶費率：**Taker 0.1%、Maker 0.08%**。
費率欄位可自行修改（VIP 等級、用 OKB 折抵時填你的實際費率）。買入與賣出各收一次手續費。
> 費率會依帳戶等級變動，請以你 OKX 帳戶實際費率為準。官方費率：<https://www.okx.com/fees>

## 計算方式

```
買入金額 = 買入價 × 數量
買入手續費 = 買入金額 × 費率
總成本   = 買入金額 + 買入手續費

賣出金額 = 賣出價 × 數量
賣出手續費 = 賣出金額 × 費率
賣出淨額 = 賣出金額 − 賣出手續費

淨損益  = 賣出淨額 − 總成本
報酬率  = 淨損益 / 總成本 × 100%
```

## 本機使用

直接用瀏覽器打開 `index.html` 即可。

## 發佈到 GitHub Pages

1. 在 GitHub 建立一個新的 repository（例如 `okx-pnl-calculator`）。
2. 把本資料夾推上去：
   ```bash
   git init
   git add .
   git commit -m "init: OKX P&L calculator"
   git branch -M main
   git remote add origin https://github.com/<你的帳號>/okx-pnl-calculator.git
   git push -u origin main
   ```
3. 到 repo 的 **Settings → Pages**，Source 選 `Deploy from a branch`，Branch 選 `main` / `root`，儲存。
4. 稍等一兩分鐘，即可透過 `https://<你的帳號>.github.io/okx-pnl-calculator/` 開啟（手機、電腦皆可）。

## 檔案結構

```
index.html    頁面結構
style.css     樣式、深色主題、RWD
app.js        計算邏輯與 localStorage 歷史
favicon.svg   icon / logo
```
