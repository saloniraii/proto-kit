import React from "react"
import { NavLink, useLocation } from "react-router-dom"
import SpiffLogo from "shared/icons/brands/spiff.svg?react"
import SearchIcon from "shared/icons/basic/search.svg?react"
import BellIcon from "shared/icons/notifications/bell.svg?react"
import RefreshIcon from "shared/icons/arrows/refresh-cw.svg?react"
import QuestionIcon from "shared/icons/notifications/question-circle.svg?react"
import CaretDown from "shared/icons/arrows/caret-down.svg?react"
import SendIcon from "shared/icons/basic/send.svg?react"
import {
  availableCompanies,
  currentCompany,
  currentUser,
  notificationsCount,
  topNav,
} from "src/mock/data"
import styles from "./MainHeaderTopBar.module.scss"

export const MainHeaderTopBar = () => {
  const { pathname } = useLocation()
  const active = topNav.find((n) => pathname.startsWith(n.path)) ?? topNav[0]

  return (
    <header className={styles.topBar}>
      <div className={styles.leftCluster}>
        <NavLink to="/" className={styles.logo} aria-label="Spiff">
          <SpiffLogo />
        </NavLink>
        <nav className={styles.nav} aria-label="Primary">
          {topNav.map((item) => (
            <NavLink
              key={item.key}
              to={item.path}
              className={styles.navLink}
              activeClassName={styles.navLinkActive}
              isActive={() => item.key === active.key}
            >
              {item.label}
              {item.hasDropdown && <CaretDown className={styles.navCaret} />}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className={styles.rightCluster}>
        <label className={styles.companySelector}>
          <select defaultValue={currentCompany.id}>
            {availableCompanies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <CaretDown className={styles.selectCaret} />
        </label>

        <button type="button" className={styles.designerButton}>
          <SendIcon className={styles.designerPlay} />
          <span>DESIGNER</span>
        </button>

        <div className={styles.iconGroup}>
          <button type="button" className={styles.iconButton} aria-label="Help">
            <QuestionIcon />
          </button>
          <button type="button" className={styles.iconButton} aria-label="Refresh">
            <RefreshIcon />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label={`Notifications (${notificationsCount})`}
          >
            <BellIcon />
            {notificationsCount > 0 && <span className={styles.badge} />}
          </button>
          <button type="button" className={styles.iconButton} aria-label="Search">
            <SearchIcon />
          </button>
        </div>

        <div
          className={styles.avatar}
          style={{ backgroundColor: currentUser.avatarColor }}
          aria-label={`${currentUser.firstName} ${currentUser.lastName}`}
        >
          {currentUser.avatarInitials}
        </div>
      </div>
    </header>
  )
}
