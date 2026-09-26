/**
 * 登记过的全部道具。名字单独放在这里（不含渲染代码），布局数据和测试可以直接引用。
 * 每个名字对应的模型在 assets.tsx 里。
 */
export const assetIds = [
  // 自然物
  'palm',
  'fruit-tree',
  'bush',
  'rock',
  'grass',
  // 第一阶段的营地和四个资源点
  'spring',
  'workbench',
  'build-site',
  'fishing-spot',
  'campfire',
  // 「观察结果」里表示成果的道具
  'hut',
  'fish-rack',
  'net',
  // 交换和计数用的小物件
  'fish',
  'coconut',
  'shell',
  'coin',
  'banknote',
  'card',
  'phone',
  'token',
  'sandal',
  'pot',
  'scissors',
  'stall',
  'sapling',
  'tool',
  'rope',
  // 第二阶段（村庄）
  'cabin',
  'school',
  'standing-stone',
  'flag',
  'apple-tree',
  'stake',
  'road',
  'channel',
  'wall',
  'court',
  'tax-house',
  'boat',
  'villager',
  'barrel',
  'debris',
  // 第三阶段（农田、城市、工厂）
  'field',
  'granary',
  'workshop',
  'pier',
  'ship',
  'engine',
  'factory',
  'cloth',
  'rail',
  'train',
  'chest',
  'islet',
  // 第四阶段（金融街）
  'bakery',
  'bank',
  'exchange',
  'bar',
  'bread',
  'collectible',
  // 第五阶段（岛国与世界）
  'reserve-bank',
  'council-hall',
  'crane',
  'container',
  'freighter',
  // 第六阶段（数字岛）
  'screen',
  'datacenter',
  'robot',
  'block',
] as const;

export type AssetId = (typeof assetIds)[number];
