// 实验标题与说明：统一走富文本，保证 $...$ 公式与 **加粗** 正常渲染。
import React from 'react';
import type { LabSpec } from '../content/types';
import { RichText } from '../ui/RichText';

export function LabHead({ spec }: { spec: LabSpec }) {
  return (
    <>
      <h3>
        <RichText text={spec.title} />
      </h3>
      <div className="q">
        <RichText text={spec.question} />
      </div>
    </>
  );
}
