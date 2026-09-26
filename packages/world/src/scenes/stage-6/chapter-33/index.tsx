'use client';

import type { CharacterId } from '@world-os/curriculum';
import { BANK_TRANSFER_DAYS, chapter33Defaults, RESERVE_PER_COIN, runChapter33, type Chapter33Result, type Way33 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { nation, street, town } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain, type Placed } from '../../../island/stage-one.ts';
import { Scatter } from '../../../island/Scatter.tsx';
import { Beam } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile, seaLevel } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter33Keys } from './keys.ts';

/** 第 33 章 · 区块链和稳定币：四种账本，谁来记账、谁能冻结、谁看得见、转错了能不能追回 */

type Params = { lostKey: boolean; shortReserves: boolean; dollarization: boolean; tokenized: boolean; agentPays: boolean };

const defaults: Params = { lostKey: false, shortReserves: false, dollarization: false, tokenized: false, agentPays: false };
const ground = terrain.heightAt;
const center = town.center;
const aliases: Partial<Record<CharacterId, string>> = { xiaosuan: '小算家的程序员', captain: '老一辈' };

function simulate(choice: string | null, p: Params): Chapter33Result {
  return runChapter33({ ...chapter33Defaults, way: choice as Way33 | null, ...p });
}

const timeWords: Record<Chapter33Result['transferTime'], string> = { days: `${BANK_TRANSFER_DAYS} 天`, minutes: '几分钟', instant: '马上' };
const seesWords: Record<Chapter33Result['whoSees'], string> = { banks: '银行', reserveBank: '储备银行看得到每一笔', everyone: '人人都能查' };
const trustWords: Record<Chapter33Result['trusts'], string> = { banks: '银行和它背后的制度', reserveBank: '储备银行', rules: '大家都照同样的规则检查', issuer: '发行机构真的存了储备' };

function tiles(r: Chapter33Result) {
  const list = [
    { label: '给赤石岛汇一笔钱', value: timeWords[r.transferTime] },
    { label: '账户会被冻结吗', value: r.freezable ? '可能' : '谁也冻结不了' },
    { label: '谁看得到每一笔', value: seesWords[r.whoSees] },
    { label: '转错了、丢了钥匙', value: r.recoverable ? '能追回' : '追不回' },
    { label: '你信任的是', value: trustWords[r.trusts] },
  ];
  if (r.programmable) list.push({ label: '账本上能写程序', value: '货到了，钱自动付' });
  if (r.volatile) list.push({ label: '账本上的币', value: '价格剧烈波动' });
  if (r.run) list.push({ label: '储备不足', value: '一场数字时代的挤兑' });
  if (r.currencyOutflow) list.push({ label: '换成美元稳定币', value: '本币的需求在流失' });
  if (r.needsLaw) list.push({ label: '链上的房子', value: '还要链下的登记和法院承认' });
  if (r.agentsCanPay) list.push({ label: 'AI Agent', value: '能自己付小额款项' });
  return list;
}

/** 赤石岛：在东边，隔着海峡 */
const redStone: Point = { x: 42, z: 3 };
/** 城中心的一条链：一个个方块首尾相接 */
function chain(at: Point, count: number, dir: Point, variant: number, scale = 1): Placed[] {
  return Array.from({ length: count }, (_, k) => {
    const x = at.x + dir.x * k * 1.5 * scale;
    const z = at.z + dir.z * k * 1.5 * scale;
    return { asset: 'block', variant: (variant + k) % 4, x, y: ground(x, z), z, rotation: Math.atan2(dir.x, dir.z), scale };
  });
}
const east = { x: 1, z: 0 };
/** 公开账本：每家手里一本一模一样的账本，放在村子和城里的几处 */
const copies: Point[] = [
  { x: 2, z: 13.5 },
  { x: -6, z: 4 },
  { x: 6.5, z: 2 },
  { x: 14.5, z: 15.5 },
  { x: 20.5, z: 3 },
];

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter33Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way33 | null;
  const whatif = step === 'whatif';
  const decided = way !== null && step !== 'decide';
  const publicBook = decided && (way === 'publicLedger' || way === 'stablecoin');
  const keeper = decided && way === 'reserveCoin' ? nation.reserveBank : street.bank;

  const books: Placed[] = publicBook
    ? [...chain({ x: center.x - 3, z: center.z + 1 }, 6, east, 0), ...copies.flatMap((c, i) => chain(c, 3, east, i, 0.5))]
    : chain({ x: keeper.x - 2.5, z: keeper.z + 3.2 }, 1, east, 2).map((b) => ({ ...b, scale: 1.6 }));

  const where: Standings = {
    xiaosuan: { x: center.x - 3, z: center.z + 3, facing: facingTo({ x: center.x - 3, z: center.z + 3 }, center), pose: 'idle' },
    captain: { x: center.x - 5, z: center.z + 3.4, facing: facingTo({ x: center.x - 5, z: center.z + 3.4 }, { x: center.x - 3, z: center.z + 3 }), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  if (!way) {
    notes.xiaosuan = '每个人手里一本一样的账本';
    notes.captain = step === 'conflict' ? '出了错找谁？' : '管账本的人多记几笔呢？';
  } else if (way === 'banks') {
    notes.captain = '稳妥，转错了能追回';
  } else if (way === 'reserveCoin') {
    notes.captain = '又快又安全，可它全看得见';
  } else if (way === 'publicLedger') {
    notes.xiaosuan = '谁也改不了，谁也冻结不了';
  } else {
    notes.xiaosuan = `发 1 个，存 ${RESERVE_PER_COIN} 启明贝`;
  }
  if (whatif && way) {
    if (params.lostKey) notes.xiaosuan = '钥匙丢了，钱永远取不出';
    if (params.agentPays) notes.xiaosuan = 'Agent 一天付成百上千笔';
  }

  const routeFast = decided && result.transferTime !== 'days';
  const run = whatif && result.run;

  return (
    <>
      <StageIsland stage={6} animate={animate} sightline={sightline} />
      <Scatter placed={books} />
      <PlaceLabel id="book" text={publicBook ? '一本公开的账本（每家都有一本）' : decided && way === 'reserveCoin' ? '储备银行的账本' : '银行的账本'} at={publicBook ? { x: center.x, z: center.z + 1 } : keeper} ground={ground} height={publicBook ? 2.4 : 5} />
      <Asset asset="islet" variant={0} position={[redStone.x, 0, redStone.z]} rotation-y={Math.PI} />
      <PlaceLabel id="red" text="赤石岛" at={redStone} ground={seaLevel} height={7} />
      <Beam from={{ x: 24, z: 4 }} to={{ x: redStone.x - 9, z: redStone.z }} y={0.6} width={routeFast ? 0.9 : 0.4} variant={routeFast ? 0 : 4} />
      <PlaceLabel id="route" text={`汇款：${timeWords[decided ? result.transferTime : 'days']}`} at={{ x: 29, z: 4 }} ground={seaLevel} height={3} />
      {decided && way === 'stablecoin' ? (
        <>
          <Pile asset="token" count={12} at={{ x: center.x + 3.5, z: center.z + 2 }} ground={ground} perRow={4} gap={0.3} />
          <Pile asset="coin" count={whatif && params.shortReserves ? 5 : 12} at={{ x: street.bank.x - 3.5, z: street.bank.z + 1 }} ground={ground} perRow={4} gap={0.2} />
          <PlaceLabel id="reserve" text={whatif && params.shortReserves ? '储备不够了' : '银行里的储备'} at={{ x: street.bank.x - 3.5, z: street.bank.z + 1 }} ground={ground} height={1.6} />
        </>
      ) : null}
      {run ? <Pile asset="villager" count={12} at={{ x: street.bank.x - 5, z: street.bank.z + 4 }} ground={ground} perRow={4} gap={0.8} variant={3} /> : null}
      {decided && result.volatile ? <PlaceLabel id="volatile" text="币价大起大落，投机者和骗子也来了" at={{ x: center.x + 4, z: center.z - 3 }} ground={ground} height={2.6} /> : null}
      {whatif && params.tokenized ? <PlaceLabel id="token-house" text="十分之一套房子，半夜就能买" at={{ x: 5.5, z: 12.5 }} ground={ground} height={3.6} /> : null}
      {whatif && params.agentPays ? <Pile asset="robot" count={4} at={{ x: center.x + 1, z: center.z + 5 }} ground={ground} perRow={4} gap={0.9} variant={1} /> : null}
      {whatif && params.dollarization ? <PlaceLabel id="dollar" text="有个国家的人都换成了美元稳定币" at={redStone} ground={seaLevel} height={4} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const target: [number, number, number] = [20, 2.5, 6];

export default createScene<Params, Chapter33Result>({
  chapterId: 33,
  stage: 6,
  keys: chapter33Keys,
  defaults,
  params: [
    { key: 'lostKey', whatIf: chapter33Keys.whatIfs.lostKey, control: { kind: 'toggle', options: ['钥匙在', '钥匙丢了'] } },
    { key: 'shortReserves', whatIf: chapter33Keys.whatIfs.shortReserves, control: { kind: 'toggle', options: ['储备足', '储备不足'] } },
    { key: 'dollarization', whatIf: chapter33Keys.whatIfs.dollarization, control: { kind: 'toggle', options: ['用本币', '换成美元币'] } },
    { key: 'tokenized', whatIf: chapter33Keys.whatIfs.tokenized, control: { kind: 'toggle', options: ['链下', '都上链'] } },
    { key: 'agentPays', whatIf: chapter33Keys.whatIfs.agentPays, control: { kind: 'toggle', options: ['人来付', 'Agent 自己付'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先选一种账本',
  shot: (step) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(target, 0.3, 0.62, 46);
      case 'terms':
      case 'activity':
        return orbitShot([center.x, ground(center.x, center.z) + 1, center.z], 1.2, 0.35, 12);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
