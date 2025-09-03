import { promises as fs } from 'fs';
import path from 'path';
import { Customer, Contact, Deal, Task, User, Activity, DashboardStats, Project, ProjectTask } from '@/types';

const dataDir = path.join(process.cwd(), 'src', 'data');

// Helper function to read JSON files
async function readJsonFile<T>(filename: string): Promise<T[]> {
  try {
    const filePath = path.join(dataDir, filename);
    const fileContent = await fs.readFile(filePath, 'utf8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error(`Error reading ${filename}:`, error);
    return [];
  }
}

// Helper function to write JSON files
async function writeJsonFile<T>(filename: string, data: T[]): Promise<void> {
  try {
    const filePath = path.join(dataDir, filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error writing ${filename}:`, error);
    throw error;
  }
}

// Customer operations
export async function getCustomers(): Promise<Customer[]> {
  return readJsonFile<Customer>('customers.json');
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  const customers = await getCustomers();
  return customers.find(customer => customer.id === id) || null;
}

export async function createCustomer(customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): Promise<Customer> {
  const customers = await getCustomers();
  const newCustomer: Customer = {
    ...customer,
    id: Date.now().toString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  customers.push(newCustomer);
  await writeJsonFile('customers.json', customers);
  return newCustomer;
}

export async function updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer | null> {
  const customers = await getCustomers();
  const index = customers.findIndex(customer => customer.id === id);
  if (index === -1) return null;
  
  customers[index] = {
    ...customers[index],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  await writeJsonFile('customers.json', customers);
  return customers[index];
}

export async function deleteCustomer(id: string): Promise<boolean> {
  const customers = await getCustomers();
  const filteredCustomers = customers.filter(customer => customer.id !== id);
  if (filteredCustomers.length === customers.length) return false;
  
  await writeJsonFile('customers.json', filteredCustomers);
  return true;
}

// Contact operations
export async function getContacts(): Promise<Contact[]> {
  return readJsonFile<Contact>('contacts.json');
}

export async function getContactsByCustomerId(customerId: string): Promise<Contact[]> {
  const contacts = await getContacts();
  return contacts.filter(contact => contact.customer_id === customerId);
}

export async function getContactById(id: string): Promise<Contact | null> {
  const contacts = await getContacts();
  return contacts.find(contact => contact.id === id) || null;
}

export async function createContact(contact: Omit<Contact, 'id' | 'created_at' | 'updated_at'>): Promise<Contact> {
  const contacts = await getContacts();
  const newContact: Contact = {
    ...contact,
    id: Date.now().toString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  contacts.push(newContact);
  await writeJsonFile('contacts.json', contacts);
  return newContact;
}

export async function updateContact(id: string, updates: Partial<Contact>): Promise<Contact | null> {
  const contacts = await getContacts();
  const index = contacts.findIndex(contact => contact.id === id);
  if (index === -1) return null;
  
  contacts[index] = {
    ...contacts[index],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  await writeJsonFile('contacts.json', contacts);
  return contacts[index];
}

export async function deleteContact(id: string): Promise<boolean> {
  const contacts = await getContacts();
  const filteredContacts = contacts.filter(contact => contact.id !== id);
  if (filteredContacts.length === contacts.length) return false;
  
  await writeJsonFile('contacts.json', filteredContacts);
  return true;
}

// Projects
export async function getProjects(): Promise<Project[]> {
  return readJsonFile<Project>('projects.json');
}

export async function getProjectById(id: string): Promise<Project | null> {
  const projects = await getProjects();
  return projects.find(project => project.id === id) || null;
}

export async function createProject(project: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<Project> {
  const projects = await getProjects();
  const newProject: Project = {
    ...project,
    id: Date.now().toString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  projects.push(newProject);
  await writeJsonFile('projects.json', projects);
  return newProject;
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<Project | null> {
  const projects = await getProjects();
  const index = projects.findIndex(project => project.id === id);
  if (index === -1) return null;
  
  projects[index] = {
    ...projects[index],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  await writeJsonFile('projects.json', projects);
  return projects[index];
}

export async function deleteProject(id: string): Promise<boolean> {
  const projects = await getProjects();
  const filteredProjects = projects.filter(project => project.id !== id);
  if (filteredProjects.length === projects.length) return false;
  
  await writeJsonFile('projects.json', filteredProjects);
  return true;
}

// Project Tasks
export async function getProjectTasks(): Promise<ProjectTask[]> {
  return readJsonFile<ProjectTask>('project-tasks.json');
}

export async function getProjectTaskById(id: string): Promise<ProjectTask | null> {
  const projectTasks = await getProjectTasks();
  return projectTasks.find(task => task.id === id) || null;
}

export async function createProjectTask(task: Omit<ProjectTask, 'id' | 'created_at' | 'updated_at'>): Promise<ProjectTask> {
  const projectTasks = await getProjectTasks();
  const newTask: ProjectTask = {
    ...task,
    id: Date.now().toString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  projectTasks.push(newTask);
  await writeJsonFile('project-tasks.json', projectTasks);
  return newTask;
}

export async function updateProjectTask(id: string, updates: Partial<ProjectTask>): Promise<ProjectTask | null> {
  const projectTasks = await getProjectTasks();
  const index = projectTasks.findIndex(task => task.id === id);
  if (index === -1) return null;
  
  projectTasks[index] = {
    ...projectTasks[index],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  await writeJsonFile('project-tasks.json', projectTasks);
  return projectTasks[index];
}

export async function deleteProjectTask(id: string): Promise<boolean> {
  const projectTasks = await getProjectTasks();
  const filteredProjectTasks = projectTasks.filter(task => task.id !== id);
  if (filteredProjectTasks.length === projectTasks.length) return false;
  
  await writeJsonFile('project-tasks.json', filteredProjectTasks);
  return true;
}

// Deal operations
export async function getDeals(): Promise<Deal[]> {
  return readJsonFile<Deal>('deals.json');
}

export async function getDealsByCustomerId(customerId: string): Promise<Deal[]> {
  const deals = await getDeals();
  return deals.filter(deal => deal.customerId === customerId);
}

export async function getDealById(id: string): Promise<Deal | null> {
  const deals = await getDeals();
  return deals.find(deal => deal.id === id) || null;
}

export async function createDeal(deal: Omit<Deal, 'id' | 'createdAt' | 'updatedAt'>): Promise<Deal> {
  const deals = await getDeals();
  const newDeal: Deal = {
    ...deal,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  deals.push(newDeal);
  await writeJsonFile('deals.json', deals);
  return newDeal;
}

export async function updateDeal(id: string, updates: Partial<Deal>): Promise<Deal | null> {
  const deals = await getDeals();
  const index = deals.findIndex(deal => deal.id === id);
  if (index === -1) return null;
  
  deals[index] = {
    ...deals[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile('deals.json', deals);
  return deals[index];
}

export async function deleteDeal(id: string): Promise<boolean> {
  const deals = await getDeals();
  const filteredDeals = deals.filter(deal => deal.id !== id);
  if (filteredDeals.length === deals.length) return false;
  
  await writeJsonFile('deals.json', filteredDeals);
  return true;
}

// Task operations
export async function getTasks(): Promise<Task[]> {
  return readJsonFile<Task>('tasks.json');
}

export async function getTasksByCustomerId(customerId: string): Promise<Task[]> {
  const tasks = await getTasks();
  return tasks.filter(task => task.customerId === customerId);
}

export async function getTaskById(id: string): Promise<Task | null> {
  const tasks = await getTasks();
  return tasks.find(task => task.id === id) || null;
}

export async function createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
  const tasks = await getTasks();
  const newTask: Task = {
    ...task,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  tasks.push(newTask);
  await writeJsonFile('tasks.json', tasks);
  return newTask;
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<Task | null> {
  const tasks = await getTasks();
  const index = tasks.findIndex(task => task.id === id);
  if (index === -1) return null;
  
  tasks[index] = {
    ...tasks[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile('tasks.json', tasks);
  return tasks[index];
}

export async function deleteTask(id: string): Promise<boolean> {
  const tasks = await getTasks();
  const filteredTasks = tasks.filter(task => task.id !== id);
  if (filteredTasks.length === tasks.length) return false;
  
  await writeJsonFile('tasks.json', filteredTasks);
  return true;
}

// User operations
export async function getUsers(): Promise<User[]> {
  return readJsonFile<User>('users.json');
}

export async function getUserById(id: string): Promise<User | null> {
  const users = await getUsers();
  return users.find(user => user.id === id) || null;
}

// Activity operations
export async function getActivities(): Promise<Activity[]> {
  return readJsonFile<Activity>('activities.json');
}

export async function getActivitiesByCustomerId(customerId: string): Promise<Activity[]> {
  const activities = await getActivities();
  return activities.filter(activity => activity.customerId === customerId);
}

export async function createActivity(activity: Omit<Activity, 'id' | 'createdAt'>): Promise<Activity> {
  const activities = await getActivities();
  const newActivity: Activity = {
    ...activity,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  activities.push(newActivity);
  await writeJsonFile('activities.json', activities);
  return newActivity;
}

// Dashboard stats
export async function getDashboardStats(): Promise<DashboardStats> {
  const [customers, contacts, deals, projects, tasks, projectTasks, activities] = await Promise.all([
    getCustomers(),
    getContacts(),
    getDeals(),
    getProjects(),
    getTasks(),
    getProjectTasks(),
    getActivities(),
  ]);

  const totalRevenue = deals
    .filter(deal => deal.stage === 'closed-won')
    .reduce((sum, deal) => sum + deal.value, 0);

  const dealsByStage = deals.reduce((acc, deal) => {
    acc[deal.stage] = (acc[deal.stage] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const revenueByMonth = deals
    .filter(deal => deal.stage === 'closed-won' && deal.actualCloseDate)
    .reduce((acc, deal) => {
      const month = new Date(deal.actualCloseDate!).toISOString().slice(0, 7);
      acc[month] = (acc[month] || 0) + deal.value;
      return acc;
    }, {} as Record<string, number>);

  const revenueByMonthArray = Object.entries(revenueByMonth).map(([month, revenue]) => ({
    month,
    revenue,
  }));

  const recentActivities = activities
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);

  return {
    totalCustomers: customers.length,
    totalContacts: contacts.length,
    totalDeals: deals.length,
    totalProjects: projects.length,
    totalTasks: tasks.length,
    totalProjectTasks: projectTasks.length,
    totalRevenue,
    totalProjectBudget: projects.reduce((sum, project) => sum + (project.budget || 0), 0),
    totalProjectCost: projects.reduce((sum, project) => sum + (project.actual_cost || 0), 0),
    activeTasks: tasks.filter(task => task.status === 'pending' || task.status === 'in-progress').length,
    activeProjectTasks: projectTasks.filter(task => task.status === 'todo' || task.status === 'in_progress').length,
    activeProjects: projects.filter(project => project.status === 'active').length,
    dealsByStage,
    projectsByStatus: projects.reduce((acc, project) => {
      acc[project.status] = (acc[project.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    revenueByMonth: revenueByMonthArray,
    recentActivities,
    recentProjects: projects.slice(0, 5),
    recentCustomers: customers.slice(0, 5),
    recentProjectTasks: projectTasks.slice(0, 5),
    recentTasks: tasks.slice(0, 5),
  };
}
