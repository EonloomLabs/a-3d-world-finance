'use client';

import type { CharacterId } from '@world-os/curriculum';
import { chapter25Defaults, runChapter25, type Chapter25Result, type Way25 } from '@world-os/sim';
import { orbitShot } from '../../../engine/shots.ts';
import { nation, town } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter25Keys } from './keys.ts';

/** 第 25 章 · 为什么会有经济周期：每一家都想省一点，全岛一起变「穷」了 */

type Params = { unemploymentInsurance: boolean; optimism: boolean; exportBoom: boolean; uselessRoad: boolean };

const defaults: Params = { unemploymentInsurance: false, optimism: false, exportBoom: false, uselessRoad: false };
const ground = terrain.heightAt;
const center = town.center;

function simulate(choice: string | null, p: Params): Chapter25Result {
  return runChapter25({ ...chapter25Defaults, way: choice as Way25 | null, ...p });
}

const recoveryWords: Record<Chapter25Result['recovery'], string> = { months: '几个月', slowly: '慢慢地', years: '好几年' };

function tiles(r: Chapter25Result) {
  const list = [
    { label: '岛上的生意', value: ['冷冷清清', '慢慢回暖', '热闹起来'][r.activity] },
    { label: '失业的人', value: ['不多', '还有一些', '到处都是'][r.unemployment] },
    { label: '多久能恢复', value: recoveryWords[r.recovery] },
    { label: '议事会要借钱或加税', value: r.councilBorrows ? '要' : '不用' },
  ];
  if (r.circulates) list.push({ label: '最初那笔钱', value: '在岛上转了好几圈' });
  if (r.councilBorrows) list.push({ label: '留下来的', value: r.leavesAsset ? '有用的路和码头' : '只有一笔债' });
  if (r.overheating) list.push({ label: '乐观过了头', value: '物价开始涨' });
  return list;
}

/** 围着城中心的六家：谁省了钱，下一家就少了生意 */
const shops: { id: CharacterId; name: string; alias: string }[] = [
  { id: 'azhi', name: '服装店', alias: '阿织家' },
  { id: 'guoguo', name: '餐馆', alias: '果果家' },
  { id: 'ayu', name: '渔船', alias: '阿渔家' },
  { id: 'ajiang', name: '木工坊', alias: '阿匠家' },
  { id: 'acao', name: '织网作坊', alias: '阿草家' },
  { id: 'ahe', name: '面包店', alias: '麦麦' },
];
const aliases = Object.fromEntries(shops.map((s) => [s.id, s.alias])) as Partial<Record<CharacterId, string>>;
const RADIUS = 4.2;
const spotOf = (k: number, r = RADIUS): Point => {
  const a = (k / shops.length) * Math.PI * 2 + 0.4;
  return { x: center.x + Math.sin(a) * r, z: center.z + Math.cos(a) * r };
};

/** 故事一段一段讲：一开始还热闹，一个月后开始冷，三个月后到处都在抱怨 */
const storyActivity = [2, 2, 2, 1, 1, 1, 0];

/** 修路的地方：从城中心往北通到村子 */
const roadWork: Point = { x: center.x - 5.5, z: center.z - 6 };
/** 通往荒山的路 */
const wildRoad: Point = { x: -14, z: -4 };

function World({ step, part, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter25Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way25 | null;
  const whatif = step === 'whatif';
  const activity = step === 'story' ? (storyActivity[part] ?? 0) : step === 'conflict' || !way ? 0 : result.activity;
  const unemployment = step === 'story' ? 2 - (storyActivity[part] ?? 0) : step === 'conflict' || !way ? 2 : result.unemployment;

  const where: Standings = Object.fromEntries(
    shops.map((s, k) => {
      const p = spotOf(k);
      return [s.id, { ...p, facing: facingTo(p, center), pose: activity > 0 ? 'work' : 'idle' }];
    }),
  );
  const notes: Partial<Record<CharacterId, string>> = {};
  if (!way) {
    notes.azhi = activity >= 2 ? '新桌椅明年再说' : '又削减了开支';
    notes.ajiang = activity >= 2 ? '' : '接不到订单，裁了两个人';
    notes.ayu = activity >= 2 ? '推迟买新渔网' : '鱼卖不出去';
  } else if (way === 'publicWorks') {
    notes.ajiang = '木匠被雇去修路';
    notes.ahe = '买面包的人回来了';
  } else if (way === 'cutRates') {
    notes.guoguo = '借钱便宜了，可还是不敢借';
  } else if (way === 'handouts') {
    notes.azhi = '一部分花了，一部分存起来';
  } else {
    notes.ajiang = '工资和物价慢慢降';
  }
  for (const id of Object.keys(notes) as CharacterId[]) if (!notes[id]) delete notes[id];
  if (whatif && way) {
    if (params.unemploymentInsurance) notes.ajiang = '失业了，每月还能领一部分';
    if (params.exportBoom) notes.azhi = '外岛来买布了';
    if (params.optimism) notes.guoguo = '抢着借钱建厂';
  }

  const coins = [2, 8, 16][activity];
  const jobless = [0, 6, 14][unemployment];
  const building = way === 'publicWorks' && step !== 'decide';
  const useless = whatif && params.uselessRoad;

  return (
    <>
      <StageIsland stage={5} animate={animate} sightline={sightline} />
      {shops.map((s, k) => {
        const p = spotOf(k, RADIUS - 1.3);
        return (
          <group key={s.id}>
            <Pile asset="coin" count={coins} at={p} ground={ground} perRow={4} gap={0.18} />
            <PlaceLabel id={`shop:${s.id}`} text={s.name} at={spotOf(k, RADIUS + 1)} ground={ground} height={0.6} />
          </group>
        );
      })}
      {jobless > 0 ? <Pile asset="villager" count={jobless} at={{ x: center.x + 1, z: center.z + 7.5 }} ground={ground} perRow={7} gap={0.9} variant={7} /> : null}
      {jobless > 0 ? <PlaceLabel id="jobless" text="被裁掉的木匠和织网工" at={{ x: center.x + 1, z: center.z + 7.5 }} ground={ground} height={2.2} /> : null}
      {building ? <Pile asset="villager" count={8} at={roadWork} ground={ground} perRow={4} gap={1.2} variant={1} /> : null}
      {building ? <PlaceLabel id="works" text={useless ? '修一条通往荒山的路' : '雇人修路修码头'} at={useless ? wildRoad : roadWork} ground={ground} height={2.4} /> : null}
      {way === 'cutRates' ? <PlaceLabel id="rates" text="储备银行：降低利率" at={nation.reserveBank} ground={ground} height={5.4} /> : null}
      {way === 'handouts' ? <PlaceLabel id="handouts" text="每家发一笔钱" at={{ x: center.x - 6, z: center.z - 3 }} ground={ground} height={2} /> : null}
      {whatif && params.exportBoom ? <PlaceLabel id="export" text="外岛的船来买布" at={{ x: 24, z: 20 }} ground={ground} height={3} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const plazaTarget: [number, number, number] = [center.x, ground(center.x, center.z) + 1.2, center.z + 1.5];

export default createScene<Params, Chapter25Result>({
  chapterId: 25,
  stage: 5,
  keys: chapter25Keys,
  defaults,
  params: [
    { key: 'unemploymentInsurance', whatIf: chapter25Keys.whatIfs.unemploymentInsurance, control: { kind: 'toggle', options: ['没有', '失业保险'] } },
    { key: 'optimism', whatIf: chapter25Keys.whatIfs.optimism, control: { kind: 'toggle', options: ['小心翼翼', '非常乐观'] } },
    { key: 'exportBoom', whatIf: chapter25Keys.whatIfs.exportBoom, control: { kind: 'toggle', options: ['只有本岛', '外岛来买布'] } },
    { key: 'uselessRoad', whatIf: chapter25Keys.whatIfs.uselessRoad, control: { kind: 'toggle', options: ['有用的路', '通往荒山'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先提一个办法',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        if (state.choice === 'publicWorks' && step !== 'decide') return orbitShot([center.x - 2.5, 2, center.z - 1.5], 0.25, 0.8, 30);
        return orbitShot(plazaTarget, 0.25, 0.78, 22);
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
