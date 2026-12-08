import type { AvatarCategory, AvatarPreset } from '../utils/commentsLogic';

export const AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: 'man-simple',
    category: 'male-developer',
    label: 'Man · Simple',
    src: '/avatars/man-simple.jpg',
  },
  {
    id: 'man-dev',
    category: 'male-developer',
    label: 'Man · Developer',
    src: '/avatars/man-dev.jpg',
  },
  {
    id: 'woman-simple',
    category: 'female-developer',
    label: 'Woman · Simple',
    src: '/avatars/woman-simple.jpg',
  },
  {
    id: 'woman-dev',
    category: 'female-developer',
    label: 'Woman · Developer',
    src: '/avatars/woman-dev.jpg',
  },
  {
    id: 'unknown',
    category: 'incognito',
    label: 'Unknown',
    src: '/avatars/unknown.jpg',
  },
];

export function getAvatarsByCategory(category: AvatarCategory): AvatarPreset[] {
  return AVATAR_PRESETS.filter((preset) => preset.category === category);
}

export function getDefaultAvatarForCategory(category: AvatarCategory): AvatarPreset {
  return getAvatarsByCategory(category)[0] ?? AVATAR_PRESETS[0];
}

export function resolveCommentAvatarSrc(
  avatarId: string,
  avatarCategory: AvatarCategory
): string {
  const byId = AVATAR_PRESETS.find((preset) => preset.id === avatarId);
  if (byId) return byId.src;
  return getDefaultAvatarForCategory(avatarCategory).src;
}
