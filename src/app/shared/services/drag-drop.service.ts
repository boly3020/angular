import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Interface for drag data
 */
export interface DragData<T = any> {
  data: T;
  type?: string;
  effectAllowed?: 'copy' | 'move' | 'link' | 'copyMove' | 'copyLink' | 'linkMove' | 'all' | 'none';
}

/**
 * Service to manage drag-and-drop state across directives
 * Works without Angular CDK and is Electron-compatible
 */
@Injectable({
  providedIn: 'root'
})
export class DragDropService {
  private dragDataSubject = new BehaviorSubject<DragData | null>(null);
  private isDraggingSubject = new BehaviorSubject<boolean>(false);

  /**
   * Observable of current drag data
   */
  public dragData$: Observable<DragData | null> = this.dragDataSubject.asObservable();

  /**
   * Observable of drag state
   */
  public isDragging$: Observable<boolean> = this.isDraggingSubject.asObservable();

  /**
   * Get current drag data
   */
  get currentDragData(): DragData | null {
    return this.dragDataSubject.value;
  }

  /**
   * Check if currently dragging
   */
  get isDragging(): boolean {
    return this.isDraggingSubject.value;
  }

  /**
   * Start dragging with data
   */
  startDrag(data: DragData): void {
    this.dragDataSubject.next(data);
    this.isDraggingSubject.next(true);
  }

  /**
   * End dragging and clear data
   */
  endDrag(): void {
    this.dragDataSubject.next(null);
    this.isDraggingSubject.next(false);
  }

  /**
   * Check if dragged data matches expected type
   */
  isDataType(expectedType?: string): boolean {
    const currentData = this.currentDragData;
    if (!currentData) return false;
    if (!expectedType) return true;
    return currentData.type === expectedType;
  }
}
