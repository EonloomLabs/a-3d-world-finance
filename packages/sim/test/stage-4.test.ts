import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  AYU_LOSS,
  BANK_BEFORE,
  BORROWED,
  BRANCH_COST,
  BAKERY_SHARES,
  chapter19Defaults,
  chapter20Defaults,
  chapter21Defaults,
  chapter22Defaults,
  chapter23Defaults,
  chapter24Defaults,
  DIVIDEND,
  DOCK_BID,
  FOUNDER_KEEPS,
  grow,
  HOLDERS,
  ISSUE_PRICE,
  LOAN,
  NOW,
  PEAK,
  PRICE_PATH,
  runChapter19,
  runChapter20,
  runChapter21,
  runChapter22,
  runChapter23,
  runChapter24,
  saveEveryYear,
  SAVING_YEARS,
  SHOP_TOTAL,
  SICK_PRICE,
  totalAssets,
  WHEAT_HIGH,
  WHEAT_LOW,
  WHEAT_NOW,
  worth,
} from '../src/stage-4.ts';

test('第 19 章：开店要 100 元，手里 20 元；攒钱要 16 个月；亲戚借到 50 还差 30；贷款每月还 4 元剩 21 元（V1）', () => {
  assert.equal(SHOP_TOTAL, 100);
  const run = (way: 'save' | 'relatives' | 'bank' | 'investor', patch = {}) => runChapter19({ ...chapter19Defaults, way, ...patch });
  assert.equal(run('save').opensInMonths, 16);
  assert.equal(run('save').keepsShop, false);
  assert.deepEqual([run('relatives').raised, run('relatives').shortfall], [50, 30]);
  const bank = run('bank');
  assert.deepEqual([bank.raised, bank.monthlyPayment, bank.monthlyKept, bank.opensInMonths], [LOAN.amount, 4, 21, 1]);
  assert.equal(run('investor').profitShared, 0.5);
});

test('第 19 章的「如果」：利率 40% 还款大增、借钱办宴会日子更紧、大水烤炉被收走银行也亏、没有抵押借不到、一百个人一起借（V1）', () => {
  const run = (patch = {}) => runChapter19({ ...chapter19Defaults, way: 'bank', ...patch });
  assert.equal(run({ highRate: true }).monthlyPayment, null);
  assert.equal(run({ spentOnParty: true }).monthlyKept, 6);
  const flood = run({ flood: true });
  assert.ok(flood.loseOven && flood.bankLoses);
  assert.equal(run({ noCollateral: true }).access, 0);
  assert.ok(run({ everyoneBorrows: true }).systemic);
});

test('第 20 章：账本两边平；给麦麦贷款后资产 180、存款 170、金库 20；贱卖 160 换 96，亏 64 资不抵债（V1）', () => {
  assert.equal(totalAssets(BANK_BEFORE), BANK_BEFORE.deposits + BANK_BEFORE.equity);
  const run = (way: 'close' | 'fireSale' | 'openBooks' | 'lender', patch = {}) => runChapter20({ ...chapter20Defaults, way, ...patch });
  const r = run('fireSale');
  assert.equal(totalAssets(r.after), 180);
  assert.equal(r.after.deposits, 170);
  assert.equal(totalAssets(r.after), r.after.deposits + r.after.equity);
  assert.deepEqual([r.wantOut, r.vault, r.fireSaleCash, r.equityAfter], [170, 20, 96, -54]);
  assert.equal(run('close').queue, 2);
  assert.equal(run('openBooks').queue, 1);
  assert.equal(run('lender').queue, 0);
  assert.ok(run('lender').lenderOfLastResort);
});

test('第 20 章的「如果」：阿渔的贷款损失 30 元，自己的钱 10 元变成负 20，40 元还剩 10；存款保险挤兑消失但更敢冒险（V1）', () => {
  assert.equal(BANK_BEFORE.equity - AYU_LOSS, -20);
  const thick = runChapter20({ ...chapter20Defaults, way: 'openBooks', thickCapital: true });
  assert.equal(thick.equityAfterAyuLoss, 10);
  assert.equal(totalAssets(thick.after), thick.after.deposits + thick.after.equity);
  const insured = runChapter20({ ...chapter20Defaults, way: 'close', depositInsurance: true });
  assert.deepEqual([insured.queue, insured.moralHazard], [0, true]);
  assert.ok(runChapter20({ ...chapter20Defaults, way: 'close', concentrated: true }).concentrated);
});

test('第 21 章：100 元按 5% 存 10 年是 163 元，8% 是 216 元；B 相当于每年 7.2%（V1）', () => {
  const run = (patch = {}) => runChapter21({ ...chapter21Defaults, ...patch });
  assert.equal(Math.round(run().aIn10Years), 163);
  assert.equal(run().better, 'B');
  assert.equal(Math.round(run({ rate: 0.08 }).aIn10Years), 216);
  assert.equal(run({ rate: 0.08 }).better, 'A');
  assert.equal(Math.round(run().impliedRate * 1000) / 10, 7.2);
  assert.equal(grow(100, 0, 10), 100);
});

test('第 21 章的「如果」：利率为零时间没有价格；物价涨 5% 实际利率是 0；每年存 10 元存 47 年大约 1800 元（V1）', () => {
  const run = (patch = {}) => runChapter21({ ...chapter21Defaults, ...patch });
  assert.equal(run({ rate: 0 }).aIn10Years, 100);
  assert.equal(run({ inflation: true }).realRate, 0);
  assert.ok(run({ rumor: true }).demandsMore);
  const saving = run({ saving: true });
  assert.equal(SAVING_YEARS, 47);
  assert.equal(saving.deposited, 470);
  assert.ok(Math.abs(saving.savingsAt65! - 1800) < 50, `${saving.savingsAt65}`);
  assert.equal(saveEveryYear(10, 0, 47), 470);
});

test('第 22 章：分店要 1000 元，100 份留 50 卖 50，每份 20；30 元卖掉 10 份赚 100；分红每份 2 元；3 元按 10% 值 30 元（V1）', () => {
  assert.equal((BAKERY_SHARES - FOUNDER_KEEPS) * ISSUE_PRICE, BRANCH_COST);
  assert.deepEqual([DOCK_BID, SICK_PRICE], [30, 15]);
  const run = (way: 'sell' | 'hold' | 'value' | 'herd', patch = {}) => runChapter22({ ...chapter22Defaults, way, ...patch });
  assert.equal(run('sell').gainIfSold, 100);
  assert.equal(run('hold').yearlyDividend, DIVIDEND * HOLDERS.guoshang);
  assert.equal(run('hold').yearlyDividend, 20);
  assert.equal(run('value').value, 30);
  assert.equal(worth(DIVIDEND, 0.1), ISSUE_PRICE);
});

test('第 22 章的「如果」：利率上升股价下跌、技术冲击说不准、码头取消回到 20、大火一文不值、卖掉 90 份失去控制权（V1）', () => {
  const run = (patch = {}) => runChapter22({ ...chapter22Defaults, way: 'hold', ...patch });
  assert.equal(run({ rateUp: true }).direction, -1);
  assert.equal(run({ techShock: true }).direction, 0);
  assert.equal(run({ dockCancelled: true }).value, 20);
  assert.ok(run({ fire: true }).worthless);
  assert.equal(run({ soldControl: true }).founderControls, false);
});

test('第 23 章：麦价 10 元，可能 6 也可能 14；不管跌到 6 少四成；合同锁定 10；保底权利跌时得 8、涨时得 13（V1）', () => {
  const run = (way: 'nothing' | 'forward' | 'option' | 'halfHedge', harvestPrice: number) => runChapter23({ ...chapter23Defaults, way, harvestPrice });
  assert.deepEqual([WHEAT_NOW, WHEAT_LOW, WHEAT_HIGH], [10, 6, 14]);
  assert.equal(run('nothing', 6).vsToday, -0.4);
  assert.equal(run('forward', 6).perUnit, 10);
  assert.equal(run('forward', 14).perUnit, 10);
  assert.equal(run('forward', 14).maimaiPays, 10);
  assert.equal(run('option', 6).perUnit, 8);
  assert.equal(run('option', 14).perUnit, 13);
  assert.equal(run('halfHedge', 6).perUnit, 8);
  assert.equal(run('forward', 6).coupon, 5);
});

test('第 23 章的「如果」：利率上升旧债券跌价、同一条山谷保险公司撑不住、道德风险、逆向选择（V1）', () => {
  const run = (patch = {}) => runChapter23({ ...chapter23Defaults, way: 'forward', ...patch });
  assert.equal(run({ rateUp: true }).oldBond, -1);
  assert.equal(run({ sameValley: true }).insurerSurvives, false);
  assert.ok(run({ careless: true }).moralHazard);
  assert.ok(run({ adverseSelection: true }).premiumSpiral);
});

test('第 24 章：10 → 20 → 30 → 50 → 100，三个月后 5 元；借钱买的人涨到 100 时剩 150，跌到 60 被逼着卖（V1）', () => {
  assert.deepEqual([PRICE_PATH[0], PRICE_PATH[NOW], PRICE_PATH[PEAK], PRICE_PATH.at(-1)], [10, 50, 100, 5]);
  const run = (way: 'buy' | 'stayOut' | 'leverage' | 'sellNow', moment: number, patch = {}) => runChapter24({ ...chapter24Defaults, way, moment, ...patch });
  assert.equal(run('buy', PEAK).wealth, 100);
  assert.equal(run('buy', PRICE_PATH.length - 1).wealth, 5);
  assert.equal(run('stayOut', PRICE_PATH.length - 1).wealth, 50);
  assert.equal(run('leverage', PEAK).wealth, 2 * 100 - BORROWED);
  assert.equal(run('leverage', PEAK).wealth, 150);
  const called = run('leverage', PRICE_PATH.length - 1);
  assert.ok(called.marginCalled);
  assert.equal(called.wealth, 2 * 60 - 50);
  assert.equal(run('sellNow', PEAK).wealth, 50);
});

test('第 24 章的「如果」：不能借钱泡沫小一些、真的稀缺就不是泡沫、泡沫进了银行存款人也担心（V1）', () => {
  const run = (patch = {}) => runChapter24({ ...chapter24Defaults, way: 'buy', moment: PRICE_PATH.length - 1, ...patch });
  assert.equal(run({ noBorrowing: true }).bubble, 1);
  assert.equal(run({ genuine: true }).bubble, 0);
  assert.equal(run({ genuine: true }).price, 100);
  assert.ok(run({ bankLends: true }).bankCrisis);
  assert.equal(run({ everyoneRead: true }).bubble, 2);
});
