
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { GeminiService } from '../../services/gemini.service';
import { LeadService } from '../../services/lead.service';
import { ScalingPlan } from '../../models/scaling-plan.model';

type FormState = 'idle' | 'loading' | 'success' | 'error';

@Component({
  selector: 'app-plan-generator',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './plan-generator.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanGeneratorComponent {
  private fb = inject(FormBuilder);
  private geminiService = inject(GeminiService);
  private leadService = inject(LeadService);

  formState = signal<FormState>('idle');
  generatedPlan = signal<ScalingPlan | null>(null);
  errorMessage = signal<string>('');

  revenueOptions = [
    '$0 - $1,000 / month',
    '$1,000 - $3,000 / month',
    '$3,000 - $5,000 / month',
    '$5,000 - $10,000 / month',
    '$10,000+ / month',
  ];

  detailsForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    revenue: [this.revenueOptions[0], Validators.required],
  });

  async onSubmit(): Promise<void> {
    if (this.detailsForm.invalid) {
      return;
    }

    this.formState.set('loading');
    this.errorMessage.set('');
    this.generatedPlan.set(null);

    const { name, email, revenue } = this.detailsForm.value;

    if (!name || !email || !revenue) {
        this.errorMessage.set('All fields are required.');
        this.formState.set('error');
        return;
    }

    try {
      // Send lead in background, don't wait for it
      this.leadService.sendLead(name, email, revenue);

      // Generate and wait for the plan
      const plan = await this.geminiService.generateScalingPlan(name, revenue);
      this.generatedPlan.set(plan);
      this.formState.set('success');

    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred.';
      this.errorMessage.set(message);
      this.formState.set('error');
    }
  }

  resetForm(): void {
    this.formState.set('idle');
    this.detailsForm.reset({
        name: '',
        email: '',
        revenue: this.revenueOptions[0]
    });
  }
}
