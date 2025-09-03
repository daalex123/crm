// Debug utility for project progress calculation
// This helps troubleshoot progress calculation issues

export function debugProgressCalculation(
  totalTasks: number,
  completedTasks: number,
  inProgressTasks: number,
  totalMilestones: number = 0,
  completedMilestones: number = 0,
  inProgressMilestones: number = 0,
  estimatedHours: number = 0,
  actualHours: number = 0,
  budget: number = 0,
  spent: number = 0
) {
  console.log('=== Progress Calculation Debug ===');
  console.log('Input Data:');
  console.log(`  Tasks: ${completedTasks} completed, ${inProgressTasks} in progress, ${totalTasks} total`);
  console.log(`  Milestones: ${completedMilestones} completed, ${inProgressMilestones} in progress, ${totalMilestones} total`);
  console.log(`  Time: ${actualHours} actual / ${estimatedHours} estimated hours`);
  console.log(`  Budget: $${spent} spent / $${budget} budget`);
  console.log('');

  // Calculate task progress
  const taskProgress = totalTasks > 0 
    ? Math.round(((completedTasks + (inProgressTasks * 0.5)) / totalTasks) * 100)
    : 0;
  console.log(`Task Progress: ((${completedTasks} + ${inProgressTasks} × 0.5) / ${totalTasks}) × 100 = ${taskProgress}%`);

  // Calculate milestone progress
  const milestoneProgress = totalMilestones > 0 
    ? Math.round(((completedMilestones + (inProgressMilestones * 0.5)) / totalMilestones) * 100)
    : 0;
  console.log(`Milestone Progress: ((${completedMilestones} + ${inProgressMilestones} × 0.5) / ${totalMilestones}) × 100 = ${milestoneProgress}%`);

  // Calculate time progress
  const timeProgress = estimatedHours > 0 
    ? Math.min(Math.round((actualHours / estimatedHours) * 100), 100)
    : 0;
  console.log(`Time Progress: (${actualHours} / ${estimatedHours}) × 100 = ${timeProgress}%`);

  // Calculate budget progress
  const budgetProgress = budget > 0 
    ? Math.min(Math.round((spent / budget) * 100), 100)
    : 0;
  console.log(`Budget Progress: (${spent} / ${budget}) × 100 = ${budgetProgress}%`);

  // Calculate overall progress
  const weights = { tasks: 0.4, milestones: 0.3, time: 0.2, budget: 0.1 };
  let weightedSum = 0;
  let hasAnyData = false;

  if (totalTasks > 0) {
    weightedSum += taskProgress * weights.tasks;
    hasAnyData = true;
    console.log(`Adding task contribution: ${taskProgress}% × ${weights.tasks} = ${taskProgress * weights.tasks}%`);
  }

  if (totalMilestones > 0) {
    weightedSum += milestoneProgress * weights.milestones;
    hasAnyData = true;
    console.log(`Adding milestone contribution: ${milestoneProgress}% × ${weights.milestones} = ${milestoneProgress * weights.milestones}%`);
  }

  if (estimatedHours > 0) {
    weightedSum += timeProgress * weights.time;
    hasAnyData = true;
    console.log(`Adding time contribution: ${timeProgress}% × ${weights.time} = ${timeProgress * weights.time}%`);
  }

  if (budget > 0) {
    weightedSum += budgetProgress * weights.budget;
    hasAnyData = true;
    console.log(`Adding budget contribution: ${budgetProgress}% × ${weights.budget} = ${budgetProgress * weights.budget}%`);
  }

  const overallProgress = hasAnyData ? Math.round(weightedSum) : 0;
  console.log(`Overall Progress: ${overallProgress}%`);
  console.log('=== End Debug ===');

  return {
    taskProgress,
    milestoneProgress,
    timeProgress,
    budgetProgress,
    overallProgress
  };
}

// Test with your scenario
export function testYourScenario() {
  console.log('Testing your scenario: 2 tasks, 1 completed, 1 in progress');
  return debugProgressCalculation(2, 1, 1);
}
