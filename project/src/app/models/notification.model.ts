import { User } from './user.model';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  userId: string;
  user: User;
  relatedEntityId?: string;
  relatedEntityType?: string;
  createdAt: Date;
}

export enum NotificationType {
  TaskAssigned = 'TaskAssigned',
  TaskUpdated = 'TaskUpdated',
  TaskCompleted = 'TaskCompleted',
  TaskOverdue = 'TaskOverdue',
  ProjectUpdated = 'ProjectUpdated',
  CommentAdded = 'CommentAdded',
  DeadlineReminder = 'DeadlineReminder'
}

export interface NotificationPreferences {
  id: string;
  userId: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  taskAssignments: boolean;
  taskUpdates: boolean;
  projectUpdates: boolean;
  deadlineReminders: boolean;
  comments: boolean;
}