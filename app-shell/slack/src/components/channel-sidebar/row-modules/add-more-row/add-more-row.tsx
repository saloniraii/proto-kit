import { memo, useState, useRef, useEffect } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './add-more-row.module.css';

interface MenuItem {
  label: string;
  onClick: () => void;
}

interface AddMoreRowProps {
  label: string;
  menuItems?: MenuItem[];
  onClick?: () => void;
}

export const AddMoreRow = memo(function AddMoreRow({
  label,
  menuItems,
  onClick,
}: AddMoreRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleClick = () => {
    if (menuItems && menuItems.length > 1) {
      setMenuOpen(!menuOpen);
    } else if (menuItems && menuItems.length === 1) {
      menuItems[0].onClick();
    } else {
      onClick?.();
    }
  };

  return (
    <div className={styles.container} ref={menuRef}>
      <div
        className={styles.root}
        onClick={handleClick}
        data-qa="add-more-row"
      >
        <div className={styles.icon}>
          <SvgIcon name="plus" size="16" />
        </div>
        <p className={styles.label}>{label}</p>
      </div>

      {menuOpen && menuItems && menuItems.length > 1 && (
        <div className={styles.menu}>
          {menuItems.map((item) => (
            <div
              key={item.label}
              className={styles.menuItem}
              onClick={() => {
                item.onClick();
                setMenuOpen(false);
              }}
            >
              {item.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
