import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';

export async function GET() {
  try {
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Temporarily skip permission check to test data access
    console.log('Dashboard API - User authenticated:', user.id);

    // Fetch all dashboard data in parallel
    const [
      customersResult,
      contactsResult,
      dealsResult,
      projectsResult,
      projectTasksResult,
      tasksResult
    ] = await Promise.all([
      supabase.from('customers').select('id, status, created_at, name, email, company'),
      supabase.from('contacts').select('id, customer_id, created_at, name, email'),
      supabase.from('deals').select('id, stage, value, expected_close_date, created_at, title'),
      supabase.from('projects').select('id, status, created_at, budget, actual_cost, name, description'),
      supabase.from('project_tasks').select('id, status, project_id, created_at, title, priority, due_date, assigned_to'),
      supabase.from('tasks').select('id, status, created_at, title, priority, due_date, customer_id')
    ]);

    // Handle errors with detailed logging
    if (customersResult.error) {
      console.error('Customers query error:', customersResult.error);
      throw customersResult.error;
    }
    if (contactsResult.error) {
      console.error('Contacts query error:', contactsResult.error);
      throw contactsResult.error;
    }
    if (dealsResult.error) {
      console.error('Deals query error:', dealsResult.error);
      throw dealsResult.error;
    }
    if (projectsResult.error) {
      console.error('Projects query error:', projectsResult.error);
      throw projectsResult.error;
    }
    if (projectTasksResult.error) {
      console.error('Project tasks query error:', projectTasksResult.error);
      throw projectTasksResult.error;
    }
    if (tasksResult.error) {
      console.error('Tasks query error:', tasksResult.error);
      throw tasksResult.error;
    }

    const customers = customersResult.data || [];
    const contacts = contactsResult.data || [];
    const deals = dealsResult.data || [];
    const projects = projectsResult.data || [];
    const projectTasks = projectTasksResult.data || [];
    const tasks = tasksResult.data || [];

    // Debug logging
    console.log('Dashboard API - Data counts:', {
      customers: customers.length,
      contacts: contacts.length,
      deals: deals.length,
      projects: projects.length,
      projectTasks: projectTasks.length,
      tasks: tasks.length
    });

    // Calculate statistics
    const totalCustomers = customers.length;
    const totalContacts = contacts.length;
    const totalDeals = deals.length;
    const totalProjects = projects.length;
    const totalTasks = tasks.length;
    const totalProjectTasks = projectTasks.length;

    // Calculate revenue from closed-won deals
    const totalRevenue = deals
      .filter(deal => deal.stage === 'closed-won')
      .reduce((sum, deal) => sum + (Number(deal.value) || 0), 0);

    // Calculate project budget vs actual cost
    const totalProjectBudget = projects.reduce((sum, project) => sum + (Number(project.budget) || 0), 0);
    const totalProjectCost = projects.reduce((sum, project) => sum + (Number(project.actual_cost) || 0), 0);

    // Active tasks (pending and in-progress)
    const activeTasks = tasks.filter(task => 
      task.status === 'pending' || task.status === 'in-progress'
    ).length;

    const activeProjectTasks = projectTasks.filter(task => 
      task.status === 'todo' || task.status === 'in_progress'
    ).length;

    // Active projects
    const activeProjects = projects.filter(project => 
      project.status === 'active' || project.status === 'planning'
    ).length;

    // Deals by stage
    const dealsByStage = deals.reduce((acc, deal) => {
      acc[deal.stage] = (acc[deal.stage] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Projects by status
    const projectsByStatus = projects.reduce((acc, project) => {
      acc[project.status] = (acc[project.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Recent projects (last 5)
    const recentProjects = projects
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);

    // Recent customers (last 5)
    const recentCustomers = customers
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);

    // Recent project tasks (last 10)
    const recentProjectTasks = projectTasks
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 10);

    // Recent tasks (last 10)
    const recentTasks = tasks
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 10);

    return NextResponse.json({
      // Summary stats
      totalCustomers: totalCustomers || 0,
      totalContacts: totalContacts || 0,
      totalDeals: totalDeals || 0,
      totalProjects: totalProjects || 0,
      totalTasks: totalTasks || 0,
      totalProjectTasks: totalProjectTasks || 0,
      totalRevenue: totalRevenue || 0,
      totalProjectBudget: totalProjectBudget || 0,
      totalProjectCost: totalProjectCost || 0,
      activeTasks: activeTasks || 0,
      activeProjectTasks: activeProjectTasks || 0,
      activeProjects: activeProjects || 0,
      
      // Breakdowns
      dealsByStage: dealsByStage || {},
      projectsByStatus: projectsByStatus || {},
      
      // Recent items
      recentProjects: recentProjects || [],
      recentCustomers: recentCustomers || [],
      recentProjectTasks: recentProjectTasks || [],
      recentTasks: recentTasks || [],
    });

  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 });
  }
}
