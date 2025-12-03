
export interface PlanStep {
  title: string;
  description: string;
  action_points: string[];
}

export interface ScalingPlan {
  title: string;
  introduction: string;
  steps: PlanStep[];
  conclusion: string;
}
