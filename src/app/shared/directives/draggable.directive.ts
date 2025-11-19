import {
  Directive,
  ElementRef,
  EventEmitter,
  HostBinding,
  HostListener,
  Input,
  Output,
  Renderer2,
  OnInit,
  OnDestroy
} from '@angular/core';
import { DragDropService, DragData } from '../services/drag-drop.service';

/**
 * Directive to make elements draggable using native HTML5 drag-and-drop
 * No CDK required, fully Electron-compatible
 *
 * Usage:
 * <div appDraggable [dragData]="myData" [dragType]="'item'">
 *   Drag me!
 * </div>
 */
@Directive({
  selector: '[appDraggable]',
  standalone: true
})
export class DraggableDirective implements OnInit, OnDestroy {
  /**
   * Data to transfer when dragging
   */
  @Input() dragData: any;

  /**
   * Type identifier for the dragged data
   */
  @Input() dragType?: string;

  /**
   * Effect allowed for the drag operation
   */
  @Input() dragEffect: 'copy' | 'move' | 'link' | 'copyMove' | 'copyLink' | 'linkMove' | 'all' | 'none' = 'move';

  /**
   * Disable dragging
   */
  @Input() dragDisabled = false;

  /**
   * CSS class to apply when dragging starts
   */
  @Input() dragActiveClass = 'dragging';

  /**
   * Emits when drag starts
   */
  @Output() dragStart = new EventEmitter<DragEvent>();

  /**
   * Emits when drag ends
   */
  @Output() dragEnd = new EventEmitter<DragEvent>();

  /**
   * Make element draggable
   */
  @HostBinding('attr.draggable')
  get draggable(): boolean {
    return !this.dragDisabled;
  }

  constructor(
    private elementRef: ElementRef<HTMLElement>,
    private renderer: Renderer2,
    private dragDropService: DragDropService
  ) {}

  ngOnInit(): void {
    // Set cursor style
    if (!this.dragDisabled) {
      this.renderer.setStyle(this.elementRef.nativeElement, 'cursor', 'grab');
    }
  }

  ngOnDestroy(): void {
    // Cleanup
    this.dragDropService.endDrag();
  }

  /**
   * Handle drag start event
   */
  @HostListener('dragstart', ['$event'])
  onDragStart(event: DragEvent): void {
    if (this.dragDisabled) {
      event.preventDefault();
      return;
    }

    // Set cursor to grabbing
    this.renderer.setStyle(this.elementRef.nativeElement, 'cursor', 'grabbing');

    // Add active class
    this.renderer.addClass(this.elementRef.nativeElement, this.dragActiveClass);

    // Prepare drag data
    const dragData: DragData = {
      data: this.dragData,
      type: this.dragType,
      effectAllowed: this.dragEffect
    };

    // Set effect allowed
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = this.dragEffect;
      // Set a text representation (required for Firefox)
      event.dataTransfer.setData('text/plain', JSON.stringify(dragData.data));
    }

    // Update service state
    this.dragDropService.startDrag(dragData);

    // Emit event
    this.dragStart.emit(event);
  }

  /**
   * Handle drag end event
   */
  @HostListener('dragend', ['$event'])
  onDragEnd(event: DragEvent): void {
    // Reset cursor
    this.renderer.setStyle(this.elementRef.nativeElement, 'cursor', 'grab');

    // Remove active class
    this.renderer.removeClass(this.elementRef.nativeElement, this.dragActiveClass);

    // Clear service state
    this.dragDropService.endDrag();

    // Emit event
    this.dragEnd.emit(event);
  }
}
