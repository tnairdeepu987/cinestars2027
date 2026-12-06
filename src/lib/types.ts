export type Ticket = {
  id: string;
  ticketno: string;
  email: string;
  adult: number;
  children: number;
  kids: number;
  veg: number;
  non: number;
  checkedin: boolean;
  checked_in_at: string | null;
  created_at: string;
};

export type DanceTeam = {
  id: string;
  team_name: string;
  team_photo: string | null;
  is_active: boolean;
  created_at: string;
};

export type Vote = {
  id: string;
  email: string;
  team_id: string;
  voted_at: string;
};

export type TeamVoteCount = {
  team_id: string;
  team_name: string;
  team_photo: string | null;
  is_active: boolean;
  vote_count: number;
};

export type EventSettings = {
  id: number;
  voting_open: boolean;
  updated_at: string;
};

export type Profile = {
  id: string;
  email: string;
  role: "admin" | "staff";
  created_at: string;
};
