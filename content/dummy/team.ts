export interface TeamMember {
  slug: string;
  name: string;
  role: string;
  batch: number;
  bio: string;
  github?: string;
  linkedin?: string;
  isSample: boolean;
}

export interface ResolvedMember {
  slug: string;
  name: string;
  isSample: boolean;
  member?: TeamMember;
}

export const teamMembers: TeamMember[] = [
  {
    slug: "sample-member",
    name: "Sample Member",
    role: "Placeholder (delete me in M1-TEAM-01)",
    batch: 2026,
    bio: "This is sample content so the Team page has something to show. Replace it with a real member.",
    isSample: true,
  },
];

/** Find a member record by slug, if present. */
export function getMemberBySlug(slug: string): TeamMember | undefined {
  return teamMembers.find((member) => member.slug === slug);
}

/**
 * Resolve an author or contributor slug against `teamMembers`.
 * Returns the matched member profile or a safe fallback so placeholder slugs
 * (such as `your-member-id` in existing digest posts) render cleanly.
 */
export function resolveMember(slug: string): ResolvedMember {
  const member = getMemberBySlug(slug);
  if (!member) {
    return { slug, name: slug, isSample: false };
  }
  return {
    slug: member.slug,
    name: member.name,
    isSample: member.isSample,
    member,
  };
}
