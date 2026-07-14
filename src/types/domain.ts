import type { User as AuthUser } from "@supabase/supabase-js";
import type { TableRow } from "@/types/database.types";

export type Profile = TableRow<"profiles">;
export type Couple = TableRow<"couples">;
export type CoupleMember = TableRow<"couple_members">;
export type DbWeddingCategory = TableRow<"wedding_categories">;
export type DbHouseRoom = TableRow<"house_rooms">;
export type DbInspiration = TableRow<"inspirations">;
export type InspirationFavorite = TableRow<"inspiration_favorites">;
export type Comparison = TableRow<"comparisons">;
export type ComparisonVote = TableRow<"comparison_votes">;
export type DbComment = TableRow<"comments">;
export type DbChoice = TableRow<"choices">;
export type DbTask = TableRow<"tasks">;
export type DbBudgetItem = TableRow<"budget_items">;
export type DbTimelineEvent = TableRow<"timeline_events">;
export type CoupleSettings = TableRow<"couple_settings">;
export type DbActivityLog = TableRow<"activity_logs">;

export interface CurrentCouple {
  user: AuthUser;
  profile: Profile;
  couple: Couple;
  members: CoupleMember[];
  profiles: Profile[];
}

export type ServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };
