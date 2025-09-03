import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';
import { calculateProjectProgress } from '@/lib/project-progress';
import dayjs from 'dayjs';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to view reports
    try {
      const canViewReports = await hasPermission('projects.view_reports');
      if (!canViewReports) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const metric = searchParams.get('metric') || 'overview';

    // Get project details
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();

    if (projectError || !project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    let analytics: any = {};

    // Overview metrics
    if (metric === 'overview') {
      // Get comprehensive progress calculation
      const progressData = await calculateProjectProgress(id);

      // Get time entries
      const { data: timeEntries } = await supabase
        .from('project_time_entries')
        .select('duration_minutes, billable')
        .eq('project_id', id);

      // Get team members
      const { data: teamMembers } = await supabase
        .from('project_team_members')
        .select('is_active')
        .eq('project_id', id);

      const totalTime = timeEntries?.reduce((sum, entry) => sum + (entry.duration_minutes || 0), 0) || 0;
      const billableTime = timeEntries?.filter(entry => entry.billable).reduce((sum, entry) => sum + (entry.duration_minutes || 0), 0) || 0;

      const teamMembersCount = teamMembers?.length || 0;
      const activeMembers = teamMembers?.filter(m => m.is_active).length || 0;

      // Budget calculations
      const budget = project.budget || 0;
      const spent = project.actual_cost || 0;
      const remaining = budget - spent;
      const budgetUtilization = budget > 0 ? Math.round((spent / budget) * 100) : 0;

      // Timeline calculations
      const startDateObj = project.start_date ? dayjs(project.start_date) : dayjs(project.created_at);
      const endDateObj = project.end_date ? dayjs(project.end_date) : null;
      const today = dayjs();

      const daysElapsed = today.diff(startDateObj, 'day');
      const daysRemaining = endDateObj ? endDateObj.diff(today, 'day') : null;
      const totalDays = endDateObj ? endDateObj.diff(startDateObj, 'day') : null;
      const timelineProgress = totalDays ? Math.round((daysElapsed / totalDays) * 100) : 0;

      analytics = {
        progress: progressData.overallProgress,
        taskProgress: progressData.taskProgress,
        milestoneProgress: progressData.milestoneProgress,
        timeProgress: progressData.timeProgress,
        budgetProgress: progressData.budgetProgress,
        totalTasks: progressData.breakdown.tasks.total,
        completedTasks: progressData.breakdown.tasks.completed,
        inProgressTasks: progressData.breakdown.tasks.inProgress,
        pendingTasks: progressData.breakdown.tasks.pending,
        totalMilestones: progressData.breakdown.milestones.total,
        completedMilestones: progressData.breakdown.milestones.completed,
        totalTime,
        billableTime,
        teamMembers: teamMembersCount,
        activeMembers,
        budget,
        spent,
        remaining,
        budgetUtilization,
        daysElapsed,
        daysRemaining,
        timelineProgress,
        progressBreakdown: progressData.breakdown
      };
    }

    // Time tracking analytics
    if (metric === 'time') {
      const { data: timeEntries } = await supabase
        .from('project_time_entries')
        .select(`
          duration_minutes,
          billable,
          created_at,
          user:users!project_time_entries_user_id_fkey(id, full_name, email)
        `)
        .eq('project_id', id);

      const totalTime = timeEntries?.reduce((sum, entry) => sum + (entry.duration_minutes || 0), 0) || 0;
      const billableTime = timeEntries?.filter(entry => entry.billable).reduce((sum, entry) => sum + (entry.duration_minutes || 0), 0) || 0;

      // Calculate average time per day
      const daysSinceStart = project.start_date ? dayjs().diff(dayjs(project.start_date), 'day') : 1;
      const avgTimePerDay = Math.round(totalTime / daysSinceStart);

      // Group by user
      const timeByUser = timeEntries?.reduce((acc: any, entry: any) => {
        const userId = entry.user?.id || 'unknown';
        const userName = entry.user?.full_name || entry.user?.email || 'Unknown User';
        
        if (!acc[userId]) {
          acc[userId] = {
            user: userName,
            totalTime: 0,
            billableTime: 0,
            entries: 0
          };
        }
        
        acc[userId].totalTime += entry.duration_minutes || 0;
        if (entry.billable) {
          acc[userId].billableTime += entry.duration_minutes || 0;
        }
        acc[userId].entries += 1;
        
        return acc;
      }, {});

      analytics = {
        totalTime,
        billableTime,
        avgTimePerDay,
        timeByUser: Object.values(timeByUser || {})
      };
    }

    // Task performance analytics
    if (metric === 'tasks') {
      const { data: tasks } = await supabase
        .from('project_tasks')
        .select('status, due_date, created_at')
        .eq('project_id', id);

      const totalTasks = tasks?.length || 0;
      const completedTasks = tasks?.filter(t => t.status === 'completed').length || 0;
      const inProgressTasks = tasks?.filter(t => t.status === 'in_progress').length || 0;
      const overdueTasks = tasks?.filter(t => {
        if (!t.due_date || t.status === 'completed') return false;
        return dayjs(t.due_date).isBefore(dayjs(), 'day');
      }).length || 0;

      // Group by status
      const statusCounts = tasks?.reduce((acc: any, task) => {
        acc[task.status] = (acc[task.status] || 0) + 1;
        return acc;
      }, {});

      const tasksByStatus = Object.entries(statusCounts || {}).map(([status, count]) => ({
        status: status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' '),
        count,
        percentage: totalTasks > 0 ? Math.round((count as number / totalTasks) * 100) : 0
      }));

      analytics = {
        totalTasks,
        completedTasks,
        inProgressTasks,
        overdueTasks,
        tasksByStatus
      };
    }

    // Team performance analytics
    if (metric === 'team') {
      const { data: teamMembers } = await supabase
        .from('project_team_members')
        .select(`
          is_active,
          user:users!project_team_members_user_id_fkey(id, full_name, email)
        `)
        .eq('project_id', id);

      const { data: tasks } = await supabase
        .from('project_tasks')
        .select(`
          status,
          assigned_to,
          assigned_user:users!project_tasks_assigned_to_fkey(id, full_name, email)
        `)
        .eq('project_id', id);

      const { data: timeEntries } = await supabase
        .from('project_time_entries')
        .select(`
          duration_minutes,
          user:users!project_time_entries_user_id_fkey(id, full_name, email)
        `)
        .eq('project_id', id);

      const teamMembersCount = teamMembers?.length || 0;
      const activeMembers = teamMembers?.filter(m => m.is_active).length || 0;
      const avgTasksPerMember = teamMembersCount > 0 ? Math.round((tasks?.length || 0) / teamMembersCount) : 0;

      // Calculate team performance
      const teamPerformance = teamMembers?.map((member: any) => {
        const userId = member.user?.id;
        const userName = member.user?.full_name || member.user?.email || 'Unknown User';
        
        const assignedTasks = tasks?.filter(t => t.assigned_to === userId) || [];
        const completedTasks = assignedTasks.filter(t => t.status === 'completed');
        const completionRate = assignedTasks.length > 0 ? Math.round((completedTasks.length / assignedTasks.length) * 100) : 0;
        
        const timeLogged = timeEntries?.filter((t: any) => t.user?.id === userId).reduce((sum: number, entry: any) => sum + (entry.duration_minutes || 0), 0) || 0;
        
        return {
          member: userName,
          tasksAssigned: assignedTasks.length,
          tasksCompleted: completedTasks.length,
          completionRate,
          timeLogged
        };
      });

      analytics = {
        teamMembers: teamMembersCount,
        activeMembers,
        avgTasksPerMember,
        teamPerformance
      };
    }

    // Budget analysis
    if (metric === 'budget') {
      const budget = project.budget || 0;
      const spent = project.actual_cost || 0;
      const remaining = budget - spent;
      const budgetUtilization = budget > 0 ? Math.round((spent / budget) * 100) : 0;

      // Simple cost breakdown (you could enhance this with more detailed categories)
      const costBreakdown = [
        { category: 'Labor', amount: spent * 0.7, percentage: 70 },
        { category: 'Materials', amount: spent * 0.2, percentage: 20 },
        { category: 'Other', amount: spent * 0.1, percentage: 10 }
      ];

      analytics = {
        budget,
        spent,
        remaining,
        budgetUtilization,
        costBreakdown
      };
    }

    return NextResponse.json(analytics);

  } catch (error) {
    console.error('Error in project analytics GET:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
