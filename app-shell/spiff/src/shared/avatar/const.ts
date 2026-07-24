// Vite 5: use import.meta.glob with eager and return URL strings
export const teamAvatars: string[] = Object.values(
  import.meta.glob("src/images/avatars/teams/*.jpg", {
    eager: true,
    query: "?url",
    import: "default",
  }) as Record<string, string>,
)
