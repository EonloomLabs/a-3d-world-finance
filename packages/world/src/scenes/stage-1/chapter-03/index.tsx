'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { chapter03Defaults, plans, runChapter03, type Chapter03Result, type Plan03 } from '@world-os/sim';
import { castColors } from '../../../art/palette.ts';
import { orbitShot } from '../../../engine/shots.ts';
import { useWorldText, WorldText } from '../../../engine/i18n.tsx';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { around, ring, type Standings } from '../../../kit/formations.ts';
import { Cast, Pile } from '../../../kit/staging.tsx';
import type { ExtraProps, KitWorldProps } from '../../../kit/types.ts';
import { chapter03Keys } from './keys.ts';

/** 第 3 章 · 为什么人类需要合作：阿匠和阿渔，每人 4 小时，捕鱼还是做工具 */

type Params = {
  ajiangToolHours: number;
  ayuToolHours: number;
  ayuTrained: boolean;
  ajiangSick: boolean;
  crowd: boolean;
  quarrel: boolean;
};

// 沙盒从「按比较优势分工」出发：V1 的四个「如果」都是在分工以后发生的
const defaults: Params = {
  ajiangToolHours: plans.specialize.ajiangToolHours,
  ayuToolHours: plans.specialize.ayuToolHours,
  ayuTrained: false,
  ajiangSick: false,
  crowd: false,
  quarrel: false,
};

const ground = terrain.heightAt;
const ids = cast.map((c) => c.id);

function simulate(choice: string | null, p: Params, sandbox: boolean): Chapter03Result {
  // 观察结果按读者的安排；还没选时是故事开头的「各干各的」。沙盒里用滑块拖出来的安排
  const hours = sandbox ? { ajiangToolHours: p.ajiangToolHours, ayuToolHours: p.ayuToolHours } : plans[(choice as Plan03) ?? 'split'];
  return runChapter03({ ...chapter03Defaults, ...hours, ayuTrained: p.ayuTrained, ajiangSick: p.ajiangSick, trade: !p.quarrel });
}

const both = (h: { fish: number; tools: number }) => `${h.fish} 鱼 · ${h.tools} 工具`;

function tiles(r: Chapter03Result) {
  return [
    { label: '全岛的鱼', value: `${r.fish} 条` },
    { label: '全岛的工具', value: `${r.tools} 件` },
    { label: r.traded ? '交换后，阿渔有' : '阿渔手里有', value: both(r.after.ayu) },
    { label: r.traded ? '交换后，阿匠有' : '阿匠手里有', value: both(r.after.ajiang) },
  ];
}

/** 两个人的 4 小时怎么分，画成两条时间条；右边是各自做工具的机会成本 */
function TimeBars({ result, choice, params, sandbox }: ExtraProps<Params, Chapter03Result>) {
  const translate = useWorldText();
  const hours = sandbox ? params : plans[(choice as Plan03) ?? 'split'];
  const rows: { id: CharacterId; tools: number; cost: number; hoursTotal: number }[] = [
    { id: 'ajiang', tools: hours.ajiangToolHours, cost: result.toolCost.ajiang, hoursTotal: params.ajiangSick ? 0 : 4 },
    { id: 'ayu', tools: hours.ayuToolHours, cost: result.toolCost.ayu, hoursTotal: 4 },
  ];
  return (
    <div className="space-y-2 text-xs">
      {rows.map((row) => {
        const name = cast.find((c) => c.id === row.id)!.name;
        const tools = Math.min(row.tools, row.hoursTotal);
        return (
          <div key={row.id} className="flex items-center gap-2">
            <span className="w-10 shrink-0 font-medium" style={{ color: castColors[row.id].main }}>
              <WorldText source={name} />
            </span>
            <div className="flex h-5 flex-1 overflow-hidden rounded-md border border-fd-border" role="img" aria-label={`${translate(name)}: ${translate('捕鱼')} ${row.hoursTotal - tools} ${translate('小时')}, ${translate('做工具')} ${tools} ${translate('小时')}`}>
              {Array.from({ length: 4 }, (_, h) => (
                <span
                  key={h}
                  className={`flex-1 border-r border-fd-background last:border-r-0 ${h >= row.hoursTotal ? 'bg-fd-muted' : h < row.hoursTotal - tools ? 'bg-sky-500/70' : 'bg-amber-700/60'}`}
                />
              ))}
            </div>
            <span className="w-36 shrink-0 text-fd-muted-foreground"><WorldText source="做 1 件工具少捕" /> {row.cost} <WorldText source="条鱼" /></span>
          </div>
        );
      })}
      <p className="flex gap-3 text-fd-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="size-2.5 rounded-sm bg-sky-500/70" />
          <WorldText source="捕鱼" />
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2.5 rounded-sm bg-amber-700/60" />
          <WorldText source="做工具" />
        </span>
      </p>
    </div>
  );
}

const { fishing, workbench, camp, build } = spots;
const middle: [number, number, number] = [(fishing.x + workbench.x) / 2, 2, (fishing.z + workbench.z) / 2];

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter03Result>) {
  const hours = step === 'whatif' ? params : plans[(choice as Plan03) ?? 'split'];
  let where: Standings = ring(camp, ids, 2.8);
  const notes: Partial<Record<CharacterId, string>> = {};

  if (step === 'story') {
    // 「每个人什么都自己做」：大家散在四个地方，各干各的
    const groups: [typeof fishing, CharacterId[]][] = [
      [fishing, ['ayu', 'shitou', 'captain']],
      [workbench, ['ajiang', 'guoguo', 'xiaosuan']],
      [build, ['azhi', 'ahe']],
      [spots.spring, ['xiaoquan', 'acao']],
    ];
    where = Object.assign({}, ...groups.map(([spot, who]) => around(spot, who, 2.2, camp, 'work')));
  } else if (step !== 'terms' && step !== 'real' && step !== 'activity' && step !== 'end') {
    const others = ids.filter((id) => id !== 'ajiang' && id !== 'ayu');
    where = ring(camp, others, 2.8);
    // 两个人在哪干活：哪件事花的时间多，就站在哪
    const ajiangAt = hours.ajiangToolHours >= 2 ? workbench : fishing;
    const ayuAt = hours.ayuToolHours > 2 ? workbench : fishing;
    if (ajiangAt === ayuAt) Object.assign(where, around(ajiangAt, ['ajiang', 'ayu'], 2.3, camp, 'work'));
    else Object.assign(where, around(ajiangAt, ['ajiang'], 2.3, camp, 'work'), around(ayuAt, ['ayu'], 2.3, camp, 'work'));
    notes.ajiang = hours.ajiangToolHours >= 2 ? `做工具 ${hours.ajiangToolHours} 小时` : `捕鱼 ${4 - hours.ajiangToolHours} 小时`;
    notes.ayu = hours.ayuToolHours > 2 ? `做工具 ${hours.ayuToolHours} 小时` : `捕鱼 ${4 - hours.ayuToolHours} 小时`;

    if (step === 'whatif' && params.ajiangSick) {
      where.ajiang = { ...ring(camp, ['ajiang'], 1.5).ajiang!, pose: 'idle' };
      notes.ajiang = '生病';
    }
    if (step === 'whatif' && params.quarrel) {
      notes.ajiang = '不和阿渔说话';
      notes.ayu = '不和阿匠说话';
    }
    if (step === 'whatif' && params.crowd) {
      // 人多了，分工分得更细：有人专做鱼钩，有人专补渔网
      Object.assign(where, around(fishing, ['shitou', 'captain'], 3.2, camp, 'work'), around(build, ['azhi', 'ahe', 'xiaoquan'], 2.3, camp, 'work'));
      notes.shitou = '专做鱼钩';
      notes.captain = '专做鱼线';
      notes.azhi = '专补渔网';
    }
    if (step === 'whatif' && params.ayuTrained) notes.ayu = `${notes.ayu}（练过）`;
  }

  const showNames = step !== 'terms' && step !== 'real' && step !== 'end';
  const producing = step === 'decide' || step === 'observe' || step === 'whatif';

  return (
    <>
      <StageIsland stage={1} animate={animate} sightline={sightline} />
      <Cast where={where} ground={ground} animate={animate} names={showNames} notes={notes} />
      {producing ? (
        <>
          <Pile asset="fish" count={result.fish} at={{ x: fishing.x - 3.6, z: fishing.z + 0.6 }} ground={ground} perRow={6} gap={0.3} />
          <Pile asset="tool" count={result.tools} at={{ x: workbench.x - 0.4, z: workbench.z + 2.8 }} ground={ground} perRow={5} gap={0.34} />
        </>
      ) : null}
    </>
  );
}

export default createScene<Params, Chapter03Result>({
  chapterId: 3,
  stage: 1,
  keys: chapter03Keys,
  defaults,
  params: [
    { key: 'ajiangToolHours', label: '阿匠做工具的时间', control: { kind: 'slider', min: 0, max: 4, step: 1, format: (v) => `${v} 小时` } },
    { key: 'ayuToolHours', label: '阿渔做工具的时间', control: { kind: 'slider', min: 0, max: 4, step: 1, format: (v) => `${v} 小时` } },
    { key: 'ayuTrained', whatIf: chapter03Keys.whatIfs.ayuTrained, control: { kind: 'toggle', options: ['现在', '三个月后'] } },
    { key: 'ajiangSick', whatIf: chapter03Keys.whatIfs.ajiangSick, control: { kind: 'toggle', options: ['健康', '病了'] } },
    { key: 'crowd', whatIf: chapter03Keys.whatIfs.crowd, control: { kind: 'toggle', options: ['10 个人', '1000 个人'] } },
    { key: 'quarrel', whatIf: chapter03Keys.whatIfs.quarrel, control: { kind: 'toggle', options: ['和好', '吵架'] } },
  ],
  simulate,
  tiles,
  Extra: TimeBars,
  World,
  blockedHint: '先替阿匠安排一下',
  shot: (step, part) => {
    switch (step) {
      case 'story':
        return orbitShot([8, 2.5, 3], 0.2, part === 0 ? 0.8 : 0.7, part === 0 ? 52 : 46);
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(middle, 0.2, 0.72, 34);
      case 'terms':
      case 'activity':
        return orbitShot([camp.x, camp.y + 0.8, camp.z], 1.2, 0.35, 10);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
