
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PlanGeneratorComponent } from './components/plan-generator/plan-generator.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PlanGeneratorComponent]
})
export class AppComponent {}
