import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Notification, NotificationType, NotificationPreferences } from '../models/notification.model';
import { User, UserRole } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();

  private mockUser: User = {
    id: '1',
    email: 'john.doe@example.com',
    firstName: 'John',
    lastName: 'Doe',
    role: UserRole.Manager,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  constructor() {
    this.loadMockData();
  }

  private loadMockData(): void {
    const mockNotifications: Notification[] = [
      {
        id: '1',
        title: 'New Task Assigned',
        message: 'You have been assigned to "Design Homepage Layout"',
        type: NotificationType.TaskAssigned,
        isRead: false,
        userId: '1',
        user: this.mockUser,
        relatedEntityId: '1',
        relatedEntityType: 'Task',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
      },
      {
        id: '2',
        title: 'Task Completed',
        message: 'Jane Smith completed "Database Schema Design"',
        type: NotificationType.TaskCompleted,
        isRead: false,
        userId: '1',
        user: this.mockUser,
        relatedEntityId: '3',
        relatedEntityType: 'Task',
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000) // 4 hours ago
      },
      {
        id: '3',
        title: 'Deadline Reminder',
        message: 'Task "Implement User Authentication" is due tomorrow',
        type: NotificationType.DeadlineReminder,
        isRead: true,
        userId: '1',
        user: this.mockUser,
        relatedEntityId: '2',
        relatedEntityType: 'Task',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
      },
      {
        id: '4',
        title: 'New Comment',
        message: 'Mike Johnson commented on "Design Homepage Layout"',
        type: NotificationType.CommentAdded,
        isRead: true,
        userId: '1',
        user: this.mockUser,
        relatedEntityId: '1',
        relatedEntityType: 'Task',
        createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000) // 2 days ago
      }
    ];

    this.notificationsSubject.next(mockNotifications);
  }

  getNotifications(): Observable<Notification[]> {
    return this.notifications$;
  }

  getUnreadCount(): Observable<number> {
    const notifications = this.notificationsSubject.value;
    const unreadCount = notifications.filter(n => !n.isRead).length;
    return of(unreadCount);
  }

  markAsRead(id: string): Observable<boolean> {
    const notifications = this.notificationsSubject.value;
    const index = notifications.findIndex(n => n.id === id);
    
    if (index !== -1) {
      notifications[index].isRead = true;
      this.notificationsSubject.next([...notifications]);
      return of(true);
    }
    
    return of(false);
  }

  markAllAsRead(): Observable<boolean> {
    const notifications = this.notificationsSubject.value;
    const updatedNotifications = notifications.map(n => ({ ...n, isRead: true }));
    this.notificationsSubject.next(updatedNotifications);
    return of(true);
  }

  deleteNotification(id: string): Observable<boolean> {
    const notifications = this.notificationsSubject.value;
    const filteredNotifications = notifications.filter(n => n.id !== id);
    this.notificationsSubject.next(filteredNotifications);
    return of(true);
  }

  createNotification(notification: Partial<Notification>): Observable<Notification> {
    const newNotification: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      title: notification.title || '',
      message: notification.message || '',
      type: notification.type || NotificationType.TaskUpdated,
      isRead: false,
      userId: notification.userId || '1',
      user: this.mockUser,
      relatedEntityId: notification.relatedEntityId,
      relatedEntityType: notification.relatedEntityType,
      createdAt: new Date()
    };

    const currentNotifications = this.notificationsSubject.value;
    this.notificationsSubject.next([newNotification, ...currentNotifications]);

    return of(newNotification);
  }
}