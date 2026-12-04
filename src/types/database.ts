export type MemberRole = 'owner' | 'member';

export type Family = {
  id: string;
  name: string;
  invite_code: string;
  created_at: string;
};

export type Member = {
  id: string;
  family_id: string;
  user_id: string;
  role: MemberRole;
  joined_at: string;
  email?: string | null;
};
