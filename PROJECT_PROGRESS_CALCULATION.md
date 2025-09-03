# Project Progress Calculation System

## Overview

The project progress calculation system provides a comprehensive and intelligent way to track project completion based on multiple factors. Instead of relying on a simple task completion percentage, it uses a weighted approach that considers tasks, milestones, time tracking, and budget utilization.

## How Progress is Calculated

### 1. **Task Progress (40% weight)**
- **Completed Tasks**: Count as 100% complete
- **In Progress Tasks**: Count as 50% complete (weighted)
- **Pending/Todo Tasks**: Count as 0% complete
- **Formula**: `((completed + in_progress * 0.5) / total_tasks) * 100`

### 2. **Milestone Progress (30% weight)**
- **Completed Milestones**: Count as 100% complete
- **In Progress Milestones**: Count as 50% complete (weighted)
- **Pending Milestones**: Count as 0% complete
- **Formula**: `((completed + in_progress * 0.5) / total_milestones) * 100`

### 3. **Time Progress (20% weight)**
- Based on actual hours vs estimated hours
- **Formula**: `(actual_hours / estimated_hours) * 100` (capped at 100%)
- Helps track if the project is on schedule

### 4. **Budget Progress (10% weight)**
- Based on actual spending vs budget
- **Formula**: `(spent / budget) * 100` (capped at 100%)
- Indicates budget utilization progress

### 5. **Overall Progress Calculation**
```
Overall Progress = (Task Progress × 0.4) + (Milestone Progress × 0.3) + (Time Progress × 0.2) + (Budget Progress × 0.1)
```

## Automatic Progress Updates

The system automatically updates project progress when:

1. **Tasks are updated** (status changes, completion, etc.)
2. **Milestones are updated** (status changes, completion, etc.)
3. **Time entries are added** (affects time progress)
4. **Budget is updated** (affects budget progress)

## Manual Progress Updates

Users can manually trigger progress recalculation using the "Update Progress" button in the project details view. This is useful when:

- You want to refresh progress after bulk changes
- You suspect the progress might be out of sync
- You want to see the latest calculated progress

## Progress Breakdown Display

The analytics dashboard shows:

### Overall Progress Card
- **Overall Progress**: The calculated weighted average
- **Component Breakdown**: Shows individual progress for tasks, milestones, time, and budget

### Detailed Breakdown Cards
- **Task Progress Breakdown**: Total, completed, and in-progress tasks with visual progress bar
- **Milestone Progress Breakdown**: Total, completed, and in-progress milestones with visual progress bar

## API Endpoints

### Get Progress Breakdown
```
GET /api/projects/{id}/progress
```
Returns detailed progress calculation including all components and breakdowns.

### Update Progress
```
POST /api/projects/{id}/progress
```
Manually triggers progress recalculation and updates the project's progress field.

## Database Schema

The `projects` table includes:
- `progress` (INTEGER): Overall progress percentage (0-100)
- `budget` (DECIMAL): Project budget
- `actual_cost` (DECIMAL): Actual spending

The `project_tasks` table includes:
- `status`: Task status (todo, in_progress, review, completed, cancelled)
- `estimated_hours`: Estimated time for the task
- `actual_hours`: Actual time spent on the task

The `project_milestones` table includes:
- `status`: Milestone status (pending, in_progress, completed, cancelled)

## Benefits of This Approach

1. **More Accurate**: Considers multiple factors, not just task completion
2. **Weighted Importance**: Tasks and milestones have higher weight than time/budget
3. **Real-time Updates**: Progress updates automatically as work progresses
4. **Transparent**: Users can see exactly how progress is calculated
5. **Flexible**: Can be manually updated when needed
6. **Comprehensive**: Provides detailed breakdowns for better project insights

## Example Calculation

Consider a project with:
- 10 tasks: 6 completed, 2 in progress, 2 pending
- 4 milestones: 2 completed, 1 in progress, 1 pending
- 100 estimated hours, 60 actual hours
- $10,000 budget, $3,000 spent

**Calculations:**
- Task Progress: ((6 + 2×0.5) / 10) × 100 = 70%
- Milestone Progress: ((2 + 1×0.5) / 4) × 100 = 62.5%
- Time Progress: (60 / 100) × 100 = 60%
- Budget Progress: (3000 / 10000) × 100 = 30%

**Overall Progress:**
(70 × 0.4) + (62.5 × 0.3) + (60 × 0.2) + (30 × 0.1) = 28 + 18.75 + 12 + 3 = **61.75%**

## Troubleshooting

### Progress Not Updating
1. Check if tasks/milestones have the correct status values
2. Verify that the database triggers are working
3. Try manual progress update using the "Update Progress" button

### Progress Seems Incorrect
1. Review the progress breakdown in analytics
2. Check if all components have data (tasks, milestones, etc.)
3. Verify that the weights are appropriate for your project type

### Performance Issues
- Progress calculation is optimized but may take a moment for large projects
- Consider running progress updates during off-peak hours for very large projects
