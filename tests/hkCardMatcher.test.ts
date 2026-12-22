import assert from 'node:assert/strict';
import test from 'node:test';
import { HK_CARD_CATALOG_DATA } from '../src/data/hkCardCatalogData.ts';
import { matchHKCardFromCatalog } from '../src/data/hkCardMatcher.ts';

const HK_CARD_CATALOG = HK_CARD_CATALOG_DATA;
const matchHKCardVisual = (bank: string, name: string, fallbackColor = '#2563eb') =>
  matchHKCardFromCatalog(HK_CARD_CATALOG_DATA, bank, name, fallbackColor);

test('every card in HK_CARD_CATALOG self-matches cleanly by bank and name', () => {
  assert.equal(HK_CARD_CATALOG.length, 82);
  for (const card of HK_CARD_CATALOG) {
    const matched = matchHKCardVisual(card.bank, card.name);
    assert.equal(
      matched.id,
      card.id,
      `Expected (${card.bank}, ${card.name}) to match ${card.id}, got ${matched.id}`
    );
  }
});

test('matches real-world HK credit card inputs without cross-bank or cross-card errors', () => {
  const cases: [string, string, string][] = [
    ['渣打銀行', '國泰 Mastercard', 'sc_cathay'],
    ['渣打銀行', '國泰 Mastercard 優先理財', 'sc_cathay_priority'],
    ['渣打銀行', '國泰 Mastercard 優先私人理財', 'sc_cathay_priority_private'],
    ['渣打銀行', 'Simply Cash', 'sc_simply_cash'],
    ['AEON', '銀聯', 'aeon_unionpay'],
    ['AEON', 'WAKUWAKU', 'aeon_wakuwaku'],
    ['恒生銀行', 'enJoy 卡', 'hsb_enjoy'],
    ['恒生銀行', 'MMPOWER 卡', 'hsb_mmpower'],
    ['HSBC 滙豐', 'Red 信用卡', 'hsbc_red'],
    ['HSBC', 'EveryMile', 'hsbc_everymile'],
    ['HSBC 匯豐', 'Pulse', 'hsbc_pulse'],
    ['Citi 花旗', 'Cash Back 卡', 'citi_cashback'],
    ['Citi 花旗', 'Rewards 銀聯', 'citi_rewards_up'],
    ['中銀香港', 'Chill Card', 'boc_chill_world'],
    ['中銀', 'Go 卡', 'boc_go_diamond'],
    ['安信 PrimeCredit', 'WeWa 銀聯', 'wewa_unionpay'],
    ['安信', 'EarnMORE', 'earnmore_up'],
    ['DBS 星展', 'Black World Mastercard', 'dbs_black'],
    ['DBS', 'Eminent Visa Platinum', 'dbs_eminent_plat'],
    ['DBS', 'Eminent Visa Signature', 'dbs_eminent_vs'],
    ['東亞銀行', 'BEA GOAL', 'bea_goal'],
    ['信銀國際', 'Motion', 'cncbi_motion'],
    ['Mox Bank', 'Mox Credit', 'mox_credit'],
  ];

  for (const [bank, name, expectedId] of cases) {
    const matched = matchHKCardVisual(bank, name);
    assert.equal(
      matched.id,
      expectedId,
      `Expected (${bank}, ${name}) -> ${expectedId}, got ${matched.id}`
    );
  }
});

test('falls back to custom preset instead of wrong card photo for unknown cards/banks', () => {
  const unknownSameBank = matchHKCardVisual('渣打銀行', '唔存在嘅測試卡');
  assert.equal(unknownSameBank.id, 'custom');
  assert.equal(unknownSameBank.bankShort, 'SC');

  const unknownBank = matchHKCardVisual('外國銀行', 'Silver Card');
  assert.equal(unknownBank.id, 'custom');
  assert.equal(unknownBank.primaryColor, '#2563eb');
});
