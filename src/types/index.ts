import type {
  User,
  Team,
  Project,
  Photo,
  Tag,
  Comment,
  Checklist,
  ChecklistItem,
} from "@prisma/client";

export type { User, Team, Project, Photo, Tag, Comment, Checklist, ChecklistItem };

export interface ProjectWithDetails extends Project {
  photos: Photo[];
  tags: { tag: Tag }[];
  _count: { photos: number; comments: number };
}

export interface PhotoWithDetails extends Photo {
  user: Pick<User, "id" | "name" | "avatarUrl">;
  tags: { tag: Tag }[];
  comments: (Comment & { user: Pick<User, "id" | "name" | "avatarUrl"> })[];
  project: Pick<Project, "id" | "name">;
}

export interface FeedItem {
  id: string;
  type: "photo" | "comment";
  photo?: PhotoWithDetails;
  comment?: Comment & { user: Pick<User, "id" | "name" | "avatarUrl"> };
  project: Pick<Project, "id" | "name">;
  createdAt: string;
}
