import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TaskService } from '../../services/task.service';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../services/auth.service';
import { Task, TaskStatus, Priority } from '../../models/project.model';
import { Project } from '../../models/project.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tasks-container">
      <!-- Header -->
      <header class="tasks-header">
        <div class="header-content">
          <div class="header-left">
            <button class="back-btn" (click)="goBack()">
              <i class="fas fa-arrow-left"></i>
            </button>
            <div>
              <h1><i class="fas fa-tasks"></i> Tasks</h1>
              <p>Manage and track your tasks</p>
            </div>
          </div>
          <div class="header-actions">
            <button class="btn btn-primary" (click)="openCreateModal()">
              <i class="fas fa-plus"></i> New Task
            </button>
          </div>
        </div>
      </header>

      <!-- Filters -->
      <div class="filters-section">
        <div class="filters-content">
          <div class="filter-group">
            <label>Status:</label>
            <select [(ngModel)]="selectedStatus" (change)="applyFilters()" class="filter-select">
              <option value="">All Status</option>
              <option value="Todo">To Do</option>
              <option value="InProgress">In Progress</option>
              <option value="Review">Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Priority:</label>
            <select [(ngModel)]="selectedPriority" (change)="applyFilters()" class="filter-select">
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Project:</label>
            <select [(ngModel)]="selectedProject" (change)="applyFilters()" class="filter-select">
              <option value="">All Projects</option>
              <option *ngFor="let project of projects" [value]="project.id">{{ project.name }}</option>
            </select>
          </div>
          <div class="search-group">
            <i class="fas fa-search"></i>
            <input type="text" 
                   [(ngModel)]="searchTerm" 
                   (input)="applyFilters()" 
                   placeholder="Search tasks..."
                   class="search-input">
          </div>
        </div>
      </div>

      <!-- View Toggle -->
      <div class="view-toggle-section">
        <div class="view-toggle-content">
          <div class="view-toggle">
            <button [class.active]="viewMode === 'list'" (click)="setViewMode('list')" class="toggle-btn">
              <i class="fas fa-list"></i> List
            </button>
            <button [class.active]="viewMode === 'board'" (click)="setViewMode('board')" class="toggle-btn">
              <i class="fas fa-columns"></i> Board
            </button>
          </div>
        </div>
      </div>

      <!-- Tasks Content -->
      <div class="tasks-content">
        <!-- List View -->
        <div *ngIf="viewMode === 'list'" class="tasks-list-view">
          <div class="tasks-table">
            <div class="table-header">
              <div class="col-checkbox"></div>
              <div class="col-task">Task</div>
              <div class="col-status">Status</div>
              <div class="col-priority">Priority</div>
              <div class="col-assignee">Assignee</div>
              <div class="col-due-date">Due Date</div>
              <div class="col-actions">Actions</div>
            </div>
            
            <div *ngFor="let task of filteredTasks" class="table-row fade-in">
              <div class="col-checkbox">
                <input type="checkbox" 
                       [checked]="task.status === 'Completed'" 
                       (change)="toggleTaskStatus(task)">
              </div>
              <div class="col-task">
                <h4 [class.completed]="task.status === 'Completed'">{{ task.title }}</h4>
                <p>{{ task.description }}</p>
              </div>
              <div class="col-status">
                <span class="status-badge" [class]="'status-' + task.status.toLowerCase()">
                  {{ getStatusLabel(task.status) }}
                </span>
              </div>
              <div class="col-priority">
                <span class="priority-badge" [class]="'priority-' + task.priority.toLowerCase()">
                  {{ task.priority }}
                </span>
              </div>
              <div class="col-assignee">
                <div *ngIf="task.assignee" class="assignee-info">
                  <img [src]="task.assignee.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'" 
                       [alt]="task.assignee.firstName" 
                       class="assignee-avatar">
                  <span>{{ task.assignee.firstName }} {{ task.assignee.lastName }}</span>
                </div>
                <span *ngIf="!task.assignee" class="unassigned">Unassigned</span>
              </div>
              <div class="col-due-date">
                <span [class.overdue]="isOverdue(task)">
                  {{ formatDate(task.dueDate) }}
                </span>
              </div>
              <div class="col-actions">
                <button class="btn-icon" (click)="editTask(task)">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon danger" (click)="deleteTask(task)">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Board View -->
        <div *ngIf="viewMode === 'board'" class="tasks-board-view">
          <div class="board-columns">
            <div *ngFor="let status of taskStatuses" class="board-column">
              <div class="column-header">
                <h3>{{ getStatusLabel(status) }}</h3>
                <span class="task-count">{{ getTasksByStatus(status).length }}</span>
              </div>
              <div class="column-content">
                <div *ngFor="let task of getTasksByStatus(status)" class="task-card fade-in">
                  <div class="task-card-header">
                    <h4>{{ task.title }}</h4>
                    <div class="task-card-actions">
                      <button class="btn-icon" (click)="editTask(task)">
                        <i class="fas fa-edit"></i>
                      </button>
                    </div>
                  </div>
                  <p class="task-card-description">{{ task.description }}</p>
                  <div class="task-card-meta">
                    <span class="priority-badge" [class]="'priority-' + task.priority.toLowerCase()">
                      {{ task.priority }}
                    </span>
                    <span class="due-date" [class.overdue]="isOverdue(task)">
                      <i class="fas fa-clock"></i>
                      {{ formatDate(task.dueDate) }}
                    </span>
                  </div>
                  <div *ngIf="task.assignee" class="task-card-assignee">
                    <img [src]="task.assignee.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'" 
                         [alt]="task.assignee.firstName" 
                         class="assignee-avatar">
                    <span>{{ task.assignee.firstName }} {{ task.assignee.lastName }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="filteredTasks.length === 0" class="empty-state">
          <i class="fas fa-tasks"></i>
          <h3>No tasks found</h3>
          <p>{{ searchTerm || selectedStatus || selectedPriority || selectedProject ? 'Try adjusting your filters' : 'Create your first task to get started' }}</p>
          <button *ngIf="!searchTerm && !selectedStatus && !selectedPriority && !selectedProject" 
                  class="btn btn-primary" 
                  (click)="openCreateModal()">
            <i class="fas fa-plus"></i> Create Task
          </button>
        </div>
      </div>

      <!-- Create/Edit Modal -->
      <div *ngIf="showModal" class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ editingTask ? 'Edit Task' : 'Create New Task' }}</h2>
            <button class="btn-close" (click)="closeModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>
          
          <form (ngSubmit)="saveTask()" #taskForm="ngForm" class="modal-form">
            <div class="form-group">
              <label for="title">Task Title *</label>
              <input type="text" 
                     id="title" 
                     name="title"
                     [(ngModel)]="taskData.title" 
                     required
                     class="form-control"
                     placeholder="Enter task title">
            </div>
            
            <div class="form-group">
              <label for="description">Description</label>
              <textarea id="description" 
                        name="description"
                        [(ngModel)]="taskData.description" 
                        rows="3"
                        class="form-control"
                        placeholder="Enter task description"></textarea>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="status">Status</label>
                <select id="status" 
                        name="status"
                        [(ngModel)]="taskData.status" 
                        class="form-control">
                  <option value="Todo">To Do</option>
                  <option value="InProgress">In Progress</option>
                  <option value="Review">Review</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="priority">Priority</label>
                <select id="priority" 
                        name="priority"
                        [(ngModel)]="taskData.priority" 
                        class="form-control">
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="projectId">Project</label>
                <select id="projectId" 
                        name="projectId"
                        [(ngModel)]="taskData.projectId" 
                        class="form-control">
                  <option value="">Select Project</option>
                  <option *ngFor="let project of projects" [value]="project.id">{{ project.name }}</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="dueDate">Due Date</label>
                <input type="date" 
                       id="dueDate" 
                       name="dueDate"
                       [(ngModel)]="taskData.dueDate" 
                       class="form-control">
              </div>
            </div>
            
            <div class="form-group">
              <label for="estimatedHours">Estimated Hours</label>
              <input type="number" 
                     id="estimatedHours" 
                     name="estimatedHours"
                     [(ngModel)]="taskData.estimatedHours" 
                     min="0"
                     step="0.5"
                     class="form-control"
                     placeholder="Enter estimated hours">
            </div>
            
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">
                Cancel
              </button>
              <button type="submit" 
                      [disabled]="taskForm.invalid || isLoading" 
                      class="btn btn-primary">
                <i *ngIf="isLoading" class="fas fa-spinner fa-spin"></i>
                {{ isLoading ? 'Saving...' : (editingTask ? 'Update' : 'Create') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tasks-container {
      min-height: 100vh;
      background: #f8fafc;
    }

    .tasks-header {
      background: white;
      border-bottom: 1px solid #e2e8f0;
      padding: 24px;
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .back-btn {
      background: #f7fafc;
      border: none;
      border-radius: 8px;
      padding: 12px;
      cursor: pointer;
      color: #4a5568;
      transition: all 0.3s ease;
    }

    .back-btn:hover {
      background: #edf2f7;
      color: #2d3748;
    }

    .header-left h1 {
      color: #1a202c;
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 4px 0;
    }

    .header-left h1 i {
      color: #667eea;
      margin-right: 8px;
    }

    .header-left p {
      color: #718096;
      margin: 0;
    }

    .filters-section {
      background: white;
      border-bottom: 1px solid #e2e8f0;
      padding: 16px 24px;
    }

    .filters-content {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      gap: 24px;
      align-items: center;
      flex-wrap: wrap;
    }

    .filter-group {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .filter-group label {
      font-weight: 500;
      color: #4a5568;
      white-space: nowrap;
    }

    .filter-select {
      padding: 8px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      background: white;
      color: #2d3748;
      min-width: 120px;
    }

    .search-group {
      position: relative;
      margin-left: auto;
    }

    .search-group i {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: #a0aec0;
    }

    .search-input {
      padding: 8px 12px 8px 36px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      width: 250px;
      background: white;
    }

    .search-input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .view-toggle-section {
      background: white;
      border-bottom: 1px solid #e2e8f0;
      padding: 12px 24px;
    }

    .view-toggle-content {
      max-width: 1200px;
      margin: 0 auto;
    }

    .view-toggle {
      display: flex;
      background: #f7fafc;
      border-radius: 8px;
      padding: 4px;
      width: fit-content;
    }

    .toggle-btn {
      background: none;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      color: #4a5568;
      font-weight: 500;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .toggle-btn.active {
      background: white;
      color: #667eea;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .tasks-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 24px;
    }

    /* List View Styles */
    .tasks-table {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .table-header {
      display: grid;
      grid-template-columns: 40px 1fr 120px 100px 150px 120px 80px;
      gap: 16px;
      padding: 16px 20px;
      background: #f7fafc;
      font-weight: 600;
      color: #4a5568;
      font-size: 14px;
    }

    .table-row {
      display: grid;
      grid-template-columns: 40px 1fr 120px 100px 150px 120px 80px;
      gap: 16px;
      padding: 16px 20px;
      border-bottom: 1px solid #f7fafc;
      align-items: center;
      transition: background-color 0.3s ease;
    }

    .table-row:hover {
      background: #f7fafc;
    }

    .table-row:last-child {
      border-bottom: none;
    }

    .col-task h4 {
      margin: 0 0 4px 0;
      color: #2d3748;
      font-size: 16px;
    }

    .col-task h4.completed {
      text-decoration: line-through;
      color: #718096;
    }

    .col-task p {
      margin: 0;
      color: #718096;
      font-size: 14px;
    }

    .assignee-info {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .assignee-avatar {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      object-fit: cover;
    }

    .unassigned {
      color: #a0aec0;
      font-style: italic;
    }

    .overdue {
      color: #e53e3e;
      font-weight: 600;
    }

    /* Board View Styles */
    .board-columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
    }

    .board-column {
      background: #f7fafc;
      border-radius: 12px;
      padding: 16px;
      min-height: 500px;
    }

    .column-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 2px solid #e2e8f0;
    }

    .column-header h3 {
      color: #2d3748;
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }

    .task-count {
      background: #e2e8f0;
      color: #4a5568;
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }

    .column-content {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .task-card {
      background: white;
      border-radius: 8px;
      padding: 16px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
    }

    .task-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .task-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 8px;
    }

    .task-card-header h4 {
      color: #2d3748;
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      flex: 1;
    }

    .task-card-actions {
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .task-card:hover .task-card-actions {
      opacity: 1;
    }

    .task-card-description {
      color: #718096;
      font-size: 13px;
      margin-bottom: 12px;
      line-height: 1.4;
    }

    .task-card-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .due-date {
      font-size: 12px;
      color: #718096;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .task-card-assignee {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: #4a5568;
    }

    .btn-icon {
      background: none;
      border: none;
      padding: 6px;
      border-radius: 4px;
      cursor: pointer;
      color: #718096;
      transition: all 0.3s ease;
    }

    .btn-icon:hover {
      background: #f7fafc;
      color: #4a5568;
    }

    .btn-icon.danger:hover {
      background: #fed7d7;
      color: #c53030;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #718096;
    }

    .empty-state i {
      font-size: 64px;
      color: #cbd5e0;
      margin-bottom: 16px;
    }

    .empty-state h3 {
      color: #4a5568;
      margin-bottom: 8px;
    }

    .empty-state p {
      margin-bottom: 24px;
    }

    /* Modal Styles */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 20px;
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      width: 100%;
      max-width: 500px;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-header {
      padding: 24px 24px 0 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .modal-header h2 {
      color: #2d3748;
      margin: 0;
    }

    .btn-close {
      background: none;
      border: none;
      font-size: 20px;
      color: #718096;
      cursor: pointer;
      padding: 4px;
    }

    .modal-form {
      padding: 0 24px 24px 24px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .form-group label {
      display: block;
      margin-bottom: 6px;
      font-weight: 500;
      color: #2d3748;
    }

    .form-control {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      font-size: 14px;
      transition: border-color 0.3s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    textarea.form-control {
      resize: vertical;
      min-height: 80px;
    }

    .modal-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid #e2e8f0;
    }

    @media (max-width: 768px) {
      .tasks-content {
        padding: 16px;
      }

      .table-header,
      .table-row {
        grid-template-columns: 1fr;
        gap: 8px;
      }

      .board-columns {
        grid-template-columns: 1fr;
      }

      .filters-content {
        flex-direction: column;
        align-items: stretch;
        gap: 16px;
      }

      .search-group {
        margin-left: 0;
      }

      .search-input {
        width: 100%;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .header-content {
        flex-direction: column;
        gap: 16px;
        align-items: stretch;
      }
    }
  `]
})
export class TasksComponent implements OnInit {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  projects: Project[] = [];
  currentUser: User | null = null;
  
  // Filters
  selectedStatus = '';
  selectedPriority = '';
  selectedProject = '';
  searchTerm = '';
  
  // View
  viewMode: 'list' | 'board' = 'list';
  taskStatuses = [TaskStatus.Todo, TaskStatus.InProgress, TaskStatus.Review, TaskStatus.Completed];
  
  // Modal
  showModal = false;
  editingTask: Task | null = null;
  isLoading = false;
  
  taskData = {
    title: '',
    description: '',
    status: TaskStatus.Todo,
    priority: Priority.Medium,
    projectId: '',
    dueDate: '',
    estimatedHours: undefined as number | undefined
  };

  constructor(
    private taskService: TaskService,
    private projectService: ProjectService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadTasks();
    this.loadProjects();
  }

  private loadTasks(): void {
    this.taskService.getTasks().subscribe(tasks => {
      this.tasks = tasks;
      this.applyFilters();
    });
  }

  private loadProjects(): void {
    this.projectService.getProjects().subscribe(projects => {
      this.projects = projects;
    });
  }

  applyFilters(): void {
    this.filteredTasks = this.tasks.filter(task => {
      const matchesStatus = !this.selectedStatus || task.status === this.selectedStatus;
      const matchesPriority = !this.selectedPriority || task.priority === this.selectedPriority;
      const matchesProject = !this.selectedProject || task.projectId === this.selectedProject;
      const matchesSearch = !this.searchTerm || 
        task.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      return matchesStatus && matchesPriority && matchesProject && matchesSearch;
    });
  }

  setViewMode(mode: 'list' | 'board'): void {
    this.viewMode = mode;
  }

  getTasksByStatus(status: TaskStatus): Task[] {
    return this.filteredTasks.filter(task => task.status === status);
  }

  getStatusLabel(status: TaskStatus): string {
    const labels: { [key in TaskStatus]: string } = {
      [TaskStatus.Todo]: 'To Do',
      [TaskStatus.InProgress]: 'In Progress',
      [TaskStatus.Review]: 'Review',
      [TaskStatus.Completed]: 'Completed'
    };
    return labels[status];
  }

  toggleTaskStatus(task: Task): void {
    const newStatus = task.status === TaskStatus.Completed ? TaskStatus.Todo : TaskStatus.Completed;
    this.taskService.updateTask(task.id, { status: newStatus }).subscribe(() => {
      this.loadTasks();
    });
  }

  openCreateModal(): void {
    this.editingTask = null;
    this.resetTaskData();
    this.showModal = true;
  }

  editTask(task: Task): void {
    this.editingTask = task;
    this.taskData = {
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      projectId: task.projectId,
      dueDate: this.formatDateForInput(task.dueDate),
      estimatedHours: task.estimatedHours ?? undefined
    };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingTask = null;
    this.resetTaskData();
  }

  private resetTaskData(): void {
    this.taskData = {
      title: '',
      description: '',
      status: TaskStatus.Todo,
      priority: Priority.Medium,
      projectId: '',
      dueDate: '',
      estimatedHours: undefined
    };
  }

  saveTask(): void {
    if (this.isLoading) return;
    
    this.isLoading = true;
    
    const taskPayload = {
      ...this.taskData,
      dueDate: new Date(this.taskData.dueDate),
      assigneeId: this.currentUser?.id
    };

    const operation = this.editingTask 
      ? this.taskService.updateTask(this.editingTask.id, taskPayload)
      : this.taskService.createTask(taskPayload);

    operation.subscribe({
      next: () => {
        this.isLoading = false;
        this.closeModal();
        this.loadTasks();
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error saving task:', error);
      }
    });
  }

  deleteTask(task: Task): void {
    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
      this.taskService.deleteTask(task.id).subscribe(() => {
        this.loadTasks();
      });
    }
  }

  isOverdue(task: Task): boolean {
    return new Date(task.dueDate) < new Date() && task.status !== TaskStatus.Completed;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  private formatDateForInput(date: Date): string {
    return new Date(date).toISOString().split('T')[0];
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}