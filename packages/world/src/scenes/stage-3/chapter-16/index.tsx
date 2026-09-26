'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { chapter16Defaults, INSURED_SHIPS, PARTNERS, PREMIUM, runChapter16, type Chapter16Result, type Way16 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { town } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, row, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile, seaLevel } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter16Keys } from './keys.ts';

/** 第 16 章 · 商人为什么会出现：果商要去三个月航程外的香料岛 */

type Params = { mishap: boolean; noCourt: boolean; insurerFlees: boolean; telegraph: boolean; plague: boolean };

const defaults: Params = { mishap: chapter16Defaults.mishap, noCourt: false, insurerFlees: false, telegraph: false, plague: false };
const ground = terrain.heightAt;
const ids = cast.map((c) => c.id);
const pier = town.pier;
const square = spots.camp;

/** 码头朝海的方向，和码头往旁边的方向 */
const out = { x: Math.SQRT1_2, z: Math.SQRT1_2 };
const side = { x: out.z, z: -out.x };
const at = (along: number, across: number): Point => ({ x: pier.x + out.x * along + side.x * across, z: pier.z + out.z * along + side.z * across });

/** 码头上岸的一头：大家站在这里 */
const quay = at(-2.5, 0);
/** 香料岛：往东边航行三个月（镜头从南边海上看过来，它在画面右边） */
const spiceIsle: Point = { x: 50, z: 18 };
/** 海盗船埋伏在半路 */
const pirate: Point = { x: 36, z: 23 };
/** 半路出事的地方 */
const wreck: Point = { x: 30, z: 22 };
/** 港口的钱庄、保险商的桌子，都在码头旁边 */
const bankDesk = at(-4, -4.5);
const insurerDesk = at(-4, 4.5);

function simulate(choice: string | null, p: Params): Chapter16Result {
  return runChapter16({ ...chapter16Defaults, way: choice as Way16 | null, ...p });
}

function lossWords(r: Chapter16Result): string {
  if (r.loss >= 1) return '全部家当';
  if (r.loss === 0) return '一分不少';
  if (r.loss === 1 / PARTNERS) return '十分之一';
  if (r.loss === PREMIUM) return '只有保费（二十分之一）';
  return `${Math.round(r.loss * 100)}%`;
}

const reliesWords: Record<Chapter16Result['reliesOn'], string> = {
  none: '只靠运气',
  banks: '两边的钱庄彼此信任',
  partners: '合伙人按比例分',
  insurer: '保险商有足够的本钱',
};

function tiles(r: Chapter16Result, choice: string | null, p: Params) {
  const list = [
    { label: p.mishap ? '出事时果商损失' : '平安回来时果商损失', value: lossWords(r) },
    { label: '这个办法靠的是', value: reliesWords[r.reliesOn] },
    { label: '一起出钱的人', value: `${r.investors} 个` },
    { label: '生意能做多远', value: ['只和熟人', '附近几座岛', '远洋'][r.reach] },
    { label: '两地的价差', value: ['很快趋于一致', '缩小了', '几十倍'][r.priceGap] },
  ];
  if (choice === 'insurance') list.splice(3, 0, { label: '保险商同时保了', value: `${INSURED_SHIPS} 条船` });
  if (r.diseaseSpreads) list.push({ label: '沿着商路传播的', value: '还有病菌' });
  return list;
}

function World({ step, choice, params, animate, sightline }: KitWorldProps<Params, Chapter16Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way16 | null;
  const whatif = step === 'whatif';
  const showOutcome = way !== null && step !== 'decide' && params.mishap;
  let where: Standings = {
    guoguo: { ...quay, facing: facingTo(quay, spiceIsle), pose: 'idle' },
    captain: { ...at(-3, 1.4), facing: facingTo(at(-3, 1.4), spiceIsle), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};

  if (!way) {
    notes.guoguo = step === 'conflict' ? '谁敢做这么大的风险？' : '要带一大箱银子';
    notes.captain = '向南航行三个月';
  } else if (way === 'carrySilver') {
    notes.guoguo = showOutcome ? '银子被抢光了' : '银子都在船上';
  } else if (way === 'bill') {
    where.xiaosuan = { ...bankDesk, facing: facingTo(bankDesk, quay), pose: 'idle' };
    notes.xiaosuan = '凭此纸在香料岛兑付';
    notes.guoguo = '只带一张纸上路';
  } else if (way === 'partners') {
    // 十个人一起出钱：十位岛民（的后代）站成两排
    where = row(at(-3.5, 0), ids, 0.95, facingTo(quay, spiceIsle));
    notes.guoguo = `每人出 1/${PARTNERS}`;
    notes.ayu = showOutcome ? `船沉了，每人只损失 1/${PARTNERS}` : '赚了按比例分';
  } else {
    where.xiaosuan = { ...insurerDesk, facing: facingTo(insurerDesk, quay), pose: 'idle' };
    notes.xiaosuan = whatif && params.insurerFlees ? '（保险商跑了）' : '保费：货值的 1/20';
    notes.guoguo = showOutcome ? (whatif && params.insurerFlees ? '血本无归' : '船沉了，赔整船货') : '付了保费';
    if (whatif && params.insurerFlees) where.xiaosuan = { ...at(-12, 8), facing: facingTo(quay, at(-20, 8)), pose: 'walk' };
  }
  if (whatif && way) {
    if (params.noCourt) notes.captain = '只敢和亲戚、同乡做';
    if (params.telegraph) notes.captain = '几分钟就知道那边的价钱';
    if (params.plague) notes.acao = '病菌也跟着商路走';
    if (params.plague) where.acao = { ...at(-3, -1.6), facing: facingTo(at(-3, -1.6), spiceIsle), pose: 'idle' };
  }

  const sunk = showOutcome && way !== 'bill';
  const robbed = showOutcome && (way === 'carrySilver' || way === null);

  return (
    <>
      <StageIsland stage={3} animate={animate} hide={sunk ? ['ship'] : []} sightline={sightline} />
      <Asset asset="islet" variant={2} position={[spiceIsle.x, 0, spiceIsle.z]} />
      <PlaceLabel id="spice" text={whatif && params.plague ? '香料岛：瘟疫沿着商路来了' : '香料岛：胡椒、肉桂'} at={spiceIsle} ground={seaLevel} height={7} />
      <Asset asset="ship" variant={2} position={[pirate.x, 0, pirate.z]} rotation-y={-2.4} />
      <PlaceLabel id="pirate" text="半路的海盗" at={pirate} ground={seaLevel} height={5.5} />
      {sunk ? <Pile asset="debris" count={4} at={wreck} ground={seaLevel} perRow={4} gap={1.2} /> : null}
      {sunk ? <PlaceLabel id="sunk" text={robbed ? '遇上海盗，银子被抢光' : '船沉了'} at={wreck} ground={seaLevel} height={3} /> : null}
      {way === 'carrySilver' || !way ? <Asset asset="chest" position={[quay.x + 0.9, ground(quay.x + 0.9, quay.z), quay.z]} rotation-y={0.8} /> : null}
      {way === 'bill' ? (
        <>
          <Asset asset="stall" variant={1} position={[bankDesk.x, ground(bankDesk.x, bankDesk.z), bankDesk.z]} rotation-y={facingTo(bankDesk, quay)} />
          <Asset asset="chest" position={[bankDesk.x - 0.4, ground(bankDesk.x, bankDesk.z) + 0.8, bankDesk.z]} />
          <PlaceLabel id="bank" text="港口的钱庄" at={bankDesk} ground={ground} height={2.6} />
          <Asset asset="banknote" position={[quay.x + 0.5, ground(quay.x, quay.z) + 1, quay.z + 0.3]} scale={2.5} />
          <PlaceLabel id="partner-bank" text="那边的钱庄兑付" at={{ x: spiceIsle.x - 4, z: spiceIsle.z + 3 }} ground={seaLevel} height={3.5} />
        </>
      ) : null}
      {way === 'insurance' && !(whatif && params.insurerFlees) ? (
        <>
          <Asset asset="stall" variant={3} position={[insurerDesk.x, ground(insurerDesk.x, insurerDesk.z), insurerDesk.z]} rotation-y={facingTo(insurerDesk, quay)} />
          <PlaceLabel id="insurer" text={`保险商：同时保了 ${INSURED_SHIPS} 条船`} at={insurerDesk} ground={ground} height={2.6} />
        </>
      ) : null}
      {way === 'insurance' ? <Pile asset="boat" count={8} at={{ x: 30, z: 11 }} ground={seaLevel} perRow={4} gap={4} /> : null}
      {way === 'partners' ? <Pile asset="ship" count={3} at={{ x: 31, z: 12 }} ground={seaLevel} perRow={3} gap={7} /> : null}
      {whatif && params.telegraph ? <PlaceLabel id="telegraph" text="电报：消息几分钟就到" at={{ x: 42, z: 22 }} ground={seaLevel} height={4} /> : null}
      {whatif && params.noCourt ? <PlaceLabel id="court" text="没有法庭管跨岛的纠纷" at={at(-6, 0)} ground={ground} height={3.4} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} />
    </>
  );
}

const harbourTarget: [number, number, number] = [28, 1.5, 13];

export default createScene<Params, Chapter16Result>({
  chapterId: 16,
  stage: 3,
  keys: chapter16Keys,
  defaults,
  params: [
    { key: 'mishap', label: '这一趟', control: { kind: 'toggle', options: ['平安回来', '路上出事'] } },
    { key: 'noCourt', whatIf: chapter16Keys.whatIfs.noCourt, control: { kind: 'toggle', options: ['有法庭', '没有法庭'] } },
    { key: 'insurerFlees', whatIf: chapter16Keys.whatIfs.insurerFlees, control: { kind: 'toggle', options: ['守信用', '跑路了'] } },
    { key: 'telegraph', whatIf: chapter16Keys.whatIfs.telegraph, control: { kind: 'toggle', options: ['等三个月', '有了电报'] } },
    { key: 'plague', whatIf: chapter16Keys.whatIfs.plague, control: { kind: 'toggle', options: ['没有', '一场瘟疫'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替果商安排这次航行',
  shot: (step) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(harbourTarget, 0.05, 0.55, 50);
      case 'terms':
      case 'activity':
        return orbitShot([square.x, square.y + 0.8, square.z], 1.2, 0.35, 12);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
