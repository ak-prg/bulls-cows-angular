import { Component, computed, ElementRef, inject, viewChild } from '@angular/core';
import { StateService } from '../../services/state-service';
import { DatePipe } from '@angular/common';
import { TOP_LENGTH } from '../../constants/constants';
import { RoundStat } from '../../models/game.model';
import { getCategoryKey } from '../../utils/state-utils';

@Component({
  imports: [DatePipe],
  selector: 'app-records-modal',
  styleUrl: './records-modal.scss',
  templateUrl: './records-modal.html',
})
export class RecordsModal {
  private readonly state = inject(StateService);

  protected readonly topLength = TOP_LENGTH;

  protected readonly records = computed(() => {
    return (
      this.state.statistics()[getCategoryKey(this.state.secretLength(), this.state.radix())] ??
      []
        .filter(
          (el: RoundStat) =>
            el.radix === this.state.radix() && el.secretLength === this.state.secretLength(),
        )
        .slice(0, TOP_LENGTH)
    );
  });

  protected readonly option = computed(
    () => `Length: ${this.state.secretLength()} Base: ${this.state.radix()}`,
  );

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialogRecords');

  show() {
    this.dialog().nativeElement.showModal();
  }

  protected hide() {
    this.dialog().nativeElement.close();
  }

  protected onBackdropClick(event: MouseEvent) {
    if (event.target === this.dialog().nativeElement) this.hide();
  }
}
