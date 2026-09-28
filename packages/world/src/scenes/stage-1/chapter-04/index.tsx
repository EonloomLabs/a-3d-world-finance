'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { chapter04Defaults, market, runChapter04, type Chapter04Result, type Good, type Way04 } from '@world-os/sim';
import type { AssetId } from '../../../engine/asset-ids.ts';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { useWorldLocale, WorldText } from '../../../engine/i18n.tsx';
import { behindStall, marketAzimuth, marketCenter, marketTarget, stallAt } from '../../../island/market.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { around, facingTo, ring, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { ExtraProps, KitWorldProps } from '../../../kit/types.ts';
import { chapter04Keys } from './keys.ts';

/** 第 4 章 · 交换为什么出现：集市上，阿渔想要阿织的鞋，阿织却不想要鱼 */

type Params = { everyoneWantsFish: boolean; farAway: boolean; coerced: boolean; noTrust: boolean };

const defaults: Params = { everyoneWantsFish: false, farAway: false, coerced: false, noTrust: false };
const ground = terrain.heightAt;
const ids = cast.map((c) => c.id);

function simulate(choice: string | null, p: Params): Chapter04Result {
  return runChapter04({ ...chapter04Defaults, way: choice as Way04 | null, everyoneWantsFish: p.everyoneWantsFish, farAway: p.farAway, noTrust: p.noTrust });
}

/** 东西的名字（界面用词） */
const goodNames: Record<Good, string> = { fish: '鱼', sandal: '鞋', scissors: '剪刀', coconut: '椰子', rope: '绳子' };
const goodAssets: Record<Good, AssetId> = { fish: 'fish', sandal: 'sandal', scissors: 'scissors', coconut: 'coconut', rope: 'rope' };

function tiles(r: Chapter04Result) {
  return [
    { label: '阿渔穿上鞋了吗', value: r.gotSandal ? '穿上了' : '还光着脚' },
    { label: '为这双鞋做了几笔交换', value: `${r.trades} 笔` },
    { label: '花掉的时间', value: r.hours === 0 ? '不花时间' : `${r.hours} 小时` },
    { label: '还愿意跟阿渔换的人', value: `${r.willingPartners} / 4` },
  ];
}

/** 集市上每个人有什么、想要什么；阿渔走的路线高亮 */
function MarketTable({ result, params }: ExtraProps<Params, Chapter04Result>) {
  const locale = useWorldLocale();
  const traders = Object.entries(market) as [CharacterId, { has: Good; wants: Good }][];
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="text-fd-muted-foreground">
          <tr>
            <th className="py-1 pr-3 font-medium"><WorldText source="谁" /></th>
            <th className="py-1 pr-3 font-medium"><WorldText source="手里有" /></th>
            <th className="py-1 pr-3 font-medium"><WorldText source="想要" /></th>
            <th className="py-1 font-medium"><WorldText source="阿渔的路线" /></th>
          </tr>
        </thead>
        <tbody>
          {traders.map(([id, t]) => {
            const step = result.route.indexOf(id);
            const wants = params.everyoneWantsFish && id !== 'ayu' ? 'fish' : t.wants;
            return (
              <tr key={id} className={step >= 0 ? 'text-fd-primary' : ''}>
                <td className="border-t border-fd-border py-1 pr-3"><WorldText source={cast.find((c) => c.id === id)!.name} /></td>
                <td className="border-t border-fd-border py-1 pr-3"><WorldText source={goodNames[t.has]} /></td>
                <td className="border-t border-fd-border py-1 pr-3"><WorldText source={goodNames[wants]} /></td>
                <td className="border-t border-fd-border py-1">{step >= 0 ? locale === 'en' ? `Stop ${step + 1}` : locale === 'ja' ? `第${step + 1}地点` : `第 ${step + 1} 站` : ''}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const center = marketCenter;
const stallIds = Object.keys(market) as CharacterId[];
const stalls = Object.fromEntries(stallIds.map((id, k) => [id, stallAt(k, stallIds.length)])) as Record<CharacterId, Point>;
const behind = behindStall;
/** 阿织住到山那边时的摊位 */
const overTheHill: Point = { x: -12, z: -9 };

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter04Result>) {
  const inMarket = step !== 'story' && step !== 'terms' && step !== 'real' && step !== 'end';
  const azhiStall = step === 'whatif' && params.farAway ? overTheHill : stalls.azhi;
  const stallAt = (id: CharacterId) => (id === 'azhi' ? azhiStall : stalls[id]);

  let where: Standings = ring(spots.camp, ids, 2.8);
  const notes: Partial<Record<CharacterId, string>> = {};

  if (inMarket) {
    where = {};
    for (const id of stallIds) {
      const at = behind(stallAt(id));
      where[id] = { ...at, facing: facingTo(at, center), pose: 'idle' };
      const wants = params.everyoneWantsFish && step === 'whatif' && id !== 'ayu' ? 'fish' : market[id]!.wants;
      notes[id] = `有${goodNames[market[id]!.has]} · 想要${goodNames[wants]}`;
    }
    // 其他人站在集市靠营地的一边看，不挡在镜头和摊位之间
    Object.assign(where, around(center, ids.filter((id) => !stallIds.includes(id)), 6.2, spots.camp));

    const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way04 | null;
    if (way === 'barefoot') {
      where.ayu = { ...around(spots.fishing, ['ayu'], 2.2, spots.camp).ayu!, pose: 'work' };
      notes.ayu = '光脚下海，脚被割破了';
    } else if (way === 'detour' || way === 'credit') {
      const near = azhiStall;
      where.ayu = { ...around(near, ['ayu'], 1.4, center).ayu! };
      if (result.gotSandal) notes.ayu = way === 'detour' ? `绕了 ${result.trades} 站，换到了鞋` : '先拿鞋，欠阿织一个人情';
      else notes.ayu = '阿织不肯先给';
    } else if (way === 'steal') {
      where.ayu = { x: center.x + 6.5, z: center.z + 3, facing: facingTo({ x: center.x + 6.5, z: center.z + 3 }, center), pose: 'idle' };
      notes.ayu = '拿走了一双鞋';
      for (const id of stallIds) if (id !== 'ayu') notes[id] = '防着阿渔';
    }
    if (step === 'whatif' && params.coerced) {
      where.shitou = { ...around(azhiStall, ['shitou'], 1.4, center).shitou! };
      notes.shitou = '逼阿织拿鞋换臭鱼';
      notes.azhi = '吃亏了';
    }
    if (step === 'whatif' && params.noTrust && way !== 'credit') notes.azhi = '不信阿渔会还人情';
    if (step === 'whatif' && params.farAway) notes.azhi = `住在山那边 · ${notes.azhi}`;
  }

  return (
    <>
      <StageIsland stage={1} animate={animate} sightline={sightline} />
      {stallIds.map((id, k) => {
        const at = stallAt(id);
        return (
          <group key={id}>
            <Asset asset="stall" variant={k} position={[at.x, ground(at.x, at.z), at.z]} rotation-y={facingTo(at, center)} />
            <Pile asset={goodAssets[market[id]!.has]} count={id === 'ayu' ? 4 : 3} at={at} ground={ground} lift={0.8} perRow={4} gap={0.3} />
          </group>
        );
      })}
      <PlaceLabel id="market" text="集市" at={center} ground={ground} height={3.2} />
      <Cast where={where} ground={ground} animate={animate} names={inMarket || step === 'story'} notes={notes} />
    </>
  );
}

export default createScene<Params, Chapter04Result>({
  chapterId: 4,
  stage: 1,
  keys: chapter04Keys,
  defaults,
  params: [
    { key: 'everyoneWantsFish', whatIf: chapter04Keys.whatIfs.everyoneWantsFish, control: { kind: 'toggle', options: ['各要各的', '都想要鱼'] } },
    { key: 'farAway', whatIf: chapter04Keys.whatIfs.farAway, control: { kind: 'toggle', options: ['住在集市边', '住在山那边'] } },
    { key: 'coerced', whatIf: chapter04Keys.whatIfs.coerced, control: { kind: 'toggle', options: ['自愿', '被逼'] } },
    { key: 'noTrust', whatIf: chapter04Keys.whatIfs.noTrust, control: { kind: 'toggle', options: ['信任', '不信任'] } },
  ],
  simulate,
  tiles,
  Extra: MarketTable,
  World,
  blockedHint: '先替阿渔拿个主意',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
        return orbitShot([spots.camp.x, spots.camp.y + 1, spots.camp.z], 0.8, 0.45, 16);
      case 'conflict':
      case 'decide':
      case 'observe':
        return state.choice === 'barefoot' && step !== 'conflict'
          ? orbitShot([spots.fishing.x - 3, 1, spots.fishing.z], 0.4, 0.5, 16)
          : orbitShot(marketTarget, marketAzimuth, 0.8, 19);
      case 'whatif':
        return state.params.farAway ? orbitShot([2, 2, 0], 0.4, 0.8, 48) : orbitShot(marketTarget, marketAzimuth, 0.8, 20);
      case 'terms':
      case 'activity':
        return orbitShot(marketTarget, 1.1, 0.4, 12);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
