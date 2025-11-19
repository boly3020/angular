import {
  Directive,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  Renderer2,
  OnInit
} from '@angular/core';
import { DragDropService } from '../services/drag-drop.service';

/**
 * Event emitted when item is dropped
 */
export interface DropEvent<T = any> {
  data: T;
  type?: string;
  event: DragEvent;
}

/**
 * Directive to make elements droppable using native HTML5 drag-and-drop
 * No CDK required, fully Electron-compatible
 *
 * Usage:
 * <div appDroppable
 *      [acceptType]="'item'"
 *      (itemDropped)="onDrop($event)">
 *   Drop here!
 * </div>
 */
@Directive({
  selector: '[appDroppable]',
  standalone: true
})
export class DroppableDirective implements OnInit {
  /**
   * Type of draggable items this zone accepts
   * If not specified, accepts all types
   */
  @Input() acceptType?: string;

  /**
   * Disable dropping
   */
  @Input() dropDisabled = false;

  /**
   * CSS class to apply when dragging over
   */
  @Input() dropActiveClass = 'drop-over';

  /**
   * CSS class to apply when drop is allowed
   */
  @Input() dropAllowedClass = 'drop-allowed';

  /**
   * CSS class to apply when drop is not allowed
   */
  @Input() dropNotAllowedClass = 'drop-not-allowed';

  /**
   * Emits when valid item is dropped
   */
  @Output() itemDropped = new EventEmitter<DropEvent>();

  /**
   * Emits when drag enters the drop zone
   */
  @Output() dragEnter = new EventEmitter<DragEvent>();

  /**
   * Emits when drag leaves the drop zone
   */
  @Output() dragLeave = new EventEmitter<DragEvent>();

  private dragOverCount = 0;

  constructor(
    private elementRef: ElementRef<HTMLElement>,
    private renderer: Renderer2,
    private dragDropService: DragDropService
  ) {}

  ngOnInit(): void {
    // Add visual indicator that this is a drop zone
    this.renderer.setStyle(this.elementRef.nativeElement, 'position', 'relative');
  }

  /**
   * Check if current drag data is acceptable
   */
  private isAcceptable(): boolean {
    if (this.dropDisabled) return false;
    return this.dragDropService.isDataType(this.acceptType);
  }

  /**
   * Handle drag enter event
   */
  @HostListener('dragenter', ['$event'])
  onDragEnter(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    this.dragOverCount++;

    if (this.dragOverCount === 1) {
      const acceptable = this.isAcceptable();

      // Add appropriate class
      this.renderer.addClass(this.elementRef.nativeElement, this.dropActiveClass);

      if (acceptable) {
        this.renderer.addClass(this.elementRef.nativeElement, this.dropAllowedClass);
        if (event.dataTransfer) {
          event.dataTransfer.dropEffect = 'move';
        }
      } else {
        this.renderer.addClass(this.elementRef.nativeElement, this.dropNotAllowedClass);
        if (event.dataTransfer) {
          event.dataTransfer.dropEffect = 'none';
        }
      }

      this.dragEnter.emit(event);
    }
  }

  /**
   * Handle drag over event (required to enable dropping)
   */
  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    if (this.isAcceptable() && event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    } else if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'none';
    }
  }

  /**
   * Handle drag leave event
   */
  @HostListener('dragleave', ['$event'])
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    this.dragOverCount--;

    if (this.dragOverCount === 0) {
      // Remove all classes
      this.renderer.removeClass(this.elementRef.nativeElement, this.dropActiveClass);
      this.renderer.removeClass(this.elementRef.nativeElement, this.dropAllowedClass);
      this.renderer.removeClass(this.elementRef.nativeElement, this.dropNotAllowedClass);

      this.dragLeave.emit(event);
    }
  }

  /**
   * Handle drop event
   */
  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    // Reset counter
    this.dragOverCount = 0;

    // Remove all classes
    this.renderer.removeClass(this.elementRef.nativeElement, this.dropActiveClass);
    this.renderer.removeClass(this.elementRef.nativeElement, this.dropAllowedClass);
    this.renderer.removeClass(this.elementRef.nativeElement, this.dropNotAllowedClass);

    // Only emit if drop is acceptable
    if (this.isAcceptable()) {
      const dragData = this.dragDropService.currentDragData;

      if (dragData) {
        const dropEvent: DropEvent = {
          data: dragData.data,
          type: dragData.type,
          event
        };

        this.itemDropped.emit(dropEvent);
      }
    }
  }
}
