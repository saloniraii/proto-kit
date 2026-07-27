export const TagStyle = {
  Informative: 'informative',
  InverseInformative: 'inverseInformative',
  Gray: 'gray',
  Horchata: 'horchata',
  Honeycomb: 'honeycomb',
  Flamingo: 'flamingo',
  Aubergine: 'aubergine',
  Indigo: 'indigo',
  Lagoon: 'lagoon',
  Jade: 'jade',
  Grass: 'grass',
  Themed: 'themed',
  Aquarium: 'aquarium',
  Cilantro: 'cilantro',
  Sunflower: 'sunflower',
  Campfire: 'campfire',
} as const;
export type TagStyle = (typeof TagStyle)[keyof typeof TagStyle];

export interface TagProps {
  children: React.ReactNode;
  style?: TagStyle;
  isMicro?: boolean;
  className?: string;
}
