import { SLASH_COMMANDS } from '@data/slash-commands'
import styles from './slash-menu.module.css'

interface Props {
  onPick: (command: string) => void
}

export function SlashMenu({ onPick }: Props) {
  return (
    <div className={styles.root} role="listbox" aria-label="Slash commands">
      <div className={styles.header}>Commands</div>
      {SLASH_COMMANDS.map((cmd) => (
        <button
          key={cmd.name}
          type="button"
          className={styles.item}
          onClick={() => onPick(cmd.name)}
          role="option"
        >
          <span className={styles.name}>{cmd.name}</span>
          <span className={styles.desc}>{cmd.description}</span>
        </button>
      ))}
    </div>
  )
}
