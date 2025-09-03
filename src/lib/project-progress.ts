import { createClient } from '@/lib/supabase/server';

export interface ProgressCalculation {
  overallProgress: number;
  taskProgress: number;
  milestoneProgress: number;
  timeProgress: number;
  budgetProgress: number;
  breakdown: {
    tasks: {
      total: number;
      completed: number;
      inProgress: number;
      pending: number;
    };
    milestones: {
      total: number;
      completed: number;
      inProgress: number;
      pending: number;
    };
    time: {
      estimatedHours: number;
      actualHours: number;
      progress: number;
    };
    budget: {
      budget: number;
      spent: number;
      progress: number;
    };
  };
}

export async function calculateProjectProgress(projectId: string): Promise<ProgressCalculation> {
  const supabase = await createClient();

  // Get project details
  const { data: project } = await supabase
    .from('projects')
    .select('budget, actual_cost, start_date, end_date, created_at')
    .eq('id', projectId)
    .single();

  // Get all tasks
  const { data: tasks } = await supabase
    .from('project_tasks')
    .select('status, estimated_hours, actual_hours')
    .eq('project_id', projectId);

  // Get all milestones
  const { data: milestones } = await supabase
    .from('project_milestones')
    .select('status')
    .eq('project_id', projectId);

  // Calculate task progress
  const totalTasks = tasks?.length || 0;
  const completedTasks = tasks?.filter(t => t.status === 'completed').length || 0;
  const inProgressTasks = tasks?.filter(t => t.status === 'in_progress').length || 0;
  const pendingTasks = tasks?.filter(t => t.status === 'todo').length || 0;
  
  // Task progress with weighted calculation (in_progress tasks count as 50% complete)
  const taskProgress = totalTasks > 0 
    ? Math.round(((completedTasks + (inProgressTasks * 0.5)) / totalTasks) * 100)
    : 0;

  // Calculate milestone progress
  const totalMilestones = milestones?.length || 0;
  const completedMilestones = milestones?.filter(m => m.status === 'completed').length || 0;
  const inProgressMilestones = milestones?.filter(m => m.status === 'in_progress').length || 0;
  const pendingMilestones = milestones?.filter(m => m.status === 'pending').length || 0;
  
  // Milestone progress with weighted calculation
  const milestoneProgress = totalMilestones > 0 
    ? Math.round(((completedMilestones + (inProgressMilestones * 0.5)) / totalMilestones) * 100)
    : 0;

  // Calculate time progress
  const estimatedHours = tasks?.reduce((sum, task) => sum + (task.estimated_hours || 0), 0) || 0;
  const actualHours = tasks?.reduce((sum, task) => sum + (task.actual_hours || 0), 0) || 0;
  const timeProgress = estimatedHours > 0 
    ? Math.min(Math.round((actualHours / estimatedHours) * 100), 100)
    : 0;

  // Calculate budget progress (spending progress, not completion)
  const budget = project?.budget || 0;
  const spent = project?.actual_cost || 0;
  const budgetProgress = budget > 0 
    ? Math.min(Math.round((spent / budget) * 100), 100)
    : 0;

  // Calculate overall progress using weighted average
  // Weights: Tasks (40%), Milestones (30%), Time (20%), Budget (10%)
  const weights = {
    tasks: 0.4,
    milestones: 0.3,
    time: 0.2,
    budget: 0.1
  };

  // Only include components that have data
  let totalWeight = 0;
  let weightedSum = 0;

  if (totalTasks > 0) {
    weightedSum += taskProgress * weights.tasks;
    totalWeight += weights.tasks;
  }

  if (totalMilestones > 0) {
    weightedSum += milestoneProgress * weights.milestones;
    totalWeight += weights.milestones;
  }

  if (estimatedHours > 0) {
    weightedSum += timeProgress * weights.time;
    totalWeight += weights.time;
  }

  if (budget > 0) {
    weightedSum += budgetProgress * weights.budget;
    totalWeight += weights.budget;
  }

  // If no components have data, default to 0
  const overallProgress = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;

  return {
    overallProgress,
    taskProgress,
    milestoneProgress,
    timeProgress,
    budgetProgress,
    breakdown: {
      tasks: {
        total: totalTasks,
        completed: completedTasks,
        inProgress: inProgressTasks,
        pending: pendingTasks
      },
      milestones: {
        total: totalMilestones,
        completed: completedMilestones,
        inProgress: inProgressMilestones,
        pending: pendingMilestones
      },
      time: {
        estimatedHours,
        actualHours,
        progress: timeProgress
      },
      budget: {
        budget,
        spent,
        progress: budgetProgress
      }
    }
  };
}

export async function updateProjectProgress(projectId: string): Promise<number> {
  const supabase = await createClient();
  
  const progressData = await calculateProjectProgress(projectId);
  
  // Update the project's progress in the database
  const { error } = await supabase
    .from('projects')
    .update({ 
      progress: progressData.overallProgress,
      updated_at: new Date().toISOString()
    })
    .eq('id', projectId);

  if (error) {
    console.error('Error updating project progress:', error);
    throw error;
  }

  return progressData.overallProgress;
}

export async function getProjectProgressBreakdown(projectId: string): Promise<ProgressCalculation> {
  return await calculateProjectProgress(projectId);
}
