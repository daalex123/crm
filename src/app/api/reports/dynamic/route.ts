import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions-server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error('Authentication error:', authError);
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('User authenticated for reports:', user.id);

    // Check permissions - simplified for now
    // For now, allow all authenticated users to view reports
    // TODO: Implement proper permission checking when user_permissions table is set up
    console.log('User authenticated for reports:', user.id);

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const projectId = searchParams.get('projectId');

    // Build date filter
    let dateFilter = '';
    if (startDate && endDate) {
      dateFilter = `AND created_at >= '${startDate}' AND created_at <= '${endDate}'`;
    }

    // Build project filter
    let projectFilter = '';
    if (projectId) {
      projectFilter = `AND id = '${projectId}'`;
    }

    // Fetch projects with progress data
    console.log('Fetching projects...');
    const { data: projects, error: projectsError } = await supabase
      .from('projects')
      .select(`
        id,
        name,
        status,
        progress,
        budget,
        actual_cost,
        start_date,
        end_date,
        created_at,
        updated_at
      `)
      .order('created_at', { ascending: false });

    if (projectsError) {
      console.error('Error fetching projects:', projectsError);
      return NextResponse.json({ error: 'Failed to fetch projects', details: projectsError.message }, { status: 500 });
    }

    console.log('Projects fetched:', projects?.length || 0);

    // Fetch project tasks for progress calculation
    console.log('Fetching project tasks...');
    const { data: projectTasks, error: tasksError } = await supabase
      .from('project_tasks')
      .select(`
        id,
        project_id,
        status,
        created_at,
        updated_at
      `);

    if (tasksError) {
      console.error('Error fetching project tasks:', tasksError);
      return NextResponse.json({ error: 'Failed to fetch project tasks', details: tasksError.message }, { status: 500 });
    }

    console.log('Project tasks fetched:', projectTasks?.length || 0);

    // Fetch deals for revenue data
    console.log('Fetching deals...');
    const { data: deals, error: dealsError } = await supabase
      .from('deals')
      .select(`
        id,
        title,
        value,
        stage,
        expected_close_date,
        created_at
      `)
      .order('created_at', { ascending: false });

    if (dealsError) {
      console.error('Error fetching deals:', dealsError);
      return NextResponse.json({ error: 'Failed to fetch deals', details: dealsError.message }, { status: 500 });
    }

    console.log('Deals fetched:', deals?.length || 0);

    // Process project progress data
    const projectProgressData = projects.map(project => {
      const projectTasksForProject = projectTasks.filter(task => task.project_id === project.id);
      const completedTasks = projectTasksForProject.filter(task => task.status === 'completed').length;
      const totalTasks = projectTasksForProject.length;
      const calculatedProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : project.progress;

      return {
        id: project.id,
        name: project.name,
        status: project.status,
        progress: Math.round(calculatedProgress),
        budget: Number(project.budget) || 0,
        actualCost: Number(project.actual_cost) || 0,
        startDate: project.start_date,
        endDate: project.end_date,
        createdAt: project.created_at,
        totalTasks,
        completedTasks,
        budgetUtilization: project.budget > 0 ? ((Number(project.actual_cost) || 0) / Number(project.budget)) * 100 : 0
      };
    });

    // Process revenue data by month
    const revenueByMonth: Array<{
      month: string;
      monthName: string;
      revenue: number;
      dealCount: number;
      deals: Array<{
        id: string;
        title: string;
        value: number;
      }>;
    }> = [];
    const currentDate = new Date();
    const months: Array<{
      month: string;
      monthName: string;
    }> = [];
    
    // Generate last 12 months
    for (let i = 11; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      months.push({
        month: date.toISOString().substring(0, 7), // YYYY-MM format
        monthName: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      });
    }

    // Calculate revenue for each month
    months.forEach(({ month, monthName }) => {
      const monthDeals = deals.filter(deal => {
        const dealDate = new Date(deal.expected_close_date);
        const dealMonth = dealDate.toISOString().substring(0, 7);
        return dealMonth === month && deal.stage === 'closed-won';
      });

      const monthlyRevenue = monthDeals.reduce((sum, deal) => sum + (Number(deal.value) || 0), 0);
      const dealCount = monthDeals.length;

      revenueByMonth.push({
        month,
        monthName,
        revenue: monthlyRevenue,
        dealCount,
        deals: monthDeals.map(deal => ({
          id: deal.id,
          title: deal.title,
          value: Number(deal.value) || 0
        }))
      });
    });

    // Calculate project status distribution
    const projectStatusData = projects.reduce((acc, project) => {
      acc[project.status] = (acc[project.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calculate deals by stage distribution
    const dealsByStage = deals.reduce((acc, deal) => {
      acc[deal.stage] = (acc[deal.stage] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calculate revenue by project
    const revenueByProject = projectProgressData.map(project => ({
      id: project.id,
      name: project.name,
      budget: project.budget,
      actualCost: project.actualCost,
      progress: project.progress,
      status: project.status,
      budgetUtilization: project.budgetUtilization
    }));

    // Calculate summary statistics
    const totalProjects = projects.length;
    const activeProjects = projects.filter(p => p.status === 'active').length;
    const completedProjects = projects.filter(p => p.status === 'completed').length;
    const totalBudget = projects.reduce((sum, p) => sum + (Number(p.budget) || 0), 0);
    const totalActualCost = projects.reduce((sum, p) => sum + (Number(p.actual_cost) || 0), 0);
    const totalRevenue = deals
      .filter(d => d.stage === 'closed-won')
      .reduce((sum, d) => sum + (Number(d.value) || 0), 0);

    const averageProgress = totalProjects > 0 
      ? Math.round(projectProgressData.reduce((sum, p) => sum + p.progress, 0) / totalProjects)
      : 0;

    const response = {
      projectProgress: projectProgressData,
      revenueByMonth,
      projectStatusData,
      dealsByStage,
      revenueByProject,
      totalCustomers: 0, // TODO: Add customer count when customers table is available
      totalDeals: deals.length,
      totalRevenue,
      activeTasks: projectTasks.filter(task => task.status === 'in_progress').length,
      recentActivities: [], // TODO: Add recent activities when activities table is available
      summary: {
        totalProjects,
        activeProjects,
        completedProjects,
        totalBudget,
        totalActualCost,
        totalRevenue,
        averageProgress,
        budgetUtilization: totalBudget > 0 ? (totalActualCost / totalBudget) * 100 : 0
      }
    };

    console.log('Response data summary:', {
      projectProgressCount: projectProgressData.length,
      revenueByMonthCount: revenueByMonth.length,
      totalProjects,
      totalRevenue
    });

    return NextResponse.json(response);

  } catch (error) {
    console.error('Dynamic reports API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
