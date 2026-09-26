import type { BufferGeometry } from 'three';
import {
  buildSiteGeometry,
  campfireGeometry,
  fishingSpotGeometry,
  fishRackGeometry,
  hutGeometry,
  netGeometry,
  springGeometry,
  workbenchGeometry,
} from '../props/camp.ts';
import {
  banknoteGeometry,
  cardGeometry,
  coconutGeometry,
  coinGeometry,
  fishGeometry,
  phoneGeometry,
  potGeometry,
  sandalGeometry,
  saplingGeometry,
  scissorsGeometry,
  shellGeometry,
  stallGeometry,
  tokenGeometry,
  ropeGeometry,
  toolGeometry,
} from '../props/goods.ts';
import { bushGeometry, fruitTreeGeometry, grassTuftGeometry, palmGeometry, rockGeometry } from '../props/nature.ts';
import {
  appleTreeGeometry,
  barrelGeometry,
  boatGeometry,
  cabinGeometry,
  channelGeometry,
  courtGeometry,
  debrisGeometry,
  flagGeometry,
  roadGeometry,
  schoolGeometry,
  stakeGeometry,
  standingStoneGeometry,
  taxHouseGeometry,
  villagerGeometry,
  wallGeometry,
} from '../props/village.ts';
import {
  chestGeometry,
  clothGeometry,
  engineGeometry,
  factoryGeometry,
  fieldGeometry,
  granaryGeometry,
  isletGeometry,
  pierGeometry,
  railGeometry,
  shipGeometry,
  trainGeometry,
  workshopGeometry,
} from '../props/town.ts';
import { bakeryGeometry, bankGeometry, barGeometry, breadGeometry, collectibleGeometry, exchangeGeometry } from '../props/finance.ts';
import { containerGeometry, councilHallGeometry, craneGeometry, freighterGeometry, reserveBankGeometry } from '../props/nation.ts';
import { blockGeometry, datacenterGeometry, robotGeometry, screenGeometry } from '../props/digital.ts';
import type { AssetId } from './asset-ids.ts';

/**
 * 资源登记表。场景只写 <Asset asset="palm" variant={3} position={…} />，不关心模型从哪来。
 * 现在全部是程序生成的几何体；以后某个道具换成 glTF 模型，只改这张表，场景代码不动。
 */
export const assetGeometry: Record<AssetId, (variant: number) => BufferGeometry> = {
  palm: palmGeometry,
  'fruit-tree': fruitTreeGeometry,
  bush: bushGeometry,
  rock: rockGeometry,
  grass: grassTuftGeometry,
  spring: springGeometry,
  workbench: workbenchGeometry,
  'build-site': buildSiteGeometry,
  'fishing-spot': fishingSpotGeometry,
  campfire: campfireGeometry,
  hut: hutGeometry,
  // 晒鱼架的「变体」就是挂几条鱼
  'fish-rack': fishRackGeometry,
  net: netGeometry,
  fish: fishGeometry,
  coconut: coconutGeometry,
  shell: shellGeometry,
  coin: coinGeometry,
  banknote: banknoteGeometry,
  card: cardGeometry,
  phone: phoneGeometry,
  token: tokenGeometry,
  // 鞋的「变体」：草鞋、贝壳鞋、两圈的新款、白贝壳仿品
  sandal: sandalGeometry,
  pot: potGeometry,
  scissors: scissorsGeometry,
  stall: stallGeometry,
  sapling: saplingGeometry,
  tool: toolGeometry,
  rope: ropeGeometry,
  cabin: cabinGeometry,
  school: schoolGeometry,
  'standing-stone': standingStoneGeometry,
  flag: flagGeometry,
  // 苹果树的「变体」是它的健康程度：0 奄奄一息，4 枝繁叶茂
  'apple-tree': appleTreeGeometry,
  stake: stakeGeometry,
  road: roadGeometry,
  channel: channelGeometry,
  wall: wallGeometry,
  court: courtGeometry,
  'tax-house': taxHouseGeometry,
  boat: boatGeometry,
  villager: villagerGeometry,
  barrel: barrelGeometry,
  debris: debrisGeometry,
  // 麦田的「变体」：翻过的土、麦苗、金黄的麦子、旱死的麦苗
  field: fieldGeometry,
  granary: granaryGeometry,
  workshop: workshopGeometry,
  pier: pierGeometry,
  // 大船的「变体」：商船、启明岛的战船、邻岛的战船
  ship: shipGeometry,
  engine: engineGeometry,
  factory: factoryGeometry,
  cloth: clothGeometry,
  rail: railGeometry,
  train: trainGeometry,
  chest: chestGeometry,
  // 邻岛的「变体」：赤石岛、北边的岛、香料岛
  islet: isletGeometry,
  bakery: bakeryGeometry,
  bank: bankGeometry,
  exchange: exchangeGeometry,
  // 柱子的「变体」是颜色：金、蓝、红、绿、灰、紫
  bar: barGeometry,
  bread: breadGeometry,
  collectible: collectibleGeometry,
  'reserve-bank': reserveBankGeometry,
  'council-hall': councilHallGeometry,
  crane: craneGeometry,
  // 集装箱的「变体」是颜色
  container: containerGeometry,
  freighter: freighterGeometry,
  screen: screenGeometry,
  datacenter: datacenterGeometry,
  // 机器人的「变体」是颜色
  robot: robotGeometry,
  block: blockGeometry,
};

