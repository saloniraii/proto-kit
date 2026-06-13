import { INSTANCE_CONFIGS, type PrototypeInstanceId } from '../../instances/config';
import styles from './prototype-launcher.module.css';

const CARD_ORDER: PrototypeInstanceId[] = ['july-september', 'vision', 'engagement'];

export function PrototypeLauncher() {
  const openInstance = (instanceId: PrototypeInstanceId) => {
    const instance = INSTANCE_CONFIGS[instanceId];
    const storageKey = `slack-platform-view:${instance.slack.variant}`;
    const firstVisitKey = `proto-kit:first-visit:${instance.id}`;
    window.sessionStorage.removeItem(storageKey);
    window.sessionStorage.removeItem(firstVisitKey);
    const url = `${window.location.origin}${window.location.pathname}?instance=${instanceId}`;
    window.location.assign(url);
  };

  const openBlockKitCode = () => {
    const url = `${window.location.origin}${window.location.pathname}?instance=july-september&view=block-kit`;
    window.location.assign(url);
  };

  return (
    <div className={styles.root}>
      <div className={styles.content}>
        <h1 className={styles.title}>Engagement Agent Surface Experience</h1>
        <p className={styles.subtitle}>Open a prototype experience in this tab.</p>

        <div className={styles.grid}>
          {CARD_ORDER.map((instanceId) => {
            const instance = INSTANCE_CONFIGS[instanceId];
            return (
              <div
                key={instance.id}
                className={styles.card}
                style={{ animationDelay: `${CARD_ORDER.indexOf(instanceId) * 190}ms` }}
              >
                <span className={styles.cardTitleRow}>
                  <span className={styles.cardTitle}>{instance.name}</span>
                  {instance.badge && <span className={styles.cardBadge}>{instance.badge}</span>}
                </span>
                <span className={styles.cardMeta}>{instance.description}</span>
                <div className={styles.cardLinks}>
                  <button type="button" className={styles.cardCta} onClick={() => openInstance(instance.id)}>
                    Open
                  </button>
                  {instance.id === 'july-september' && (
                    <button type="button" className={styles.cardCtaAlt} onClick={openBlockKitCode}>
                      Block Kit Code
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <footer className={styles.footer}>
          <a
            className={styles.footerLink}
            href="https://www.figma.com/board/WtyPzPBDttd9XhFsgDBUVn/Slack-Alignment-on-JTBD?node-id=0-1&t=TeMu37oZOOiBVioF-1"
            target="_blank"
            rel="noopener noreferrer"
          >
            Slack JTBD Map
          </a>
        </footer>
      </div>
    </div>
  );
}
