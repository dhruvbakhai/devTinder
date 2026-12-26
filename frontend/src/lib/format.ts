// Small helpers that turn user data into text or links for the screen.

// Users without a photo get a free, made-up face from DiceBear (https://www.dicebear.com).
// The same id always gives the same face. "Notionists" art is free to use (CC0).
export function fallbackAvatar(seed: string) {
  return `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=ffd5dc,ffdfbf,c0aede,d1d4f9,b6e3f4`
}

// "25 · Female", leaving out whatever is missing.
export function userSubtitle(user: { age?: number | null; gender?: string | null }) {
  return [user.age, user.gender && user.gender[0].toUpperCase() + user.gender.slice(1)].filter(Boolean).join(' · ')
}
