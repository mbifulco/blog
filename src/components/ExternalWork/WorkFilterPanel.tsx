import type { WorkFilterOption, WorkFilters, WorkKind } from '@lib/work-types';
import { X } from 'lucide-react';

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
  clearLabel: string;
  options: WorkFilterOption<T>[];
  selected: T | null;
  labelFor: (value: T) => string;
  onSelect: (value: T | null) => void;
  /** Lay options out in two columns when there is a sidebar to fill */
  columns?: boolean;
};

const FilterGroup = <T extends string | number>({
  name,
  clearLabel,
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
      <div className="mb-1 flex h-8 items-center gap-1">
        <h2
          id={headingId}
          className="text-ink m-0 font-futura text-sm font-bold"
        >
          {name}
        </h2>
        {selected !== null && (
          <button
            type="button"
            aria-label={clearLabel}
            title={clearLabel}
            onClick={(event) => {
              // This button goes away, so hand focus to the option it clears.
              event.currentTarget
                .closest('[role="group"]')
                ?.querySelector<HTMLElement>('[aria-pressed="true"]')
                ?.focus();
              onSelect(null);
            }}
            className="text-riso-blue hover:bg-tint-blue hover:text-riso-pink flex size-8 cursor-pointer items-center justify-center border-0 bg-transparent p-0 transition-colors"
          >
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>
      <div
        className={clsxm(
          '-mx-2.5 flex flex-wrap gap-1 lg:gap-0',
          columns ? 'lg:grid lg:grid-cols-2' : 'lg:flex-col lg:flex-nowrap'
        )}
      >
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
      clearLabel="Clear type filter"
      options={kinds}
      selected={filters.kind}
      labelFor={kindLabel}
      onSelect={(kind) => onChange({ kind })}
    />
    <FilterGroup
      name="Year"
      clearLabel="Clear year filter"
      options={years}
      selected={filters.year}
      labelFor={String}
      onSelect={(year) => onChange({ year })}
      columns
    />
  </div>
);
