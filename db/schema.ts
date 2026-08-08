import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const surveyResponses = sqliteTable("survey_responses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  responseId: text("response_id").notNull().unique(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  ageRange: text("age_range").notNull(),
  relationshipStatus: text("relationship_status").notNull(),
  parentStatus: text("parent_status").notNull(),
  attendance: text("attendance").notNull(),
  answersJson: text("answers_json").notNull(),
});
