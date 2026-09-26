import { cast, type CharacterId } from '@world-os/curriculum';
import {
  chapter01,
  DEFAULT_MINUTES,
  type Activity,
  type Chapter01Input,
  type Chapter01Result,
} from '@world-os/sim';
import type { Pose } from '../../../cast/Islander.tsx';
import type { AssetId } from '../../../engine/asset-ids.ts';
import type { CameraShot } from '../../../engine/scene-types.ts';
import { orbitShot } from '../../../engine/shots.ts';
import type { SceneStepId } from '../../../engine/step-machine.ts';
import { resourceSpots, spots, terrain, type Spot } from '../../../island/stage-one.ts';

/*
 * 第 1 章场景的布局：每一站谁站在哪、摆哪些成果道具、镜头在哪。纯数据，可以单独测试。
 */

export interface Chapter01State {
  /** 读者替阿渔选的事，还没选时为 null */
  choice: Activity | null;
  /** 沙盒参数：每人的分钟数、岛上是否只剩阿渔、有没有渔网 */
  minutes: number;
  alone: boolean;
  hasNet: boolean;
}

export const initialState: Chapter01State = { choice: null, minutes: DEFAULT_MINUTES, alone: false, hasNet: false };

/** 「观察结果」：V1 的设定（每人 10 分钟、没有渔网），阿渔做读者选的事 */
export function observeInput(state: Chapter01State): Chapter01Input {
  return { ...chapter01.defaults, choices: { ...chapter01.defaults.choices, ayu: state.choice ?? 'fish' } };
}

/** 「改一个变量」：在观察结果的基础上换参数 */
export function sandboxInput(state: Chapter01State): Chapter01Input {
  const { choices } = observeInput(state);
  return { choices: state.alone ? { ayu: choices.ayu } : choices, minutes: state.minutes, hasNet: state.hasNet };
}

export interface Standing {
  x: number;
  z: number;
  /** 面朝的方向（绕 Y 轴的弧度，0 朝 +Z） */
  facing: number;
  pose: Pose;
}

const ids = cast.map((c) => c.id);

/** 刚上岸：十个人在东南海滩上站成松散的一排，面朝大海。 */
export function onBeach(): Record<CharacterId, Standing> {
  const { landing } = spots;
  const along = { x: -Math.SQRT1_2, z: Math.SQRT1_2 };
  const inland = { x: -Math.SQRT1_2, z: -Math.SQRT1_2 };
  return Object.fromEntries(
    ids.map((id, k) => {
      const t = (k - (ids.length - 1) / 2) * 1.35;
      const back = (k % 2) * 0.9;
      return [id, { x: landing.x + along.x * t + inland.x * back, z: landing.z + along.z * t + inland.z * back, facing: Math.PI / 4, pose: 'idle' }];
    }),
  ) as Record<CharacterId, Standing>;
}

/** 围着篝火站一圈，面朝火堆。 */
export function aroundFire(who: CharacterId[] = ids): Partial<Record<CharacterId, Standing>> {
  const { camp } = spots;
  return Object.fromEntries(
    who.map((id, k) => {
      const angle = (k / who.length) * Math.PI * 2;
      return [id, { x: camp.x + Math.sin(angle) * 2.6, z: camp.z + Math.cos(angle) * 2.6, facing: angle + Math.PI, pose: 'idle' }];
    }),
  );
}

export function spotOf(activity: Activity): Spot {
  return spots[resourceSpots[activity]];
}

/** 按各自要做的事，站到对应资源点靠营地的一侧，面朝资源点干活。 */
export function atWork(choices: Partial<Record<CharacterId, Activity>>): Partial<Record<CharacterId, Standing>> {
  const standing: Partial<Record<CharacterId, Standing>> = {};
  for (const activity of Object.keys(resourceSpots) as Activity[]) {
    const who = ids.filter((id) => choices[id] === activity);
    const spot = spotOf(activity);
    const towardCamp = Math.atan2(spots.camp.x - spot.x, spots.camp.z - spot.z);
    who.forEach((id, k) => {
      const angle = towardCamp + (k - (who.length - 1) / 2) * 0.55;
      standing[id] = { x: spot.x + Math.sin(angle) * 2.3, z: spot.z + Math.cos(angle) * 2.3, facing: angle + Math.PI, pose: 'work' };
    });
  }
  return standing;
}

/** 每一站谁站在哪。「你来决定」时只有阿渔离开营地。 */
export function standings(step: SceneStepId, state: Chapter01State): Partial<Record<CharacterId, Standing>> {
  switch (step) {
    case 'story':
      return onBeach();
    case 'decide': {
      const fire = aroundFire();
      return state.choice ? { ...fire, ...atWork({ ayu: state.choice }) } : fire;
    }
    case 'observe':
      return atWork(observeInput(state).choices);
    case 'whatif':
      return atWork(sandboxInput(state).choices);
    default:
      return aroundFire();
  }
}

export interface PlacedProp {
  asset: AssetId;
  variant: number;
  x: number;
  y: number;
  z: number;
  rotation: number;
}

function prop(asset: AssetId, variant: number, x: number, z: number, rotation = 0): PlacedProp {
  return { asset, variant, x, y: terrain.heightAt(x, z), z, rotation };
}

/** 成果摆在资源点旁边：搭好的小屋、挂着鱼的晒鱼架、做好的渔网。 */
export function resultProps(result: Chapter01Result): PlacedProp[] {
  const props: PlacedProp[] = [];
  const { build, fishing, workbench } = spots;

  // 小屋在空地西侧排成两行，每行五间
  for (let k = 0; k < Math.min(result.shelters, 10); k++) {
    props.push(prop('hut', k % 3, build.x - 3.2 - (k % 5) * 2.9, build.z - 1.6 + Math.floor(k / 5) * 3.1, 0.3));
  }

  // 晒鱼架在渔场靠岸的一侧，每个架子最多挂六条
  const toLand = Math.atan2(-fishing.x, -fishing.z);
  for (let k = 0, left = result.fish; left > 0; k++, left -= 6) {
    const d = 4.2 + k * 0.4;
    const side = (k - 0.5) * 2.4;
    props.push(
      prop(
        'fish-rack',
        Math.min(6, left),
        fishing.x + Math.sin(toLand) * d + Math.cos(toLand) * side,
        fishing.z + Math.cos(toLand) * d - Math.sin(toLand) * side,
        toLand,
      ),
    );
  }

  // 渔网在工具台北侧排成一排
  for (let k = 0; k < Math.min(result.tools, 10); k++) {
    props.push(prop('net', 0, workbench.x - 3.6 + k * 1.8, workbench.z - 2.6));
  }
  return props;
}

const lookAt = (spot: Spot, up = 1): [number, number, number] => [spot.x, spot.y + up, spot.z];

/**
 * 营地和四个资源点的中心：总览镜头看这里。四个点东西向铺开（渔场在东岸、空地在西边），
 * 所以总览从南边看过去，让这条长边横在画面上。
 */
const campArea: [number, number, number] = [10, 2.5, 0.8];
const overviewAzimuth = 0.2;

/** 两个方向角之间的夹角（0 到 π） */
const angleBetween = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/**
 * 看阿渔干活的镜头：从侧面看资源点和阿渔（两者都在画面里），不从营地那一侧看，免得营地的人挡在前面。
 * 侧面有两边，选离默认视角（东南）近的那一边。
 */
function workShot(activity: Activity): CameraShot {
  const spot = spotOf(activity);
  const ayu = atWork({ ayu: activity }).ayu!;
  const target: [number, number, number] = [(spot.x + ayu.x) / 2, spot.y + 1, (spot.z + ayu.z) / 2];
  const towardCamp = Math.atan2(spots.camp.x - spot.x, spots.camp.z - spot.z);
  const sides = [towardCamp + Math.PI / 2, towardCamp - Math.PI / 2];
  const azimuth = sides.reduce((best, a) => (angleBetween(a, Math.PI / 4) < angleBetween(best, Math.PI / 4) ? a : best));
  return orbitShot(target, azimuth, 0.5, 12);
}

/** 每一站的镜头。默认从东南方看过来，和岛上的布局一致。 */
export function shot(step: SceneStepId, part: number, state: Chapter01State): CameraShot {
  switch (step) {
    case 'story':
      // 先远后近：第一段看整片海滩，后面慢慢推近到人群
      return orbitShot(lookAt(spots.landing), Math.PI / 4 - 0.25, part === 0 ? 0.45 : 0.3, part === 0 ? 30 : 17);
    case 'conflict':
      return orbitShot(campArea, overviewAzimuth, 0.72, 46);
    case 'decide':
      return state.choice ? workShot(state.choice) : orbitShot(campArea, overviewAzimuth, 0.72, 46);
    case 'observe':
    case 'whatif':
      // 这两站的面板最高，镜头更高、更远，接近俯视，整片营地都能留在面板上方
      return orbitShot(campArea, overviewAzimuth, 0.85, 56);
    case 'terms':
    case 'activity':
      return orbitShot(lookAt(spots.camp), 0.9, 0.35, 11);
    case 'real':
      return orbitShot([0, 3, 0], -2.3, 0.42, 44);
    case 'end':
      return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
  }
}
