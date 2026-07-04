"use strict";

const STORAGE_KEY = "okx-pnl-records";

const $ = (id) => document.getElementById(id);

const els = {
  form: $("calc-form"),
  coin: $("coin"),
  buyPrice: $("buyPrice"),
  sellPrice: $("sellPrice"),
  qty: $("qty"),
  cost: $("cost"),
  fee: $("fee"),
  qtyField: $("qty-field"),
  costField: $("cost-field"),
  addRecord: $("add-record"),
  resetBtn: $("reset-btn"),
  resultEmpty: $("result-empty"),
  resultBody: $("result-body"),
  pnlBox: $("pnl-box"),
  pnlValue: $("pnl-value"),
  pnlRoi: $("pnl-roi"),
  rBuy: $("r-buy"),
  rBuyFee: $("r-buyfee"),
  rCost: $("r-cost"),
  rSell: $("r-sell"),
  rSellFee: $("r-sellfee"),
  rNet: $("r-net"),
  rTotalFee: $("r-totalfee"),
  historyBody: $("history-body"),
  historyEmpty: $("history-empty"),
  sumCount: $("sum-count"),
  sumPnl: $("sum-pnl"),
  clearAll: $("clear-all"),
};

let inputMode = "qty"; // "qty" | "cost"
let lastResult = null;

/* ---------- helpers ---------- */

const fmt = (n, dp = 2) =>
  Number(n).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });

// 小數量的幣（如 BTC）保留較多位數
const fmtQty = (n) => {
  const abs = Math.abs(n);
  const dp = abs > 0 && abs < 1 ? 8 : abs < 1000 ? 4 : 2;
  return Number(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: dp });
};

const num = (el) => {
  const v = parseFloat(el.value);
  return Number.isFinite(v) ? v : NaN;
};

/* ---------- 核心計算 ---------- */

function compute() {
  const buyPrice = num(els.buyPrice);
  const sellPrice = num(els.sellPrice);
  const feePct = num(els.fee);
  const feeRate = (Number.isFinite(feePct) ? feePct : 0) / 100;

  let qty;
  if (inputMode === "cost") {
    const cost = num(els.cost);
    if (!(cost > 0) || !(buyPrice > 0)) return null;
    qty = cost / buyPrice;
  } else {
    qty = num(els.qty);
  }

  if (!(buyPrice > 0) || !(sellPrice >= 0) || !(qty > 0)) return null;

  const buyAmount = buyPrice * qty;
  const buyFee = buyAmount * feeRate;
  const totalCost = buyAmount + buyFee;

  const sellAmount = sellPrice * qty;
  const sellFee = sellAmount * feeRate;
  const netSell = sellAmount - sellFee;

  const netPnl = netSell - totalCost;
  const roi = totalCost > 0 ? (netPnl / totalCost) * 100 : 0;
  const totalFee = buyFee + sellFee;

  return {
    coin: (els.coin.value || "—").trim().toUpperCase(),
    buyPrice, sellPrice, qty, feePct: Number.isFinite(feePct) ? feePct : 0,
    buyAmount, buyFee, totalCost, sellAmount, sellFee, netSell,
    netPnl, roi, totalFee,
  };
}

function renderResult(r) {
  if (!r) {
    els.resultEmpty.classList.remove("hidden");
    els.resultBody.classList.add("hidden");
    els.addRecord.disabled = true;
    lastResult = null;
    return;
  }
  lastResult = r;
  els.resultEmpty.classList.add("hidden");
  els.resultBody.classList.remove("hidden");
  els.addRecord.disabled = false;

  const gain = r.netPnl >= 0;
  const cls = gain ? "up" : "down";
  const sign = gain ? "+" : "-";
  els.pnlValue.textContent = `${sign}${fmt(Math.abs(r.netPnl))}`;
  els.pnlValue.className = "pnl-value " + cls;
  els.pnlRoi.textContent = `${gain ? "+" : ""}${fmt(r.roi)}%（報酬率）`;
  els.pnlRoi.className = "pnl-roi " + cls;

  els.rBuy.textContent = fmt(r.buyAmount);
  els.rBuyFee.textContent = fmt(r.buyFee);
  els.rCost.textContent = fmt(r.totalCost);
  els.rSell.textContent = fmt(r.sellAmount);
  els.rSellFee.textContent = fmt(r.sellFee);
  els.rNet.textContent = fmt(r.netSell);
  els.rTotalFee.textContent = fmt(r.totalFee);
}

/* ---------- 歷史紀錄 ---------- */

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function renderHistory() {
  const records = loadRecords();
  els.historyBody.innerHTML = "";

  if (records.length === 0) {
    els.historyEmpty.classList.remove("hidden");
  } else {
    els.historyEmpty.classList.add("hidden");
  }

  let total = 0;
  for (const rec of records) {
    total += rec.netPnl;
    const tr = document.createElement("tr");
    const gain = rec.netPnl >= 0;
    const cls = gain ? "up" : "down";
    const sign = gain ? "+" : "-";
    tr.innerHTML =
      `<td>${rec.date}</td>` +
      `<td>${escapeHtml(rec.coin)}</td>` +
      `<td>${fmt(rec.buyPrice)}</td>` +
      `<td>${fmt(rec.sellPrice)}</td>` +
      `<td>${fmtQty(rec.qty)}</td>` +
      `<td>${fmt(rec.feePct)}%</td>` +
      `<td class="${cls}">${sign}${fmt(Math.abs(rec.netPnl))}</td>` +
      `<td class="${cls}">${gain ? "+" : ""}${fmt(rec.roi)}%</td>` +
      `<td><button class="row-del" data-id="${rec.id}" title="刪除" aria-label="刪除此筆">✕</button></td>`;
    els.historyBody.appendChild(tr);
  }

  els.sumCount.textContent = String(records.length);
  els.sumPnl.textContent = `${total >= 0 ? "+" : "-"}${fmt(Math.abs(total))}`;
  els.sumPnl.className = "mono " + (total >= 0 ? "up" : "down");
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function addRecord() {
  if (!lastResult) return;
  const records = loadRecords();
  records.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    date: new Date().toLocaleDateString("zh-TW"),
    coin: lastResult.coin,
    buyPrice: lastResult.buyPrice,
    sellPrice: lastResult.sellPrice,
    qty: lastResult.qty,
    feePct: lastResult.feePct,
    netPnl: lastResult.netPnl,
    roi: lastResult.roi,
  });
  saveRecords(records);
  renderHistory();
}

function deleteRecord(id) {
  const records = loadRecords().filter((r) => r.id !== id);
  saveRecords(records);
  renderHistory();
}

/* ---------- 事件 ---------- */

els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  renderResult(compute());
});

// 輸入模式切換
document.querySelectorAll(".toggle-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    inputMode = btn.dataset.mode;
    document.querySelectorAll(".toggle-btn").forEach((b) => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    els.qtyField.classList.toggle("hidden", inputMode !== "qty");
    els.costField.classList.toggle("hidden", inputMode !== "cost");
  });
});

els.addRecord.addEventListener("click", addRecord);

els.resetBtn.addEventListener("click", () => {
  // 讓瀏覽器先清空欄位，再重置結果與 fee 預設
  setTimeout(() => {
    els.fee.value = "0.1";
    renderResult(null);
  }, 0);
});

els.historyBody.addEventListener("click", (e) => {
  const btn = e.target.closest(".row-del");
  if (btn) deleteRecord(btn.dataset.id);
});

els.clearAll.addEventListener("click", () => {
  if (loadRecords().length === 0) return;
  if (confirm("確定要清空全部歷史紀錄嗎？此動作無法復原。")) {
    saveRecords([]);
    renderHistory();
  }
});

/* ---------- 初始化 ---------- */
renderHistory();
