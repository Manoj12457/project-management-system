import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Project, ProjectStatus, Priority, Task, TaskStatus } from '../models/project.model';
import { User, UserRole } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private projectsSubject = new BehaviorSubject<Project[]>([]);
  public projects$ = this.projectsSubject.asObservable();

  private mockUsers: User[] = [
    {
      id: '1',
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: UserRole.Manager,
      avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '2',
      email: 'jane.smith@example.com',
      firstName: 'Jane',
      lastName: 'Smith',
      role: UserRole.Member,
      avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '3',
      email: 'mike.johnson@example.com',
      firstName: 'Mike',
      lastName: 'Johnson',
      role: UserRole.Member,
      avatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=150',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  constructor() {
    this.loadMockData();
  }

  private loadMockData(): void {
    const mockProjects: Project[] = [
      {
        id: '1',
        name: 'Website Redesign',
        description: 'Complete redesign of the company website with modern UI/UX',
        status: ProjectStatus.Active,
        priority: Priority.High,
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-03-15'),
        progress: 65,
        ownerId: '1',
        owner: this.mockUsers[0],
        members: [this.mockUsers[0], this.mockUsers[1]],
        tasks: [],
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date()
      },
      {
        id: '2',
        name: 'Mobile App Development',
        description: 'Develop a cross-platform mobile application',
        status: ProjectStatus.Planning,
        priority: Priority.Medium,
        startDate: new Date('2024-02-01'),
        endDate: new Date('2024-06-01'),
        progress: 25,
        ownerId: '1',
        owner: this.mockUsers[0],
        members: [this.mockUsers[0], this.mockUsers[2]],
        tasks: [],
        createdAt: new Date('2024-01-20'),
        updatedAt: new Date()
      },
      {
        id: '3',
        name: 'Database Migration',
        description: 'Migrate legacy database to new cloud infrastructure',
        status: ProjectStatus.Completed,
        priority: Priority.High,
        startDate: new Date('2023-11-01'),
        endDate: new Date('2024-01-01'),
        progress: 100,
        ownerId: '1',
        owner: this.mockUsers[0],
        members: [this.mockUsers[0], this.mockUsers[1], this.mockUsers[2]],
        tasks: [],
        createdAt: new Date('2023-10-15'),
        updatedAt: new Date()
      }
    ];

    this.projectsSubject.next(mockProjects);
  }

  getProjects(): Observable<Project[]> {
    return this.projects$;
  }

  getProjectById(id: string): Observable<Project | undefined> {
    const projects = this.projectsSubject.value;
    const project = projects.find(p => p.id === id);
    return of(project);
  }

  createProject(project: Partial<Project>): Observable<Project> {
    const newProject: Project = {
      id: Math.random().toString(36).substr(2, 9),
      name: project.name || '',
      description: project.description || '',
      status: project.status || ProjectStatus.Planning,
      priority: project.priority || Priority.Medium,
      startDate: project.startDate || new Date(),
      endDate: project.endDate || new Date(),
      progress: 0,
      ownerId: project.ownerId || '1',
      owner: this.mockUsers[0],
      members: project.members || [this.mockUsers[0]],
      tasks: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const currentProjects = this.projectsSubject.value;
    this.projectsSubject.next([...currentProjects, newProject]);

    return of(newProject);
  }

  updateProject(id: string, updates: Partial<Project>): Observable<Project> {
    const projects = this.projectsSubject.value;
    const index = projects.findIndex(p => p.id === id);
    
    if (index !== -1) {
      const updatedProject = { ...projects[index], ...updates, updatedAt: new Date() };
      projects[index] = updatedProject;
      this.projectsSubject.next([...projects]);
      return of(updatedProject);
    }
    
    throw new Error('Project not found');
  }

  deleteProject(id: string): Observable<boolean> {
    const projects = this.projectsSubject.value;
    const filteredProjects = projects.filter(p => p.id !== id);
    this.projectsSubject.next(filteredProjects);
    return of(true);
  }

  getProjectStats(): Observable<any> {
    const projects = this.projectsSubject.value;
    const stats = {
      total: projects.length,
      active: projects.filter(p => p.status === ProjectStatus.Active).length,
      completed: projects.filter(p => p.status === ProjectStatus.Completed).length,
      overdue: projects.filter(p => p.endDate < new Date() && p.status !== ProjectStatus.Completed).length
    };
    return of(stats);
  }
}