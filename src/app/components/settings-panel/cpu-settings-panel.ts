import {Component, Input, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {CpuService} from '../../services/cpu';
import {FormsModule} from '@angular/forms';
import {DisplayFormat} from '../../models/display-format';
import {map, Observable} from 'rxjs';

@Component({
  selector: 'app-cpu-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './cpu-settings-panel.html',
  styleUrl: './cpu-settings-panel.css'
})
export class CpuSettingsComponent implements OnInit {
  /** The {@link CpuService} instance managed by this {@link CpuSettingsComponent}*/
  @Input() cpuService!: CpuService;

  /** Control property; ms between instruction cycles */
  protected executionSpeed: number = 100;

  protected readonly DisplayFormat = DisplayFormat;
  protected readonly Object = Object;

  constructor() {}

  public ngOnInit(): void {
    this.executionSpeed = this.cpuService.speed;
  }

  /**
   * Updates the CPU execution speed.
   */
  protected updateSpeed(): void {
    this.cpuService.speed = this.executionSpeed;
  }

  /**
   * Changes the display format for register values.
   *
   * @param format The format to display ('Decimal', 'Hexadecimal', or 'Binary')
   */
  protected changeFormat(format: DisplayFormat): void {
    this.cpuService.updateDisplayFormat(format);
  }

  /**
   * Gets the CSS class for a format button based on whether it's selected.
   *
   * @param format The {@link DisplayFormat} to check
   * @returns The CSS class for the button
   */
  protected getFormatButtonClass(format: DisplayFormat): Observable<string> {
    return this.cpuService.displayFormat.pipe(
      map(f => f === format ? 'btn-primary' : 'btn-secondary')
    )
  }
}
