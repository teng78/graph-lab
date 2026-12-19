import { navigate } from './Router';
import { useProgress } from '../store/progress';
import './switch.css';

export function CourseSwitch({ algebra = false }: { algebra?: boolean }) {
  return (
    <select
      className="course-switch"
      aria-label="切换课程"
      value={algebra ? 'algebra' : 'graph'}
      onChange={async (e) => {
        if (e.target.value === 'algebra') {
          const { loadRecords, useTJ } = await import('../algebra/store');
          await loadRecords();
          const { last, anchor } = useTJ.getState().data;
          navigate(last ? 'algebra/' + last : 'algebra', anchor);
        } else {
          await useProgress.getState().hydrate();
          const { lastSection, lastAnchor } = useProgress.getState();
          navigate(lastSection || 'sec-2-2', lastAnchor);
        }
      }}
    >
      <option value="graph">图论与算法</option>
      <option value="algebra">抽象代数</option>
    </select>
  );
}
