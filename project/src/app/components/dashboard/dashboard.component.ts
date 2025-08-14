import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ProjectService } from '../../services/project.service';
import { TaskService } from '../../services/task.service';
import { NotificationService } from '../../services/notification.service';
import { User } from '../../models/user.model';
import { Project, Task, TaskStatus } from '../../models/project.model';
import { Notification } from '../../models/notification.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <!-- Header -->
      <header class="dashboard-header">
        <div class="header-content">
          <div class="header-left">
            <h1><i class="fas fa-tasks"></i> ProjectHub</h1>
            <p>Welcome back, {{ currentUser?.firstName }}!</p>
          </div>
          <div class="header-right">
            <div class="notification-bell" (click)="toggleNotifications()">
              <i class="fas fa-bell"></i>
              <span *ngIf="unreadCount > 0" class="notification-badge">{{ unreadCount }}</span>
            </div>
            <div class="user-menu">
              <img [src]="currentUser?.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'" 
                   [alt]="currentUser?.firstName" class="user-avatar">
              <div class="user-info">
                <span class="user-name">{{ currentUser?.firstName }} {{ currentUser?.lastName }}</span>
                <span class="user-role">{{ currentUser?.role }}</span>
              </div>
              <button (click)="logout()" class="btn btn-secondary">
                <i class="fas fa-sign-out-alt"></i> Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <!-- Notifications Panel -->
      <div *ngIf="showNotifications" class="notifications-panel slide-in-left">
        <div class="notifications-header">
          <h3>Notifications</h3>
          <button (click)="markAllAsRead()" class="btn btn-sm">Mark all as read</button>
        </div>
        <div class="notifications-list">
          <div *ngFor="let notification of notifications" 
               class="notification-item" 
               [class.unread]="!notification.isRead"
               (click)="markAsRead(notification.id)">
            <div class="notification-icon">
              <i [class]="getNotificationIcon(notification.type)"></i>
            </div>
            <div class="notification-content">
              <h4>{{ notification.title }}</h4>
              <p>{{ notification.message }}</p>
              <span class="notification-time">{{ getTimeAgo(notification.createdAt) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <main class="dashboard-main">
        <!-- Stats Cards -->
        <section class="stats-section">
          <div class="stats-grid">
            <div class="stat-card fade-in">
              <div class="stat-icon projects">
                <i class="fas fa-folder"></i>
              </div>
              <div class="stat-content">
                <h3>{{ projectStats.total }}</h3>
                <p>Total Projects</p>
                <span class="stat-change positive">+{{ projectStats.active }} active</span>
              </div>
            </div>
            
            <div class="stat-card fade-in">
              <div class="stat-icon tasks">
                <i class="fas fa-tasks"></i>
              </div>
              <div class="stat-content">
                <h3>{{ taskStats.total }}</h3>
                <p>Total Tasks</p>
                <span class="stat-change positive">+{{ taskStats.inProgress }} in progress</span>
              </div>
            </div>
            
            <div class="stat-card fade-in">
              <div class="stat-icon completed">
                <i class="fas fa-check-circle"></i>
              </div>
              <div class="stat-content">
                <h3>{{ taskStats.completed }}</h3>
                <p>Completed Tasks</p>
                <span class="stat-change positive">{{ getCompletionRate() }}% completion rate</span>
              </div>
            </div>
            
            <div class="stat-card fade-in">
              <div class="stat-icon overdue">
                <i class="fas fa-exclamation-triangle"></i>
              </div>
              <div class="stat-content">
                <h3>{{ taskStats.overdue }}</h3>
                <p>Overdue Tasks</p>
                <span class="stat-change negative" *ngIf="taskStats.overdue > 0">Needs attention</span>
                <span class="stat-change positive" *ngIf="taskStats.overdue === 0">All on track</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Quick Actions -->
        <section class="quick-actions-section">
          <h2>Quick Actions</h2>
          <div class="quick-actions-grid">
            <button class="action-card" (click)="navigateToProjects()">
              <i class="fas fa-plus-circle"></i>
              <span>Create Project</span>
            </button>
            <button class="action-card" (click)="navigateToTasks()">
              <i class="fas fa-plus"></i>
              <span>Add Task</span>
            </button>
            <button class="action-card" (click)="navigateToTeam()">
              <i class="fas fa-users"></i>
              <span>Manage Team</span>
            </button>
            <button class="action-card" (click)="navigateToReports()">
              <i class="fas fa-chart-bar"></i>
              <span>View Reports</span>
            </button>
          </div>
        </section>

        <!-- Recent Projects -->
        <section class="recent-projects-section">
          <div class="section-header">
            <h2>Recent Projects</h2>
            <button class="btn btn-primary" (click)="navigateToProjects()">
              View All <i class="fas fa-arrow-right"></i>
            </button>
          </div>
          <div class="projects-grid">
            <div *ngFor="let project of recentProjects" class="project-card fade-in">
              <div class="project-header">
                <h3>{{ project.name }}</h3>
                <span class="status-badge" [class]="'status-' + project.status.toLowerCase()">
                  {{ project.status }}
                </span>
              </div>
              <p class="project-description">{{ project.description }}</p>
              <div class="project-progress">
                <div class="progress-bar">
                  <div class="progress-fill" [style.width.%]="project.progress"></div>
                </div>
                <span class="progress-text">{{ project.progress }}%</span>
              </div>
              <div class="project-meta">
                <div class="project-team">
                  <img *ngFor="let member of project.members.slice(0, 3)" 
                       [src]="member.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'" 
                       [alt]="member.firstName" 
                       class="team-avatar">
                  <span *ngIf="project.members.length > 3" class="team-count">
                    +{{ project.members.length - 3 }}
                  </span>
                </div>
                <span class="project-due-date">
                  <i class="fas fa-calendar"></i>
                  {{ formatDate(project.endDate) }}
                </span>
              </div>
            </div>
          </div>
        </section>

        <!-- Recent Tasks -->
        <section class="recent-tasks-section">
          <div class="section-header">
            <h2>My Recent Tasks</h2>
            <button class="btn btn-primary" (click)="navigateToTasks()">
              View All <i class="fas fa-arrow-right"></i>
            </button>
          </div>
          <div class="tasks-list">
            <div *ngFor="let task of recentTasks" class="task-item fade-in">
              <div class="task-checkbox">
                <input type="checkbox" [checked]="task.status === 'Completed'" (change)="toggleTaskStatus(task)">
              </div>
              <div class="task-content">
                <h4 [class.completed]="task.status === 'Completed'">{{ task.title }}</h4>
                <p>{{ task.description }}</p>
                <div class="task-meta">
                  <span class="priority-badge" [class]="'priority-' + task.priority.toLowerCase()">
                    {{ task.priority }}
                  </span>
                  <span class="task-due-date">
                    <i class="fas fa-clock"></i>
                    {{ formatDate(task.dueDate) }}
                  </span>
                  <span *ngIf="task.assignee" class="task-assignee">
                    <img [src]="task.assignee.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'" 
                         [alt]="task.assignee.firstName" 
                         class="assignee-avatar">
                    {{ task.assignee.firstName }} {{ task.assignee.lastName }}
                  </span>
                </div>
              </div>
              <div class="task-actions">
                <button class="btn-icon" (click)="editTask(task)">
                  <i class="fas fa-edit"></i>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: #f8fafc;
    }

    .dashboard-header {
      background: white;
      border-bottom: 1px solid #e2e8f0;
      padding: 16px 24px;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header-left h1 {
      color: #1a202c;
      font-size: 24px;
      font-weight: 700;
      margin-bottom: 4px;
    }

    .header-left h1 i {
      color: #667eea;
      margin-right: 8px;
    }

    .header-left p {
      color: #718096;
      margin: 0;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 24px;
    }

    .notification-bell {
      position: relative;
      cursor: pointer;
      padding: 8px;
      border-radius: 8px;
      transition: background-color 0.3s ease;
    }

    .notification-bell:hover {
      background: #f7fafc;
    }

    .notification-bell i {
      font-size: 20px;
      color: #4a5568;
    }

    .notification-badge {
      position: absolute;
      top: 0;
      right: 0;
      background: #e53e3e;
      color: white;
      border-radius: 50%;
      width: 20px;
      height: 20px;
      font-size: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .user-menu {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      object-fit: cover;
    }

    .user-info {
      display: flex;
      flex-direction: column;
    }

    .user-name {
      font-weight: 600;
      color: #2d3748;
    }

    .user-role {
      font-size: 12px;
      color: #718096;
    }

    .notifications-panel {
      position: fixed;
      top: 80px;
      right: 24px;
      width: 350px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
      z-index: 1000;
      max-height: 500px;
      overflow: hidden;
    }

    .notifications-header {
      padding: 16px 20px;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .notifications-header h3 {
      margin: 0;
      color: #2d3748;
    }

    .notifications-list {
      max-height: 400px;
      overflow-y: auto;
    }

    .notification-item {
      padding: 16px 20px;
      border-bottom: 1px solid #f7fafc;
      display: flex;
      gap: 12px;
      cursor: pointer;
      transition: background-color 0.3s ease;
    }

    .notification-item:hover {
      background: #f7fafc;
    }

    .notification-item.unread {
      background: #edf2f7;
      border-left: 4px solid #667eea;
    }

    .notification-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #667eea;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      flex-shrink: 0;
    }

    .notification-content h4 {
      margin: 0 0 4px 0;
      font-size: 14px;
      font-weight: 600;
      color: #2d3748;
    }

    .notification-content p {
      margin: 0 0 8px 0;
      font-size: 13px;
      color: #4a5568;
    }

    .notification-time {
      font-size: 12px;
      color: #718096;
    }

    .dashboard-main {
      max-width: 1200px;
      margin: 0 auto;
      padding: 24px;
    }

    .stats-section {
      margin-bottom: 32px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: white;
    }

    .stat-icon.projects { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
    .stat-icon.tasks { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
    .stat-icon.completed { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
    .stat-icon.overdue { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }

    .stat-content h3 {
      font-size: 28px;
      font-weight: 700;
      color: #2d3748;
      margin: 0 0 4px 0;
    }

    .stat-content p {
      color: #718096;
      margin: 0 0 8px 0;
    }

    .stat-change {
      font-size: 12px;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: 4px;
    }

    .stat-change.positive {
      background: #c6f6d5;
      color: #22543d;
    }

    .stat-change.negative {
      background: #fed7d7;
      color: #742a2a;
    }

    .quick-actions-section {
      margin-bottom: 32px;
    }

    .quick-actions-section h2 {
      color: #2d3748;
      margin-bottom: 16px;
    }

    .quick-actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .action-card {
      background: white;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .action-card:hover {
      border-color: #667eea;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
    }

    .action-card i {
      font-size: 32px;
      color: #667eea;
    }

    .action-card span {
      font-weight: 600;
      color: #2d3748;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .section-header h2 {
      color: #2d3748;
      margin: 0;
    }

    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }

    .project-card {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
    }

    .project-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .project-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }

    .project-header h3 {
      color: #2d3748;
      margin: 0;
      font-size: 18px;
    }

    .project-description {
      color: #718096;
      margin-bottom: 16px;
      font-size: 14px;
    }

    .project-progress {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }

    .progress-bar {
      flex: 1;
      height: 8px;
      background: #e2e8f0;
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      transition: width 0.3s ease;
    }

    .progress-text {
      font-size: 12px;
      font-weight: 600;
      color: #4a5568;
    }

    .project-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .project-team {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .team-avatar {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 2px solid white;
      object-fit: cover;
    }

    .team-count {
      font-size: 12px;
      color: #718096;
      margin-left: 4px;
    }

    .project-due-date {
      font-size: 12px;
      color: #718096;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .tasks-list {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .task-item {
      padding: 16px 20px;
      border-bottom: 1px solid #f7fafc;
      display: flex;
      align-items: center;
      gap: 16px;
      transition: background-color 0.3s ease;
    }

    .task-item:hover {
      background: #f7fafc;
    }

    .task-item:last-child {
      border-bottom: none;
    }

    .task-checkbox input {
      width: 18px;
      height: 18px;
      cursor: pointer;
    }

    .task-content {
      flex: 1;
    }

    .task-content h4 {
      margin: 0 0 4px 0;
      color: #2d3748;
      font-size: 16px;
    }

    .task-content h4.completed {
      text-decoration: line-through;
      color: #718096;
    }

    .task-content p {
      margin: 0 0 8px 0;
      color: #718096;
      font-size: 14px;
    }

    .task-meta {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .task-due-date {
      font-size: 12px;
      color: #718096;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .task-assignee {
      font-size: 12px;
      color: #718096;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .assignee-avatar {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      object-fit: cover;
    }

    .task-actions {
      display: flex;
      gap: 8px;
    }

    .btn-icon {
      background: none;
      border: none;
      padding: 8px;
      border-radius: 6px;
      cursor: pointer;
      color: #718096;
      transition: all 0.3s ease;
    }

    .btn-icon:hover {
      background: #f7fafc;
      color: #4a5568;
    }

    @media (max-width: 768px) {
      .dashboard-main {
        padding: 16px;
      }

      .header-content {
        flex-direction: column;
        gap: 16px;
        align-items: flex-start;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .quick-actions-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .projects-grid {
        grid-template-columns: 1fr;
      }

      .notifications-panel {
        right: 16px;
        width: calc(100vw - 32px);
        max-width: 350px;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  recentProjects: Project[] = [];
  recentTasks: Task[] = [];
  notifications: Notification[] = [];
  unreadCount = 0;
  showNotifications = false;
  
  projectStats = { total: 0, active: 0, completed: 0, overdue: 0 };
  taskStats = { total: 0, todo: 0, inProgress: 0, completed: 0, overdue: 0 };

  constructor(
    private authService: AuthService,
    private projectService: ProjectService,
    private taskService: TaskService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    // Load projects
    this.projectService.getProjects().subscribe(projects => {
      this.recentProjects = projects.slice(0, 3);
    });

    // Load tasks
    this.taskService.getTasks().subscribe(tasks => {
      this.recentTasks = tasks.slice(0, 5);
    });

    // Load notifications
    this.notificationService.getNotifications().subscribe(notifications => {
      this.notifications = notifications.slice(0, 10);
    });

    this.notificationService.getUnreadCount().subscribe(count => {
      this.unreadCount = count;
    });

    // Load stats
    this.projectService.getProjectStats().subscribe(stats => {
      this.projectStats = stats;
    });

    this.taskService.getTaskStats().subscribe(stats => {
      this.taskStats = stats;
    });
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
  }

  markAsRead(id: string): void {
    this.notificationService.markAsRead(id).subscribe(() => {
      this.loadDashboardData();
    });
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead().subscribe(() => {
      this.loadDashboardData();
    });
  }

  getNotificationIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'TaskAssigned': 'fas fa-user-plus',
      'TaskCompleted': 'fas fa-check-circle',
      'TaskUpdated': 'fas fa-edit',
      'DeadlineReminder': 'fas fa-clock',
      'CommentAdded': 'fas fa-comment',
      'ProjectUpdated': 'fas fa-folder'
    };
    return icons[type] || 'fas fa-bell';
  }

  getTimeAgo(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return 'Just now';
  }

  getCompletionRate(): number {
    if (this.taskStats.total === 0) return 0;
    return Math.round((this.taskStats.completed / this.taskStats.total) * 100);
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  }

  toggleTaskStatus(task: Task): void {
    const newStatus = task.status === TaskStatus.Completed ? TaskStatus.Todo : TaskStatus.Completed;
    this.taskService.updateTask(task.id, { status: newStatus }).subscribe(() => {
      this.loadDashboardData();
    });
  }

  editTask(task: Task): void {
    // Navigate to task edit page
    this.router.navigate(['/tasks', task.id]);
  }

  navigateToProjects(): void {
    this.router.navigate(['/projects']);
  }

  navigateToTasks(): void {
    this.router.navigate(['/tasks']);
  }

  navigateToTeam(): void {
    this.router.navigate(['/team']);
  }

  navigateToReports(): void {
    this.router.navigate(['/reports']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}