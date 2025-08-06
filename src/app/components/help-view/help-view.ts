import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-help-view',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './help-view.html',
  styleUrl: './help-view.css'
})
export class HelpView {

}
