import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DraggableDirective } from '../../shared/directives/draggable.directive';
import { DroppableDirective, DropEvent } from '../../shared/directives/droppable.directive';

interface DragItem {
  id: number;
  name: string;
  color: string;
}

@Component({
  selector: 'app-drag-drop-demo',
  standalone: true,
  imports: [CommonModule, DraggableDirective, DroppableDirective],
  templateUrl: './drag-drop-demo.component.html',
  styleUrls: ['./drag-drop-demo.component.css']
})
export class DragDropDemoComponent {
  availableItems: DragItem[] = [
    { id: 1, name: 'Item 1', color: '#FF6B6B' },
    { id: 2, name: 'Item 2', color: '#4ECDC4' },
    { id: 3, name: 'Item 3', color: '#45B7D1' },
    { id: 4, name: 'Item 4', color: '#FFA07A' },
    { id: 5, name: 'Item 5', color: '#98D8C8' }
  ];

  selectedItems: DragItem[] = [];

  onItemDropped(event: DropEvent<DragItem>, targetList: 'available' | 'selected'): void {
    const droppedItem = event.data;

    if (targetList === 'selected') {
      // Move from available to selected
      const index = this.availableItems.findIndex(item => item.id === droppedItem.id);
      if (index !== -1) {
        this.availableItems.splice(index, 1);
        this.selectedItems.push(droppedItem);
      }
    } else {
      // Move from selected to available
      const index = this.selectedItems.findIndex(item => item.id === droppedItem.id);
      if (index !== -1) {
        this.selectedItems.splice(index, 1);
        this.availableItems.push(droppedItem);
      }
    }
  }

  trackById(index: number, item: DragItem): number {
    return item.id;
  }
}
