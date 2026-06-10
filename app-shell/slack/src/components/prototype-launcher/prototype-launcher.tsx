import { INSTANCE_CONFIGS, type PrototypeInstanceId } from '../../instances/config';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './prototype-launcher.module.css';

const CARD_ORDER: PrototypeInstanceId[] = ['july-september', 'vision', 'engagement'];

export function PrototypeLauncher() {
  const openInstance = (instanceId: PrototypeInstanceId) => {
    const url = `${window.location.origin}${window.location.pathname}?instance=${instanceId}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className={styles.root}>
      <div className={styles.content}>
        <h1 className={styles.title}>Engagement Agent Surface Experience</h1>
        <p className={styles.subtitle}>Open a prototype experience in a new window.</p>

        <div className={styles.grid}>
          {CARD_ORDER.map((instanceId) => {
            const instance = INSTANCE_CONFIGS[instanceId];
            return (
              <button
                key={instance.id}
                type="button"
                className={styles.card}
                style={{ animationDelay: `${CARD_ORDER.indexOf(instanceId) * 190}ms` }}
                onClick={() => openInstance(instance.id)}
              >
                <span className={styles.cardTitle}>{instance.name}</span>
                <span className={styles.cardMeta}>
                  Platforms: {instance.enabledPlatforms.join(', ')}
                </span>
                <span className={styles.cardCta}>
                  Open
                  <SvgIcon name="open-in-window" size="16" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
