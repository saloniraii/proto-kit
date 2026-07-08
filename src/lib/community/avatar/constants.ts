export type AvatarSize = 'small' | 'medium' | 'large';

export type AvatarStatus = 'online' | 'away' | 'dnd' | 'offline';

export const AVATAR_SIZE_PX: Record<AvatarSize, number> = {
  small: 24,
  medium: 36,
  large: 48,
};
