import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Task, TaskStatus, Priority, Comment, Attachment } from '../models/project.model';
import { User, UserRole } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();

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
    }
  ];

  constructor() {
    this.loadMockData();
  }

  private loadMockData(): void {
    const mockTasks: Task[] = [
      {
        id: '1',
        title: 'Design Homepage Layout',
        description: 'Create wireframes and mockups for the new homepage design',
        status: TaskStatus.InProgress,
        priority: Priority.High,
        dueDate: new Date('2024-02-15'),
        assigneeId: '2',
        assignee: this.mockUsers[1],
        projectId: '1',
        project: {} as any,
        subtasks: [],
        comments: [],
        attachments: [],
        estimatedHours: 16,
        actualHours: 8,
        createdAt: new Date('2024-01-20'),
        updatedAt: new Date()
      },
      {
        id: '2',
        title: 'Implement User Authentication',
        description: 'Set up JWT-based authentication system',
        status: TaskStatus.Todo,
        priority: Priority.High,
        dueDate: new Date('2024-02-20'),
        assigneeId: '1',
        assignee: this.mockUsers[0],
        projectId: '1',
        project: {} as any,
        subtasks: [],
        comments: [],
        attachments: [],
        estimatedHours: 24,
        createdAt: new Date('2024-01-22'),
        updatedAt: new Date()
      },
      {
        id: '3',
        title: 'Database Schema Design',
        description: 'Design and implement the database schema for the application',
        status: TaskStatus.Completed,
        priority: Priority.Medium,
        dueDate: new Date('2024-01-30'),
        assigneeId: '1',
        assignee: this.mockUsers[0],
        projectId: '2',
        project: {} as any,
        subtasks: [],
        comments: [],
        attachments: [],
        estimatedHours: 12,
        actualHours: 14,
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date()
      }
    ];

    this.tasksSubject.next(mockTasks);
  }

  getTasks(): Observable<Task[]> {
    return this.tasks$;
  }

  getTaskById(id: string): Observable<Task | undefined> {
    const tasks = this.tasksSubject.value;
    const task = tasks.find(t => t.id === id);
    return of(task);
  }

  getTasksByProject(projectId: string): Observable<Task[]> {
    const tasks = this.tasksSubject.value;
    const projectTasks = tasks.filter(t => t.projectId === projectId);
    return of(projectTasks);
  }

  getTasksByAssignee(assigneeId: string): Observable<Task[]> {
    const tasks = this.tasksSubject.value;
    const assigneeTasks = tasks.filter(t => t.assigneeId === assigneeId);
    return of(assigneeTasks);
  }

  createTask(task: Partial<Task>): Observable<Task> {
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: task.title || '',
      description: task.description || '',
      status: task.status || TaskStatus.Todo,
      priority: task.priority || Priority.Medium,
      dueDate: task.dueDate || new Date(),
      assigneeId: task.assigneeId,
      assignee: task.assignee,
      projectId: task.projectId || '',
      project: {} as any,
      subtasks: [],
      comments: [],
      attachments: [],
      estimatedHours: task.estimatedHours,
      actualHours: task.actualHours,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const currentTasks = this.tasksSubject.value;
    this.tasksSubject.next([...currentTasks, newTask]);

    return of(newTask);
  }

  updateTask(id: string, updates: Partial<Task>): Observable<Task> {
    const tasks = this.tasksSubject.value;
    const index = tasks.findIndex(t => t.id === id);
    
    if (index !== -1) {
      const updatedTask = { ...tasks[index], ...updates, updatedAt: new Date() };
      tasks[index] = updatedTask;
      this.tasksSubject.next([...tasks]);
      return of(updatedTask);
    }
    
    throw new Error('Task not found');
  }

  deleteTask(id: string): Observable<boolean> {
    const tasks = this.tasksSubject.value;
    const filteredTasks = tasks.filter(t => t.id !== id);
    this.tasksSubject.next(filteredTasks);
    return of(true);
  }

  addComment(taskId: string, content: string, authorId: string): Observable<Comment> {
    const comment: Comment = {
      id: Math.random().toString(36).substr(2, 9),
      content,
      authorId,
      author: this.mockUsers.find(u => u.id === authorId) || this.mockUsers[0],
      taskId,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const tasks = this.tasksSubject.value;
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex !== -1) {
      tasks[taskIndex].comments.push(comment);
      this.tasksSubject.next([...tasks]);
    }

    return of(comment);
  }

  getTaskStats(): Observable<any> {
    const tasks = this.tasksSubject.value;
    const stats = {
      total: tasks.length,
      todo: tasks.filter(t => t.status === TaskStatus.Todo).length,
      inProgress: tasks.filter(t => t.status === TaskStatus.InProgress).length,
      completed: tasks.filter(t => t.status === TaskStatus.Completed).length,
      overdue: tasks.filter(t => t.dueDate < new Date() && t.status !== TaskStatus.Completed).length
    };
    return of(stats);
  }
}