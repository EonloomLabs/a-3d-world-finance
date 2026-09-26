'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { chapter02Defaults, runChapter02, type Chapter02Result, type FishRule } from '@world-os/sim';
import { castColors } from '../../../art/palette.ts';
import { orbitShot } from '../../../engine/shots.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { around, ring, type Standings } from '../../../kit/formations.ts';
import { Cast, Pile } from '../../../kit/staging.tsx';
import type { ExtraProps, KitWorldProps } from '../../../kit/types.ts';
import { chapter02Keys } from './keys.ts';

/** 第 2 章 · 为什么我们不能什么都拥有：篝火旁，5 条鱼，10 个人，七种分法 */

type Params = { plenty: boolean; equalYear: boolean; catcherYear: boolean; sick: boolean };

const defaults: Params = { plenty: false, equalYear: false, catcherYear: false, sick: false };
/** 「如果有人生病」时生病的人 */
const patient: CharacterId = 'xiaoquan';
const ids = cast.map((c) => c.id);
const ground = terrain.heightAt;

function simulate(choice: string | null, p: Params): Chapter02Result {
  // 「坚持一年」的两个「如果」直接指定了分法
  const rule = (p.equalYear ? 'equal' : p.catcherYear ? 'catcher' : choice) as FishRule | null;
  return runChapter02({ ...chapter02Defaults, rule, fish: p.plenty ? 50 : 5, sick: p.sick ? patient : null });
}

/** 分到的鱼怎么说：半条、十分之一条、3 条 */
function amount(n: number): string {
  if (n === 0) return '0';
  if (n === 0.5) return '半条';
  if (Math.abs(n - 0.1) < 1e-9) return '十分之一条';
  return Number.isInteger(n) ? `${n} 条` : `${n.toFixed(1)} 条`;
}

function tiles(result: Chapter02Result, _choice: string | null, p: Params) {
  const list = [
    { label: '吃到鱼的人', value: `${result.ate} / 10` },
    { label: '吃饱的人', value: `${result.full} / 10` },
    { label: '阿渔分到', value: amount(result.shares.ayu) },
    { label: '阿渔多捕一条，自己多得', value: amount(result.catcherKeeps) },
  ];
  if (p.sick) list.push({ label: '生病的小泉分到', value: amount(result.shares[patient]) });
  return list;
}

/** 每个人分到多少，列在数字下面 */
function Shares({ result }: ExtraProps<Params, Chapter02Result>) {
  return (
    <ul className="flex flex-wrap gap-1.5 text-xs">
      {cast.map((c) => (
        <li key={c.id} className="flex items-center gap-1 rounded-full border border-fd-border px-2 py-0.5">
          <span className="size-2 rounded-full" style={{ background: castColors[c.id].main }} />
          {c.name}
          <span className={result.shares[c.id] > 0 ? 'font-medium text-fd-primary' : 'text-fd-muted-foreground'}>{amount(result.shares[c.id])}</span>
        </li>
      ))}
    </ul>
  );
}

const fire = spots.camp;

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter02Result>) {
  const distributed = choice !== null && (step === 'decide' || step === 'observe' || step === 'whatif' || step === 'terms');
  let where: Standings = ring(fire, ids, 2.8);
  const notes: Partial<Record<CharacterId, string>> = {};

  if (step === 'whatif' && params.catcherYear) {
    // 「谁捕的归谁」坚持一年：不会捕鱼的人也去海边学
    const learners: CharacterId[] = ['ayu', 'shitou', 'xiaosuan', 'captain'];
    where = { ...ring(fire, ids.filter((id) => !learners.includes(id)), 2.8), ...around(spots.fishing, learners, 2.4, fire, 'work') };
    learners.slice(1).forEach((id) => (notes[id] = '学捕鱼'));
  }
  if (step === 'whatif' && params.equalYear) notes.ayu = '少捕一点';
  if (step === 'whatif' && params.sick) notes[patient] = '生病';
  if (distributed) {
    for (const id of ids) {
      if (notes[id]) continue;
      const share = result.shares[id];
      notes[id] = share === 0 ? '没分到' : share === 0.5 ? '分到半条' : `分到 ${amount(share)}`;
    }
  }

  const showNames = step === 'story' || step === 'conflict' || distributed;
  const total = params.plenty ? 50 : 5;
  const undistributed = distributed ? 0 : total;

  return (
    <>
      <StageIsland stage={1} animate={animate} sightline={sightline} />
      <Cast where={where} ground={ground} animate={animate} names={showNames} notes={notes} />
      {/* 还没分的鱼摆在篝火边 */}
      <Pile asset="fish" count={undistributed} at={{ x: fire.x + 1.1, z: fire.z - 0.4 }} ground={ground} perRow={5} gap={0.3} />
      {/* 分到的鱼摆在每个人脚前（半条也画成一条） */}
      {distributed
        ? ids.map((id) => {
            const s = where[id];
            if (!s) return null;
            const toward = { x: s.x + Math.sin(s.facing) * 0.7, z: s.z + Math.cos(s.facing) * 0.7 };
            return <Pile key={id} asset="fish" count={Math.ceil(result.shares[id])} at={toward} ground={ground} perRow={3} gap={0.28} />;
          })
        : null}
    </>
  );
}

const campTarget: [number, number, number] = [fire.x, fire.y + 0.8, fire.z];

export default createScene<Params, Chapter02Result>({
  chapterId: 2,
  stage: 1,
  keys: chapter02Keys,
  defaults,
  params: [
    { key: 'plenty', whatIf: chapter02Keys.whatIfs.plenty, control: { kind: 'toggle', options: ['5 条', '50 条'] } },
    { key: 'equalYear', whatIf: chapter02Keys.whatIfs.equalYear, control: { kind: 'toggle', options: ['今晚', '一年后'] } },
    { key: 'catcherYear', whatIf: chapter02Keys.whatIfs.catcherYear, control: { kind: 'toggle', options: ['今晚', '一年后'] } },
    { key: 'sick', whatIf: chapter02Keys.whatIfs.sick, control: { kind: 'toggle', options: ['都健康', '小泉病了'] } },
  ],
  simulate,
  tiles,
  Extra: Shares,
  World,
  blockedHint: '先选一种分法',
  shot: (step, part, state) => {
    switch (step) {
      case 'story':
        return orbitShot(campTarget, 0.6, part === 0 ? 0.5 : 0.35, part === 0 ? 20 : 12);
      case 'conflict':
        return orbitShot(campTarget, 0.3, 0.4, 12);
      case 'decide':
      case 'observe':
        return orbitShot(campTarget, 0.6, state.choice ? 0.8 : 0.55, state.choice ? 16 : 12);
      case 'whatif':
        return state.params.catcherYear ? orbitShot([14, 2, 5], 0.4, 0.75, 36) : orbitShot(campTarget, 0.6, 0.8, 14);
      case 'terms':
      case 'activity':
        return orbitShot(campTarget, 1.2, 0.35, 10);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
