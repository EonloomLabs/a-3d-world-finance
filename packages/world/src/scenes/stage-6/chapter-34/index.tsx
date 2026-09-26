'use client';

import type { CharacterId } from '@world-os/curriculum';
import {
  AGENT_BUDGET,
  AGENT_RUN,
  APPROVAL_LIMIT,
  chapter34Defaults,
  DEPARTMENTS,
  RIGHT_ORDER,
  runChapter34,
  STAFF,
  WRONG_ORDER,
  type Chapter34Result,
  type Way34,
} from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { structureAt, town, type Structure } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter34Keys } from './keys.ts';

/** 第 34 章 · AI Agent 和公司的边界：匠造办公楼里 30 个人一个月的活，一个 Agent 40 分钟做完 */

type Params = { agentsSign: boolean; machineSpeed: boolean; oneModel: boolean; augmented: boolean };

const defaults: Params = { agentsSign: false, machineSpeed: false, oneModel: false, augmented: false };
const ground = terrain.heightAt;
const center = town.center;
const aliases: Partial<Record<CharacterId, string>> = { ajiang: '匠造老板' };

function simulate(choice: string | null, p: Params): Chapter34Result {
  return runChapter34({ ...chapter34Defaults, way: choice as Way34 | null, ...p });
}

function tiles(r: Chapter34Result) {
  const list = [
    { label: '办公楼里的人', value: r.staff === null ? '只剩几个人' : `${r.staff} 个` },
    { label: 'Agent 备一个月的货', value: `${AGENT_RUN.minutes} 分钟（原来 ${STAFF} 个人一个月）` },
  ];
  if (r.bigMistake) list.push({ label: '第二个月', value: `下单 ${WRONG_ORDER} 个，不是 ${RIGHT_ORDER} 个` });
  if (r.whoIsLiable) list.push({ label: '出了错谁负责', value: '说不清' });
  if (r.rubberStamp) list.push({ label: '审批的人', value: '一天几百条，大多只点同意' });
  if (r.rivalCheaper > 0) list.push({ label: '用了 Agent 的对手', value: `便宜 ${Math.round(r.rivalCheaper * 10)} 成，快 ${r.rivalFaster} 倍` });
  if (r.dependsOnVendors) list.push({ label: '越来越依赖', value: '少数几家 Agent 服务商' });
  if (r.flashRisk) list.push({ label: '机器速度的市场', value: '几分钟就能把价格推高十倍' });
  if (r.sharedFailure) list.push({ label: '同一家的模型', value: '一出错所有公司一起错' });
  return list;
}

/** 匠造的办公楼：盖在城中心，楼前四个部门站成四块 */
const office: Point = { x: center.x, z: center.z - 1 };
const officeBuilding: Structure[] = [structureAt('workshop', office.x, office.z, 0.2, 2, 2.4)];
const departments: { id: keyof typeof DEPARTMENTS; name: string; at: Point }[] = [
  { id: 'purchasing', name: `采购部 ${DEPARTMENTS.purchasing} 人`, at: { x: office.x - 3.4, z: office.z + 3.4 } },
  { id: 'marketing', name: `市场部 ${DEPARTMENTS.marketing} 人`, at: { x: office.x - 0.2, z: office.z + 4.4 } },
  { id: 'analysis', name: `分析部 ${DEPARTMENTS.analysis} 人`, at: { x: office.x + 3, z: office.z + 3.6 } },
  { id: 'warehouse', name: `仓库 ${DEPARTMENTS.warehouse} 人`, at: { x: office.x + 4.6, z: office.z + 1 } },
];
/** 被裁掉的人站到路边 */
const laidOff: Point = { x: center.x - 6.5, z: center.z + 5 };
const agentAt: Point = { x: office.x + 2.6, z: office.z + 0.8 };

/** 故事讲到第五段（屏幕开始滚动行动记录）以后，Agent 才出现 */
const AGENT_PART = 4;

function World({ step, part, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter34Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way34 | null;
  const whatif = step === 'whatif';
  const decided = way !== null && step !== 'decide';
  const agentOn = !(step === 'story' && part < AGENT_PART) && !(decided && way === 'noAgent');
  const cut = decided && way === 'automate' && !(whatif && params.augmented);
  const tiny = decided && way === 'shrink' && !(whatif && params.augmented);

  const where: Standings = {
    ajiang: { x: office.x - 1.6, z: office.z + 1.6, facing: facingTo({ x: office.x - 1.6, z: office.z + 1.6 }, { x: office.x, z: office.z + 8 }), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  if (!way) notes.ajiang = step === 'conflict' ? '公司为什么还要这么大？' : agentOn ? `目标：${AGENT_BUDGET} 元以内，不断货` : `${STAFF} 个人`;
  else if (way === 'automate') notes.ajiang = '谁来负责？';
  else if (way === 'approve') notes.ajiang = `超过 ${APPROVAL_LIMIT} 元要人看一眼`;
  else if (way === 'noAgent') notes.ajiang = '大家的工作都保住了';
  else notes.ajiang = '只留设计和质量把关';

  return (
    <>
      <StageIsland stage={6} animate={animate} extra={officeBuilding} sightline={sightline} />
      <PlaceLabel id="office" text="匠造的办公楼" at={office} ground={ground} height={4.6} />
      {departments.map((d) => {
        const gone = (cut && (d.id === 'purchasing' || d.id === 'marketing')) || tiny;
        const count = gone ? 0 : DEPARTMENTS[d.id];
        return (
          <group key={d.id}>
            {count > 0 ? <Pile asset="villager" count={count} at={d.at} ground={ground} perRow={5} gap={0.62} variant={(departments.indexOf(d) * 2) % 8} /> : null}
            {count > 0 ? <PlaceLabel id={`dept:${d.id}`} text={d.name} at={d.at} ground={ground} height={2.1} /> : null}
            {count > 0 && whatif && params.augmented ? <Pile asset="robot" count={Math.ceil(count / 2)} at={{ x: d.at.x, z: d.at.z + 1.4 }} ground={ground} perRow={5} gap={0.62} variant={params.oneModel ? 3 : 1} /> : null}
          </group>
        );
      })}
      {cut ? <Pile asset="villager" count={DEPARTMENTS.purchasing + DEPARTMENTS.marketing} at={laidOff} ground={ground} perRow={5} gap={0.7} variant={7} /> : null}
      {cut ? <PlaceLabel id="laid-off" text="裁掉的采购部和市场部" at={laidOff} ground={ground} height={2.2} /> : null}
      {tiny ? <Pile asset="villager" count={3} at={departments[1].at} ground={ground} perRow={3} gap={0.7} /> : null}
      {agentOn ? <Asset asset="robot" variant={whatif && params.oneModel ? 3 : 1} position={[agentAt.x, ground(agentAt.x, agentAt.z), agentAt.z]} rotation-y={0.2} scale={1.4} /> : null}
      {agentOn && !decided ? (
        <PlaceLabel id="agent-log" text={`Agent：${AGENT_RUN.parts} 种零件、${AGENT_RUN.suppliers} 家供应商、问 ${AGENT_RUN.asked} 家、选 ${AGENT_RUN.chosen} 家`} at={agentAt} ground={ground} height={3} />
      ) : null}
      {decided && result.bigMistake ? <Pile asset="tool" count={40} at={{ x: office.x + 6, z: office.z + 4.5 }} ground={ground} perRow={8} gap={0.35} /> : null}
      {decided && result.bigMistake ? <PlaceLabel id="mistake" text={`下单了 ${WRONG_ORDER} 个零件`} at={{ x: office.x + 6, z: office.z + 4.5 }} ground={ground} height={1.6} /> : null}
      {decided && result.rubberStamp ? <PlaceLabel id="stamp" text="同意、同意、同意……" at={departments[2].at} ground={ground} height={3} /> : null}
      {decided && way === 'noAgent' ? <PlaceLabel id="rival" text="用了 Agent 的对手" at={{ x: 18, z: 9.5 }} ground={ground} height={7.6} /> : null}
      {tiny ? <Pile asset="robot" count={6} at={{ x: office.x + 6, z: office.z + 3 }} ground={ground} perRow={3} gap={0.9} variant={2} /> : null}
      {tiny ? <PlaceLabel id="vendors" text="外面的 Agent 服务商" at={{ x: office.x + 6, z: office.z + 3 }} ground={ground} height={2.4} /> : null}
      {whatif && params.agentsSign ? <PlaceLabel id="sign" text="Agent 自己开账户、签合同" at={agentAt} ground={ground} height={3.4} /> : null}
      {whatif && params.machineSpeed ? <PlaceLabel id="flash" text="几分钟里价格被推高十倍" at={{ x: center.x - 5, z: center.z - 3 }} ground={ground} height={3} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const target: [number, number, number] = [office.x + 1, ground(office.x, office.z) + 1.8, office.z + 3];

export default createScene<Params, Chapter34Result>({
  chapterId: 34,
  stage: 6,
  keys: chapter34Keys,
  defaults,
  params: [
    { key: 'agentsSign', whatIf: chapter34Keys.whatIfs.agentsSign, control: { kind: 'toggle', options: ['人来签', 'Agent 自己签'] } },
    { key: 'machineSpeed', whatIf: chapter34Keys.whatIfs.machineSpeed, control: { kind: 'toggle', options: ['人的速度', '机器速度'] } },
    { key: 'oneModel', whatIf: chapter34Keys.whatIfs.oneModel, control: { kind: 'toggle', options: ['各家不同', '同一家模型'] } },
    { key: 'augmented', whatIf: chapter34Keys.whatIfs.augmented, control: { kind: 'toggle', options: ['人或者 Agent', '人配上 Agent'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替匠造的老板拿主意',
  shot: (step) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(target, 0.25, 0.62, 22);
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
