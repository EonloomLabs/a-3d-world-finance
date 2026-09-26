'use client';

import type { CharacterId } from '@world-os/curriculum';
import {
  BORROWED,
  BOUGHT_AT,
  CARD_COST,
  chapter24Defaults,
  MARGIN_CALL_PRICE,
  NOW,
  OWN_CASH,
  PEAK,
  PRICE_PATH,
  runChapter24,
  type Chapter24Result,
  type Way24,
} from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { street, village } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { Columns } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter24Keys } from './keys.ts';

/** 第 24 章 · 泡沫为什么会出现：学堂里一张印着老船长的卡片，从 10 元涨到 100 元 */

/** moment 是时间走到了价格路径的哪一步 */
type Params = { moment: number; noBorrowing: boolean; genuine: boolean; everyoneRead: boolean; bankLends: boolean };

const LAST = PRICE_PATH.length - 1;
const defaults: Params = { moment: LAST, noBorrowing: false, genuine: false, everyoneRead: false, bankLends: false };
const ground = terrain.heightAt;
const aliases: Partial<Record<CharacterId, string>> = { xiaosuan: '银行职员', captain: '老船长家的后代', guoguo: '果果家的孩子' };

/** 每一步的叫法 */
const momentNames = ['一开始', '说要绝版', '一周后', '现在', '涨到顶', '开始跌', '还在跌', '银行催债', '三个月后'];

function simulate(choice: string | null, p: Params): Chapter24Result {
  return runChapter24({ ...chapter24Defaults, way: choice as Way24 | null, ...p });
}

function tiles(r: Chapter24Result, choice: string | null, p: Params) {
  const start = choice === 'sellNow' ? `（${BOUGHT_AT} 元买的那张）` : `（本钱 ${OWN_CASH} 元）`;
  const list = [
    { label: `${momentNames[Math.round(p.moment)]}，一张卡`, value: `${r.price} 元（成本不到 ${CARD_COST} 元）` },
    { label: `你手里一共值${start}`, value: `${r.wealth} 元` },
    { label: '泡沫', value: ['没有：真的稀缺', '小一些', '很大'][r.bubble] },
  ];
  if (r.marginCalled) list.push({ label: `跌到 ${MARGIN_CALL_PRICE} 元时`, value: '银行逼着你卖' });
  if (r.bankCrisis) list.push({ label: '卡片押在银行里', value: '存款人也开始担心' });
  return list;
}

/** 学堂和银行之间的院子：镜头从东南边看过去，价格柱从左到右排开 */
const yard: Point = { x: village.school.x + 2, z: village.school.z + 4 };
const viewAzimuth = 0.8;
const right = { x: Math.cos(viewAzimuth), z: -Math.sin(viewAzimuth) };
const toCamera = { x: Math.sin(viewAzimuth), z: Math.cos(viewAzimuth) };
const near = (across: number, ahead: number): Point => ({ x: yard.x + right.x * across + toCamera.x * ahead, z: yard.z + right.z * across + toCamera.z * ahead });
/** 1 米代表 20 元 */
const METRE = 20;

/** 故事一段一段讲到的价格：10、10、20、30、50……100 */
const storyMoment = [0, 0, 1, 2, 3, 3, 3, 4, 4];

function World({ step, part, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter24Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way24 | null;
  const whatif = step === 'whatif';
  const moment = step === 'story' ? (storyMoment[part] ?? PEAK) : step === 'conflict' ? PEAK : step === 'decide' ? NOW : step === 'observe' ? LAST : Math.round(params.moment);
  const path = whatif && params.genuine ? PRICE_PATH.map((p, i) => (i > PEAK ? PRICE_PATH[PEAK] : p)) : PRICE_PATH;
  // 还没走到的时间，柱子画成灰色的矮桩
  const columns = path.map((price, i) => ({
    value: i <= moment ? price : 0.5,
    variant: i > moment ? 4 : i === moment ? 2 : i <= NOW ? 0 : 5,
    label: i <= moment && (i === moment || i === NOW || i === PEAK) ? `${price}` : undefined,
  }));
  // 买的人：价格越高，挤过来的人越多；崩了以后散了
  const price = path[moment];
  const crowd = Math.round(Math.min(price, 100) / 8);
  // 人物说的话按画面上这一刻算（「你来决定」时停在 50 元，不是三个月后）
  const atMoment = runChapter24({ ...chapter24Defaults, way, moment, ...(whatif ? { noBorrowing: params.noBorrowing, genuine: params.genuine } : {}) });

  const where: Standings = {
    guoguo: { ...near(-1.6, 2.6), facing: facingTo(near(-1.6, 2.6), near(-4, 0)), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  if (!way) {
    notes.guoguo = moment === 0 ? '这张最少' : moment === 1 ? '以后一定会绝版！' : `现在 ${price} 元`;
    if (step === 'story' && part >= 6) {
      where.xiaosuan = { ...near(3.6, 3.2), facing: facingTo(near(3.6, 3.2), near(0, 1)), pose: 'idle' };
      notes.xiaosuan = '押在我这里，借钱再买';
    }
    if (step === 'story' && part >= 8) {
      where.captain = { ...near(-8.6, 1.6), facing: facingTo(near(-8.6, 1.6), near(0, 0)), pose: 'idle' };
      notes.captain = '一朵花的球根换过一栋房子';
    }
  } else if (way === 'leverage') {
    where.xiaosuan = { ...near(3.6, 3.2), facing: facingTo(near(3.6, 3.2), near(-4, 3)), pose: 'idle' };
    notes.xiaosuan = atMoment.marginCalled ? '马上还钱！' : `借你 ${BORROWED} 元`;
    notes.guoguo = atMoment.marginCalled ? '只好卖掉' : `两张卡，欠 ${BORROWED}`;
  } else if (way === 'buy') {
    notes.guoguo = moment <= PEAK ? '账面赚了一倍' : '等它涨回来再卖';
  } else if (way === 'stayOut') {
    notes.guoguo = moment <= PEAK ? '好像只有我是傻瓜' : '没有亏钱';
  } else {
    notes.guoguo = `${OWN_CASH} 元卖掉，赚了 ${OWN_CASH - BOUGHT_AT}`;
  }
  if (whatif && way && params.everyoneRead) notes.captain = '人人都知道，人人都觉得能先卖';
  if (whatif && way && params.everyoneRead) where.captain = { ...near(-8.6, 1.6), facing: facingTo(near(-8.6, 1.6), near(0, 0)), pose: 'idle' };

  const card = near(2, 1.4);
  const bankTrouble = whatif && result.bankCrisis;

  return (
    <>
      <StageIsland stage={4} animate={animate} sightline={sightline} />
      <Columns id="price-path" from={near(-7.6, -0.5)} step={{ x: right.x * 0.9, z: right.z * 0.9 }} ground={ground} metre={METRE} values={columns} />
      <Asset asset="collectible" position={[card.x, ground(card.x, card.z), card.z]} rotation-y={viewAzimuth} scale={3.2} />
      <PlaceLabel id="card" text="老船长卡：成本不到 1 元" at={card} ground={ground} height={2} />
      {crowd > 0 ? <Pile asset="villager" count={crowd} at={near(0.4, 3)} ground={ground} perRow={4} gap={0.8} variant={6} /> : null}
      {bankTrouble ? (
        <>
          <Pile asset="villager" count={12} at={{ x: street.bank.x - 2.5, z: street.bank.z + 3 }} ground={ground} perRow={3} gap={0.9} variant={3} />
          <PlaceLabel id="bank" text="从没买过卡片的存款人也来排队" at={{ x: street.bank.x - 2.5, z: street.bank.z + 3 }} ground={ground} height={2.6} />
        </>
      ) : null}
      {whatif && params.noBorrowing ? <PlaceLabel id="no-loans" text="没人能借钱买：亏的只是自己的零花钱" at={near(3, -2)} ground={ground} height={3.6} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const yardTarget: [number, number, number] = [near(-2.6, 0.5).x, ground(yard.x, yard.z) + 2.4, near(-2.6, 0.5).z];

export default createScene<Params, Chapter24Result>({
  chapterId: 24,
  stage: 4,
  keys: chapter24Keys,
  defaults,
  params: [
    { key: 'moment', label: '时间走到', control: { kind: 'slider', min: 0, max: LAST, step: 1, format: (v) => `${momentNames[v]}（${PRICE_PATH[v]} 元）` } },
    { key: 'noBorrowing', whatIf: chapter24Keys.whatIfs.noBorrowing, control: { kind: 'toggle', options: ['能借钱买', '不能借钱'] } },
    { key: 'genuine', whatIf: chapter24Keys.whatIfs.genuine, control: { kind: 'toggle', options: ['只是传说', '真的绝版'] } },
    { key: 'everyoneRead', whatIf: chapter24Keys.whatIfs.everyoneRead, control: { kind: 'toggle', options: ['没读过', '人人都读过'] } },
    { key: 'bankLends', whatIf: chapter24Keys.whatIfs.bankLends, control: { kind: 'toggle', options: ['银行不收卡', '拿卡作抵押'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '价格现在是 50 元，你怎么办？',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
        return orbitShot(yardTarget, viewAzimuth, 0.42, 20);
      case 'whatif':
        if (state.params.bankLends) return orbitShot([street.bank.x - 2, 2.5, street.bank.z + 1], viewAzimuth, 0.5, 24);
        return orbitShot(yardTarget, viewAzimuth, 0.42, 20);
      case 'terms':
      case 'activity':
        return orbitShot([yard.x, ground(yard.x, yard.z) + 1, yard.z], 1.2, 0.35, 12);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
