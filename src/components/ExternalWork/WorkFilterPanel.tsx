import type { WorkFilterOption, WorkFilters, WorkKind } from '@lib/work-types';

import { kindLabel } from '@lib/work-types';
import clsxm from '@utils/clsxm';

type WorkFilterPanelProps = {
  filters: WorkFilters;
  kinds: WorkFilterOption<WorkKind>[];
  years: WorkFilterOption<number>[];
  onChange: (change: Partial<WorkFilters>) => void;
};

type FilterGroupProps<T> = {
  name: string;
  allLabel: string;
  options: WorkFilterOption<T>[];
  selected: T | null;
  labelFor: (value: T) => string;
  onSelect: (value: T | null) => void;
  /** Lay options out in two columns when there is a sidebar to fill */
  columns?: boolean;
};

const FilterGroup = <T extends string | number>({
  name,
  allLabel,
  options,
  selected,
  labelFor,
  onSelect,
  columns = false,
}: FilterGroupProps<T>) => {
  const headingId = `work-filter-${name.toLowerCase()}`;
  const buttonClass = (active: boolean) =>
    clsxm(
      'flex min-h-9 lg:min-h-8 cursor-pointer items-center justify-between gap-2 border-0 px-2.5 py-1 text-left font-futura text-sm font-bold tabular-nums transition-colors',
      active
        ? 'bg-blue-fill text-on-fill'
        : 'text-riso-blue hover:bg-tint-blue bg-transparent disabled:pointer-events-none disabled:opacity-40'
    );

  return (
    <div role="group" aria-labelledby={headingId}>
      <h2
        id={headingId}
        className="text-ink m-0 mb-2 font-futura text-sm font-bold"
      >
        {name}
      </h2>
      <div
        className={clsxm(
          'flex flex-wrap gap-1 lg:-mx-2.5 lg:gap-0',
          columns ? 'lg:grid lg:grid-cols-2' : 'lg:flex-col lg:flex-nowrap'
        )}
      >
        <button
          type="button"
          aria-pressed={selected === null}
          onClick={() => onSelect(null)}
          className={clsxm(
            buttonClass(selected === null),
            columns && 'lg:col-span-2'
          )}
        >
          {allLabel}
        </button>
        {options.map(({ value, count }) => {
          const active = selected === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              // A selected option stays usable, so it can always be cleared.
              disabled={count === 0 && !active}
              onClick={() => onSelect(active ? null : value)}
              className={buttonClass(active)}
            >
              {labelFor(value)}
              <span className="font-normal">
                <span className="sr-only">, </span>
                {count}
                <span className="sr-only">
                  {count === 1 ? ' entry' : ' entries'}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/** Narrows the work list by type and by year. */
export const WorkFilterPanel: React.FC<WorkFilterPanelProps> = ({
  filters,
  kinds,
  years,
  onChange,
}) => (
  <div className="flex flex-col gap-6">
    <FilterGroup
      name="Type"
      allLabel="All types"
      options={kinds}
      selected={filters.kind}
      labelFor={kindLabel}
      onSelect={(kind) => onChange({ kind })}
    />
    <FilterGroup
      name="Year"
      allLabel="All years"
      options={years}
      selected={filters.year}
      labelFor={String}
      onSelect={(year) => onChange({ year })}
      columns
    />
  </div>
);
