/**
 * 比例规范。单位是米，场景里的 1 就是 1 米。
 *
 * 人物比真人稍微「头大」一点（约四头身半），在远景里也看得出表情方向和帽子，
 * 适合给孩子看；道具按人物的身高来定，不要各自为政。
 */
export const figure = {
  /** 成年岛民的身高 */
  height: 1.6,
  /** 头的半径：约占身高的四分之一强 */
  headRadius: 0.2,
  /** 从脚到腰（腿长） */
  legLength: 0.6,
  /** 身体（躯干）的高度 */
  torsoHeight: 0.62,
  /** 肩宽 */
  shoulderWidth: 0.46,
  /** 手臂长度 */
  armLength: 0.55,
} as const;

/** 常用道具的参考尺寸，都以人物身高为基准。 */
export const propScale = {
  /** 棕榈树高 3–4 个人 */
  palmHeight: [5, 7],
  /** 小屋屋脊比人高一个头 */
  hutHeight: 2.2,
  /** 工具台是腰那么高 */
  workbenchHeight: 0.8,
  /** 岛民之间站开的最小距离 */
  personalSpace: 0.9,
} as const;
