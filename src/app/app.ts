import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CpuSimulator } from './components/cpu-simulator/cpu-simulator';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CpuSimulator],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('informatiklabor-simple-cpu');
}
