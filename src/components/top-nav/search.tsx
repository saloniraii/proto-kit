import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';

interface SearchProps {
  teamName?: string;
}

export function Search({ teamName = 'Acme Inc' }: SearchProps) {
  return (
    <div className="p-top_nav__search__container">
      <div className="p-top_nav__search" data-qa="top_nav_search">
        <div className="p-top_nav__search__icon">
          <SvgIcon name="search" size="16" />
        </div>
        <span className="p-top_nav__search__text">Search {teamName}</span>
      </div>
    </div>
  );
}
