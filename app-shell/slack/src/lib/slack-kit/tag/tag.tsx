import classNames from 'classnames';
import styles from './_common.tag.module.css';
import { TagStyle, type TagProps } from './types';

const styleClassMap: Record<TagStyle, string> = {
  [TagStyle.Informative]: styles.informative,
  [TagStyle.InverseInformative]: styles.inverseInformative,
  [TagStyle.Gray]: styles.gray,
  [TagStyle.Horchata]: styles.horchata,
  [TagStyle.Honeycomb]: styles.honeycomb,
  [TagStyle.Flamingo]: styles.flamingo,
  [TagStyle.Aubergine]: styles.aubergine,
  [TagStyle.Indigo]: styles.indigo,
  [TagStyle.Lagoon]: styles.lagoon,
  [TagStyle.Jade]: styles.jade,
  [TagStyle.Grass]: styles.grass,
  [TagStyle.Themed]: styles.themed,
  [TagStyle.Aquarium]: styles.aquarium,
  [TagStyle.Cilantro]: styles.cilantro,
  [TagStyle.Sunflower]: styles.sunflower,
  [TagStyle.Campfire]: styles.campfire,
};

export function Tag({
  children,
  style = TagStyle.Informative,
  isMicro = false,
  className,
}: TagProps) {
  return (
    <span
      className={classNames(
        styles.tag,
        styleClassMap[style],
        { [styles.micro]: isMicro },
        className,
      )}
      data-qa="tag"
    >
      {children}
    </span>
  );
}
