import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cast } from '@world-os/curriculum';
import { figure } from '../src/art/proportions.ts';
import { armGeometry, bodyGeometry, figureBuild, joints, legGeometry } from '../src/cast/figure.ts';

test('十位岛民都能生成：身体、胳膊、腿都有顶点色', () => {
  for (const { id } of cast) {
    for (const geometry of [bodyGeometry(id), armGeometry(id), legGeometry(id)]) {
      const position = geometry.getAttribute('position');
      assert.ok(position.count > 0);
      assert.equal(geometry.getAttribute('color').count, position.count);
    }
  }
});

test('比例：脚踩在地面上，头顶大约在规范身高', () => {
  for (const { id } of cast) {
    const leg = legGeometry(id);
    leg.computeBoundingBox();
    // 腿的转轴在胯部，往下一条腿长就是地面
    assert.ok(Math.abs(joints.hip.y + leg.boundingBox!.min.y) < 0.02, `${id} 的脚没踩在地上`);

    const body = bodyGeometry(id);
    body.computeBoundingBox();
    const top = body.boundingBox!.max.y;
    assert.ok(top > figure.height - 0.1 && top < figure.height + 0.35, `${id} 的头顶在 ${top.toFixed(2)} 米`);
  }
});

test('体型各不相同，石头最壮', () => {
  const widths = cast.map((c) => figureBuild(c.id).width);
  assert.equal(Math.max(...widths), figureBuild('shitou').width);
});
