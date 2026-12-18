import { BUTTON_GROUP_KEY } from '@uilo/kit-config';

import { hookCases } from './cases-hooks';
import { plainCases } from './cases-plain';
import { appendCases, resetRoot } from './harness';

const container = document.getElementById('app');
if (!container) throw new Error('缺少 #app 容器');
if (BUTTON_GROUP_KEY !== Symbol.for('uilo-button-group')) {
  throw new Error('按钮组上下文 key 异常');
}
resetRoot();
appendCases(container, plainCases);
appendCases(container, hookCases);
