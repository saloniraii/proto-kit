import classNames from 'classnames';

interface TabLabelProps {
  label: string;
  isActive?: boolean;
  shouldHideInactiveLabels?: boolean;
}

export function TabLabel({ label, isActive = false, shouldHideInactiveLabels = false }: TabLabelProps) {
  return (
    <div
      className={classNames('p-tab_rail__button__label', {
        'p-tab_rail__button__label--active': isActive && shouldHideInactiveLabels,
        'p-tab_rail__button__label--inactive': !isActive && shouldHideInactiveLabels,
      })}
    >
      {label}
    </div>
  );
}
