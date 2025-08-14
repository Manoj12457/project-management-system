import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../services/auth.service';
import { Project, ProjectStatus, Priority } from '../../models/project.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="projects-container">
      <!-- Header -->
      <header class="projects-header">
        <div class="header-content">
          <div class="header-left">
            <button class="back-btn" (click)="goBack()">
              <i class="fas fa-arrow-left"></i>
            </button>
            <div>
              <h1><i class="fas fa-folder"></i> Projects</h1>
              <p>Manage your projects and track progress</p>
            </div>
          </div>
          <div class="header-actions">
            <button class="btn btn-primary" (click)="openCreateModal()">
              <i class="fas fa-plus"></i> New Project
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
              <option value="Planning">Planning</option>
              <option value="Active">Active</option>
              <option value="OnHold">On Hold</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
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
          <div class="search-group">
            <i class="fas fa-search"></i>
            <input type="text" 
                   [(ngModel)]="searchTerm" 
                   (input)="applyFilters()" 
                   placeholder="Search projects..."
                   class="search-input">
          </div>
        </div>
      </div>

      <!-- Projects Grid -->
      <div class="projects-content">
        <div class="projects-grid">
          <div *ngFor="let project of filteredProjects" class="project-card fade-in">
            <div class="project-header">
              <h3>{{ project.name }}</h3>
              <div class="project-actions">
                <button class="btn-icon" (click)="editProject(project)">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon danger" (click)="deleteProject(project)">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
            
            <p class="project-description">{{ project.description }}</p>
            
            <div class="project-badges">
              <span class="status-badge" [class]="'status-' + project.status.toLowerCase()">
                {{ project.status }}
              </span>
              <span class="priority-badge" [class]="'priority-' + project.priority.toLowerCase()">
                {{ project.priority }}
              </span>
            </div>
            
            <div class="project-progress">
              <div class="progress-info">
                <span>Progress</span>
                <span>{{ project.progress }}%</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" [style.width.%]="project.progress"></div>
              </div>
            </div>
            
            <div class="project-dates">
              <div class="date-item">
                <i class="fas fa-play"></i>
                <span>{{ formatDate(project.startDate) }}</span>
              </div>
              <div class="date-item">
                <i class="fas fa-flag"></i>
                <span>{{ formatDate(project.endDate) }}</span>
              </div>
            </div>
            
            <div class="project-team">
              <div class="team-avatars">
                <img *ngFor="let member of project.members.slice(0, 4)" 
                     [src]="member.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'" 
                     [alt]="member.firstName" 
                     class="team-avatar"
                     [title]="member.firstName + ' ' + member.lastName">
                <span *ngIf="project.members.length > 4" class="team-count">
                  +{{ project.members.length - 4 }}
                </span>
              </div>
              <span class="team-label">{{ project.members.length }} member{{ project.members.length !== 1 ? 's' : '' }}</span>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="filteredProjects.length === 0" class="empty-state">
          <i class="fas fa-folder-open"></i>
          <h3>No projects found</h3>
          <p>{{ searchTerm || selectedStatus || selectedPriority ? 'Try adjusting your filters' : 'Create your first project to get started' }}</p>
          <button *ngIf="!searchTerm && !selectedStatus && !selectedPriority" 
                  class="btn btn-primary" 
                  (click)="openCreateModal()">
            <i class="fas fa-plus"></i> Create Project
          </button>
        </div>
      </div>

      <!-- Create/Edit Modal -->
      <div *ngIf="showModal" class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ editingProject ? 'Edit Project' : 'Create New Project' }}</h2>
            <button class="btn-close" (click)="closeModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>
          
          <form (ngSubmit)="saveProject()" #projectForm="ngForm" class="modal-form">
            <div class="form-group">
              <label for="name">Project Name *</label>
              <input type="text" 
                     id="name" 
                     name="name"
                     [(ngModel)]="projectData.name" 
                     required
                     class="form-control"
                     placeholder="Enter project name">
            </div>
            
            <div class="form-group">
              <label for="description">Description</label>
              <textarea id="description" 
                        name="description"
                        [(ngModel)]="projectData.description" 
                        rows="3"
                        class="form-control"
                        placeholder="Enter project description"></textarea>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="status">Status</label>
                <select id="status" 
                        name="status"
                        [(ngModel)]="projectData.status" 
                        class="form-control">
                  <option value="Planning">Planning</option>
                  <option value="Active">Active</option>
                  <option value="OnHold">On Hold</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="priority">Priority</label>
                <select id="priority" 
                        name="priority"
                        [(ngModel)]="projectData.priority" 
                        class="form-control">
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="startDate">Start Date</label>
                <input type="date" 
                       id="startDate" 
                       name="startDate"
                       [(ngModel)]="projectData.startDate" 
                       class="form-control">
              </div>
              
              <div class="form-group">
                <label for="endDate">End Date</label>
                <input type="date" 
                       id="endDate" 
                       name="endDate"
                       [(ngModel)]="projectData.endDate" 
                       class="form-control">
              </div>
            </div>
            
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">
                Cancel
              </button>
              <button type="submit" 
                      [disabled]="projectForm.invalid || isLoading" 
                      class="btn btn-primary">
                <i *ngIf="isLoading" class="fas fa-spinner fa-spin"></i>
                {{ isLoading ? 'Saving...' : (editingProject ? 'Update' : 'Create') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .projects-container {
      min-height: 100vh;
      background: #f8fafc;
    }

    .projects-header {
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

    .projects-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 24px;
    }

    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;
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
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    }

    .project-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }

    .project-header h3 {
      color: #2d3748;
      font-size: 18px;
      font-weight: 600;
      margin: 0;
      flex: 1;
    }

    .project-actions {
      display: flex;
      gap: 8px;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .project-card:hover .project-actions {
      opacity: 1;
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

    .btn-icon.danger:hover {
      background: #fed7d7;
      color: #c53030;
    }

    .project-description {
      color: #718096;
      margin-bottom: 16px;
      font-size: 14px;
      line-height: 1.5;
    }

    .project-badges {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
    }

    .project-progress {
      margin-bottom: 16px;
    }

    .progress-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      font-size: 14px;
      font-weight: 500;
      color: #4a5568;
    }

    .progress-bar {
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

    .project-dates {
      display: flex;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .date-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: #718096;
    }

    .date-item i {
      color: #a0aec0;
    }

    .project-team {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .team-avatars {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .team-avatar {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 2px solid white;
      object-fit: cover;
      cursor: pointer;
    }

    .team-count {
      background: #e2e8f0;
      color: #4a5568;
      border-radius: 50%;
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 600;
      border: 2px solid white;
    }

    .team-label {
      font-size: 12px;
      color: #718096;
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
      .projects-content {
        padding: 16px;
      }

      .projects-grid {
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
export class ProjectsComponent implements OnInit {
  projects: Project[] = [];
  filteredProjects: Project[] = [];
  currentUser: User | null = null;
  
  // Filters
  selectedStatus = '';
  selectedPriority = '';
  searchTerm = '';
  
  // Modal
  showModal = false;
  editingProject: Project | null = null;
  isLoading = false;
  
  projectData = {
    name: '',
    description: '',
    status: ProjectStatus.Planning,
    priority: Priority.Medium,
    startDate: '',
    endDate: ''
  };

  constructor(
    private projectService: ProjectService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadProjects();
  }

  private loadProjects(): void {
    this.projectService.getProjects().subscribe(projects => {
      this.projects = projects;
      this.applyFilters();
    });
  }

  applyFilters(): void {
    this.filteredProjects = this.projects.filter(project => {
      const matchesStatus = !this.selectedStatus || project.status === this.selectedStatus;
      const matchesPriority = !this.selectedPriority || project.priority === this.selectedPriority;
      const matchesSearch = !this.searchTerm || 
        project.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        project.description.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      return matchesStatus && matchesPriority && matchesSearch;
    });
  }

  openCreateModal(): void {
    this.editingProject = null;
    this.resetProjectData();
    this.showModal = true;
  }

  editProject(project: Project): void {
    this.editingProject = project;
    this.projectData = {
      name: project.name,
      description: project.description,
      status: project.status,
      priority: project.priority,
      startDate: this.formatDateForInput(project.startDate),
      endDate: this.formatDateForInput(project.endDate)
    };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingProject = null;
    this.resetProjectData();
  }

  private resetProjectData(): void {
    this.projectData = {
      name: '',
      description: '',
      status: ProjectStatus.Planning,
      priority: Priority.Medium,
      startDate: '',
      endDate: ''
    };
  }

  saveProject(): void {
    if (this.isLoading) return;
    
    this.isLoading = true;
    
    const projectPayload = {
      ...this.projectData,
      startDate: new Date(this.projectData.startDate),
      endDate: new Date(this.projectData.endDate),
      ownerId: this.currentUser?.id
    };

    const operation = this.editingProject 
      ? this.projectService.updateProject(this.editingProject.id, projectPayload)
      : this.projectService.createProject(projectPayload);

    operation.subscribe({
      next: () => {
        this.isLoading = false;
        this.closeModal();
        this.loadProjects();
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error saving project:', error);
      }
    });
  }

  deleteProject(project: Project): void {
    if (confirm(`Are you sure you want to delete "${project.name}"?`)) {
      this.projectService.deleteProject(project.id).subscribe(() => {
        this.loadProjects();
      });
    }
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