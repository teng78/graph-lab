// 共用 24 × 24 网格的单色图标，语义由所在链接或按钮提供。
const paths = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M5 19 19 5',
  arrow: 'm9 6 6 6-6 6',
  search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5',
  light: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  dark: 'M20.5 15A9 9 0 0 1 9 3.5 9 9 0 1 0 20.5 15Z',
  auto: 'M5 4h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM12 17v3m-5 0h10',
  panel: 'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM15 3v18',
  mark: 'M6 21V5q0-2 2-2h8q2 0 2 2v16l-6-4Z',
  check: 'm5 12 4.5 4.5L19 6.5',
  done: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM7.5 12l3 3 6-6',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14',
  lab: 'M9 3h6M10 3v6l-6 9q-1.5 3 2 3h12q3.5 0 2-3l-6-9V3M7 14h10',
  exercise: 'M12 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-7M17 4l3 3M9 12l9-9q1-1 2 0l1 1q1 1 0 2l-9 9-4 1Z',
  cards: 'M2 10l15-3 2 12-15 3Zm5-5 13-2 2 12',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
  tip: 'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 21h4',
  thinking: 'M4 18V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H9l-5 3v-3ZM9.5 8a2.5 2.5 0 1 1 3.5 2.3q-1 .5-1 1.7m0 2.6h.01',
  expand: 'M7 17 18 6M9 6h9v9',
  restart: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
  play: 'm8 5 11 7-11 7V5Z',
  back: 'm15 6-6 6 6 6',
  progress: 'M4 3v17h17M9 15V9m5 6V4m5 11v-4',
  wrong: 'M7 4h12v17H7q-3 0-3-3V7q0-3 3-3ZM4 18q0-3 3-3h12M12 7v3m0 2h.1',
  exam: 'M5 2h9l5 5v15H5Zm9 0v5h5M9 12h6m-6 5h4',
  map: 'M15 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm-6 13a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm12 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM11 8l-4 7m6-7 4 7',
  errata: 'M4 3h11v6h5v12H4Zm11 0 5 6M8 12h5m-5 4h7',
  backup: 'M5 4h14v4H5Zm1 4v12h12V8m-9 4h6',
  keys: 'M2 5h20v14H2Zm6 10h8M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01',
  motion: 'M3 7h10m-7 5h4m-7 5h10m0-10a6 6 0 1 1 0 10',
};
export type IconName = keyof typeof paths;
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
