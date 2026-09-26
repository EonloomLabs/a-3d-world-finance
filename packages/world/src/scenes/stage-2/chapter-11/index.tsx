'use client';

import type { CharacterId } from '@world-os/curriculum';
import {
  chapter11Defaults,
  NEXT_MODEL_PRICE,
  PLAIN_SANDAL_PRICE,
  PUPILS,
  runChapter11,
  SHELL_SHOE_PRICE,
  type Chapter11Result,
  type Way11,
} from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { village } from '../../../island/settlements.ts';
import { Scatter } from '../../../island/Scatter.tsx';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain, type Placed } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, ring, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter11Keys } from './keys.ts';

/** 第 11 章 · 为什么我们那么在乎别人怎么看：学堂里的贝壳鞋，一周比一周多 */

type Params = { limited: boolean; charity: boolean; apart: boolean; backlash: boolean; week: number };

const defaults: Params = { limited: false, charity: false, apart: false, backlash: false, week: 3 };
const ground = terrain.heightAt;
const school = village.school;

/** 学堂东南边的院子：孩子们课间在这里比鞋。镜头从东南边看过去，学堂在孩子们身后 */
const yard: Point = { x: school.x + 2, z: school.z + 3.5 };
const yardAzimuth = 0.8;
/** 垂直于视线、画面上从左到右的方向 */
const across = { x: Math.cos(yardAzimuth), z: -Math.sin(yardAzimuth) };
const toCamera = { x: Math.sin(yardAzimuth), z: Math.cos(yardAzimuth) };
/** 穿贝壳鞋的孩子围成一圈比谁的鞋响；没穿的站在另一边 */
const shinyCircle: Point = { x: yard.x - across.x * 1.8, z: yard.z - across.z * 1.8 };
const plainRow: Point = { x: yard.x + across.x * 2.4, z: yard.z + across.z * 2.4 };
/** 阿织的鞋摊 */
const stall: Point = { x: yard.x + across.x * 4.4 - toCamera.x * 2, z: yard.z + across.z * 4.4 - toCamera.z * 2 };
/** 分开上学时，另一群孩子在集市那边 */
const farYard: Point = { x: spots.market.x + 2, z: spots.market.z + 1 };

/** 鞋的样子：0 草鞋，1 贝壳鞋，2 两圈的新款，3 白贝壳仿的 */
type Shoe = 0 | 1 | 2 | 3;

function simulate(choice: string | null, p: Params): Chapter11Result {
  return runChapter11({ ...chapter11Defaults, way: choice as Way11 | null, limited: p.limited, charity: p.charity, apart: p.apart, backlash: p.backlash });
}

function tiles(r: Chapter11Result, choice: string | null) {
  const list = [
    { label: '第 1、2、3 周穿上贝壳鞋的孩子', value: `${r.weeks[0]} → ${r.weeks[1]} → ${r.weeks[2]} 个` },
    {
      label: '一双贝壳鞋',
      value: r.price === SHELL_SHOE_PRICE ? `${r.price} 个贝壳（草鞋的 ${r.price / PLAIN_SANDAL_PRICE} 倍）` : `${r.price} 个贝壳`,
    },
    { label: '果果花掉', value: `${r.spent} 个贝壳` },
    { label: '比鞋的比赛', value: r.raceGoesOn ? (choice === 'buy' ? `下一轮：新款 ${NEXT_MODEL_PRICE} 个` : '还在比') : '停下来了' },
  ];
  if (r.fakeSpotted) list.push({ label: '白贝壳仿的', value: '一眼被看出来' });
  if (r.publicGood) list.push({ label: '比谁捐的鱼多', value: '水渠修得更快' });
  return list;
}

/** 故事里一段一段往下讲：前两段还没人穿，第三段起第 1、2、3 周 */
const storyWeek = [0, 0, 1, 2, 3, 3];

interface Kid extends Point {
  facing: number;
  shoe: Shoe;
}

/** 摆出 12 个孩子：wearers 个穿贝壳鞋的围成一圈（小果穿上了也算在里面），其余站成两排；小果是第一个 */
function arrange(wearers: number, xiaoguo: Shoe, newModel: boolean, apart: boolean): Kid[] {
  const xiaoguoWears = xiaoguo !== 0;
  const circle = Math.max(0, Math.min(PUPILS - (xiaoguoWears ? 0 : 1), wearers));
  const plain = PUPILS - circle;
  const radius = 0.5 + circle * 0.13;
  const plainFacing = facingTo(plainRow, shinyCircle);
  const inCircle = (k: number): Kid => {
    const a = (k / Math.max(1, circle)) * Math.PI * 2 + 0.3;
    const p = { x: shinyCircle.x + Math.sin(a) * radius, z: shinyCircle.z + Math.cos(a) * radius };
    return { ...p, facing: facingTo(p, shinyCircle), shoe: 1 };
  };
  const inRow = (k: number): Kid => {
    const t = (k - (plain - 1) / 2) * 0.45;
    const back = k % 2 ? 0.5 : 0;
    return { x: plainRow.x + across.x * t - toCamera.x * back, z: plainRow.z + across.z * t - toCamera.z * back, facing: plainFacing, shoe: 0 };
  };
  let c = 0;
  let r = 0;
  const kids: Kid[] = [xiaoguoWears ? { ...inCircle(c++), shoe: xiaoguo } : inRow(r++)];
  while (kids.length < PUPILS) kids.push(c < circle ? inCircle(c++) : inRow(r++));
  // 分开上学：一半孩子在集市那边，互相看不到
  if (apart) {
    kids.forEach((kid, k) => {
      if (k >= PUPILS / 2) {
        const t = k - PUPILS / 2;
        kids[k] = { x: farYard.x + (t % 3) * 0.8, z: farYard.z + Math.floor(t / 3) * 0.8, facing: 0.8, shoe: kid.shoe };
      }
    });
  }
  // 新款：第一个穿上缝两圈贝壳的孩子站到最前面
  if (newModel && kids.length > 1) {
    const p = { x: shinyCircle.x + toCamera.x * (radius + 1.2), z: shinyCircle.z + toCamera.z * (radius + 1.2) };
    kids[1] = { ...p, facing: facingTo(p, { x: p.x + toCamera.x, z: p.z + toCamera.z }), shoe: 2 };
  }
  return kids;
}

const kidScale = 0.7;

function kidsToPlaced(kids: Kid[]): Placed[] {
  return kids.flatMap((kid, k) => {
    const x = kid.x;
    const z = kid.z;
    // 鞋放大摆在脚前、朝镜头一侧，远处也看得出是哪一种
    const sx = x + toCamera.x * 0.35;
    const sz = z + toCamera.z * 0.35;
    return [
      { asset: 'villager', variant: k % 8, x, y: ground(x, z), z, rotation: kid.facing, scale: kidScale },
      { asset: 'sandal', variant: kid.shoe, x: sx, y: ground(sx, sz) + 0.02, z: sz, rotation: kid.facing, scale: 2.2 },
    ] satisfies Placed[];
  });
}

function World({ step, part, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter11Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way11 | null;
  const whatif = step === 'whatif';
  const week = step === 'story' ? (storyWeek[part] ?? 3) : Math.max(1, Math.min(3, Math.round(params.week)));
  let wearers = week === 0 ? 0 : result.weeks[week - 1];
  let xiaoguo: Shoe = 0;
  if (way === 'buy') {
    xiaoguo = 1;
    wearers += 1;
  } else if (way === 'imitate') {
    xiaoguo = 3;
    wearers += 1;
  } else if (way === 'pact') {
    wearers = 0;
  }
  const kids = arrange(wearers, xiaoguo, way === 'buy' && step !== 'decide', whatif && params.apart);
  const xiaoguoAt = kids[0];

  const guoguoAt: Point = { x: xiaoguoAt.x + across.x * 1.7 + toCamera.x * 0.3, z: xiaoguoAt.z + across.z * 1.7 + toCamera.z * 0.3 };
  let where: Standings = {
    guoguo: { ...guoguoAt, facing: facingTo(guoguoAt, xiaoguoAt), pose: 'idle' },
    azhi: { x: stall.x - toCamera.x * 0.9, z: stall.z - toCamera.z * 0.9, facing: yardAzimuth, pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  notes.azhi = `一双 ${result.price} 个贝壳`;
  if (step === 'conflict') notes.guoguo = `要摘一星期果子`;
  if (way === 'buy') notes.guoguo = `花了 ${result.spent} 个贝壳`;
  if (way === 'buy' && step !== 'decide') notes.azhi = `新款 ${NEXT_MODEL_PRICE} 个`;
  if (way === 'refuse') notes.guoguo = '旧鞋也很好';
  if (way === 'imitate') notes.guoguo = '用白贝壳缝的';
  if (way === 'pact') {
    const parents: CharacterId[] = ['guoguo', 'ahe', 'acao', 'ajiang'];
    const meet: Point = { x: yard.x + toCamera.x * 2.6 + across.x * 1.4, z: yard.z + toCamera.z * 2.6 + across.z * 1.4 };
    where = { ...where, ...ring(meet, parents, 1.1) };
    notes.guoguo = '说好都不买';
  }
  if (whatif && params.backlash) notes.azhi = '没人要了';

  const xiaoguoLabel =
    way === 'imitate' ? '小果：一眼被看出是仿的' : way === 'refuse' ? '小果：穿旧草鞋' : way === 'buy' ? '小果：穿上了' : '小果';

  return (
    <>
      <StageIsland stage={2} animate={animate} sightline={sightline} />
      <Scatter placed={kidsToPlaced(kids)} />
      <PlaceLabel id="xiaoguo" text={xiaoguoLabel} at={xiaoguoAt} ground={ground} height={1.6} />
      {way === 'buy' && step !== 'decide' ? <PlaceLabel id="new-model" text="缝两圈的新款" at={kids[1]} ground={ground} height={1.6} /> : null}
      <Asset asset="stall" variant={2} position={[stall.x, ground(stall.x, stall.z), stall.z]} rotation-y={yardAzimuth} />
      <Pile asset="sandal" variant={way === 'buy' && step !== 'decide' ? 2 : 1} count={result.price === SHELL_SHOE_PRICE ? 4 : 3} at={stall} ground={ground} perRow={4} gap={0.34} lift={0.8} />
      {way === 'buy' ? <Pile asset="shell" count={result.spent} at={{ x: stall.x + across.x * 1.2, z: stall.z + across.z * 1.2 }} ground={ground} perRow={5} gap={0.2} /> : null}
      {whatif && params.charity ? (
        <>
          <Pile asset="fish" count={15} at={{ x: yard.x - across.x * 5, z: yard.z - across.z * 5 }} ground={ground} perRow={5} gap={0.3} />
          <PlaceLabel id="charity" text="给水渠捐的鱼" at={{ x: yard.x - across.x * 5, z: yard.z - across.z * 5 }} ground={ground} height={1.4} />
        </>
      ) : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} />
    </>
  );
}

const yardTarget: [number, number, number] = [yard.x, ground(yard.x, yard.z) + 0.7, yard.z];
const squareTarget: [number, number, number] = [spots.camp.x, spots.camp.y + 0.8, spots.camp.z];

export default createScene<Params, Chapter11Result>({
  chapterId: 11,
  stage: 2,
  keys: chapter11Keys,
  defaults,
  params: [
    { key: 'week', label: '第几周', control: { kind: 'slider', min: 1, max: 3, step: 1, format: (v) => `第 ${v} 周` } },
    { key: 'limited', whatIf: chapter11Keys.whatIfs.limited, control: { kind: 'toggle', options: ['想做多少做多少', '只有 3 双'] } },
    { key: 'charity', whatIf: chapter11Keys.whatIfs.charity, control: { kind: 'toggle', options: ['比鞋', '比捐鱼'] } },
    { key: 'apart', whatIf: chapter11Keys.whatIfs.apart, control: { kind: 'toggle', options: ['同一个学堂', '分开上学'] } },
    { key: 'backlash', whatIf: chapter11Keys.whatIfs.backlash, control: { kind: 'toggle', options: ['很神气', '被笑炫耀'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替果果拿个主意',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
        return orbitShot(yardTarget, yardAzimuth, 0.45, 13.5);
      case 'whatif':
        if (state.params.apart) return orbitShot([yard.x + 1, 1.5, yard.z + 3], yardAzimuth - 0.3, 0.6, 20);
        if (state.params.charity) return orbitShot(yardTarget, yardAzimuth - 0.2, 0.5, 15);
        return orbitShot(yardTarget, yardAzimuth, 0.45, 13.5);
      case 'terms':
      case 'activity':
        return orbitShot(squareTarget, 1.2, 0.35, 12);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
