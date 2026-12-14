// 「回到出错那一步」事件总线。
// 请求可能先于目标实验组件挂载（例如从错题本跳转到另一节），因此保留一个短期的待投递请求。
export interface RestoreRequest {
  labId: string;
  graph?: import('../core/graph').GraphJSON;
  start?: string;
  stepIndex?: number;
}

interface Listener {
  cb: (r: RestoreRequest) => void;
  labId?: string;
}

const listeners = new Set<Listener>();
let pending: RestoreRequest | null = null;
let pendingTimer: number | undefined;

export function requestRestore(r: RestoreRequest): void {
  pending = r;
  window.clearTimeout(pendingTimer);
  pendingTimer = window.setTimeout(() => {
    pending = null;
  }, 4000);
  for (const l of [...listeners]) {
    if (!l.labId || l.labId === r.labId) l.cb(r);
  }
}

export function onRestore(cb: (r: RestoreRequest) => void, labId?: string): () => void {
  const entry: Listener = { cb, labId };
  listeners.add(entry);
  const timer = window.setTimeout(() => {
    if (pending && (!labId || pending.labId === labId)) cb(pending);
  }, 80);
  return () => {
    listeners.delete(entry);
    window.clearTimeout(timer);
  };
}
