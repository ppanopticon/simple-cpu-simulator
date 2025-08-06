import { Routes } from '@angular/router';
import {CpuSimulator} from './components/cpu-simulator/cpu-simulator';
import {HelpView} from './components/help-view/help-view';

export const routes: Routes =  [
  { path: '', component: CpuSimulator },
  { path: 'help', component: HelpView },
  { path: '**', redirectTo: '' }
];
