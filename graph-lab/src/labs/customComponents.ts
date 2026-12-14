// 自定义实验组件注册表：内容文件用 kind: 'custom' + params.component 指定。
// 新增专用实验时只需在这里登记，避免改动 LabView。
import React from 'react';
import type { LabProps } from './LabView';
import { LabModifyEdge } from './LabModifyEdge';
import { LabSelfTest } from './LabSelfTest';
import { LabGraphBasics } from './LabGraphBasics';
import { LabGraphOps } from './LabGraphOps';
import { LabColorAssign } from './LabColorAssign';
import { LabAutomorphism } from './LabAutomorphism';
import { LabSteinerApprox } from './LabSteinerApprox';
import { LabBoardStates } from './LabBoardStates';

export const CUSTOM_COMPONENTS: Record<string, React.ComponentType<LabProps>> = {
  'modify-edge': LabModifyEdge,
  'self-test': LabSelfTest,
  'graph-basics': LabGraphBasics,
  'graph-ops': LabGraphOps,
  'color-assign': LabColorAssign,
  'automorphism': LabAutomorphism,
  'steiner-approx': LabSteinerApprox,
  'board-states': LabBoardStates,
};

export function getCustomComponent(name: string): React.ComponentType<LabProps> | undefined {
  return CUSTOM_COMPONENTS[name];
}
