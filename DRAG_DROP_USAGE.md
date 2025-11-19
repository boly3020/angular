# Custom Drag & Drop for Angular

A lightweight, CDK-free drag-and-drop implementation for Angular that works seamlessly with Electron.

## Features

- ✅ **No Angular CDK dependency** - Lightweight and minimal
- ✅ **Native HTML5 Drag & Drop API** - Browser-native performance
- ✅ **Fully Electron compatible** - No injected layers or overlays
- ✅ **Type-safe** - Full TypeScript support with generics
- ✅ **Standalone directives** - Works with Angular's standalone components
- ✅ **Customizable** - Flexible styling and behavior options
- ✅ **Observable-based** - Reactive state management with RxJS

## Installation

No installation needed! The directives are already part of your project.

## Quick Start

### 1. Import the Directives

```typescript
import { DraggableDirective } from './shared/directives/draggable.directive';
import { DroppableDirective } from './shared/directives/droppable.directive';

@Component({
  selector: 'app-my-component',
  standalone: true,
  imports: [DraggableDirective, DroppableDirective],
  // ...
})
export class MyComponent { }
```

### 2. Make Elements Draggable

```html
<div appDraggable
     [dragData]="myData"
     [dragType]="'item'">
  Drag me!
</div>
```

### 3. Create Drop Zones

```html
<div appDroppable
     [acceptType]="'item'"
     (itemDropped)="onDrop($event)">
  Drop here!
</div>
```

## API Reference

### DraggableDirective

Makes elements draggable.

#### Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `dragData` | `any` | - | Data to transfer when dragging |
| `dragType` | `string` | `undefined` | Type identifier for the dragged data |
| `dragEffect` | `'copy' \| 'move' \| 'link' \| ...` | `'move'` | Drag effect for the operation |
| `dragDisabled` | `boolean` | `false` | Disable dragging |
| `dragActiveClass` | `string` | `'dragging'` | CSS class applied when dragging |

#### Outputs

| Output | Type | Description |
|--------|------|-------------|
| `dragStart` | `EventEmitter<DragEvent>` | Emits when drag starts |
| `dragEnd` | `EventEmitter<DragEvent>` | Emits when drag ends |

#### Example

```html
<div appDraggable
     [dragData]="user"
     [dragType]="'user'"
     [dragEffect]="'copy'"
     [dragDisabled]="!canDrag"
     [dragActiveClass]="'is-dragging'"
     (dragStart)="onDragStart($event)"
     (dragEnd)="onDragEnd($event)">
  {{ user.name }}
</div>
```

### DroppableDirective

Makes elements droppable.

#### Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `acceptType` | `string` | `undefined` | Type of items this zone accepts (if not specified, accepts all) |
| `dropDisabled` | `boolean` | `false` | Disable dropping |
| `dropActiveClass` | `string` | `'drop-over'` | CSS class when dragging over |
| `dropAllowedClass` | `string` | `'drop-allowed'` | CSS class when drop is allowed |
| `dropNotAllowedClass` | `string` | `'drop-not-allowed'` | CSS class when drop is not allowed |

#### Outputs

| Output | Type | Description |
|--------|------|-------------|
| `itemDropped` | `EventEmitter<DropEvent>` | Emits when valid item is dropped |
| `dragEnter` | `EventEmitter<DragEvent>` | Emits when drag enters zone |
| `dragLeave` | `EventEmitter<DragEvent>` | Emits when drag leaves zone |

#### Example

```html
<div appDroppable
     [acceptType]="'user'"
     [dropDisabled]="!canDrop"
     [dropActiveClass]="'drop-active'"
     [dropAllowedClass]="'drop-ok'"
     [dropNotAllowedClass]="'drop-forbidden'"
     (itemDropped)="onDrop($event)"
     (dragEnter)="onEnter($event)"
     (dragLeave)="onLeave($event)">
  Drop zone
</div>
```

### DragDropService

Injectable service for managing drag state.

#### Properties

| Property | Type | Description |
|----------|------|-------------|
| `dragData$` | `Observable<DragData \| null>` | Observable of current drag data |
| `isDragging$` | `Observable<boolean>` | Observable of drag state |
| `currentDragData` | `DragData \| null` | Get current drag data |
| `isDragging` | `boolean` | Check if currently dragging |

#### Methods

| Method | Description |
|--------|-------------|
| `startDrag(data: DragData)` | Start dragging with data |
| `endDrag()` | End dragging and clear data |
| `isDataType(type?: string)` | Check if dragged data matches type |

#### Example

```typescript
constructor(private dragDropService: DragDropService) {
  this.dragDropService.isDragging$.subscribe(isDragging => {
    console.log('Dragging:', isDragging);
  });
}
```

## Usage Examples

### Example 1: Simple List Reordering

```typescript
@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, DraggableDirective, DroppableDirective],
  template: `
    <div appDroppable (itemDropped)="onDrop($event)">
      <div *ngFor="let item of items"
           appDraggable
           [dragData]="item">
        {{ item.name }}
      </div>
    </div>
  `
})
export class ListComponent {
  items = [
    { id: 1, name: 'Item 1' },
    { id: 2, name: 'Item 2' },
    { id: 3, name: 'Item 3' }
  ];

  onDrop(event: DropEvent) {
    // Reorder logic here
  }
}
```

### Example 2: Multiple Drop Zones with Type Checking

```typescript
@Component({
  selector: 'app-kanban',
  standalone: true,
  imports: [CommonModule, DraggableDirective, DroppableDirective],
  template: `
    <div class="columns">
      <div appDroppable
           [acceptType]="'task'"
           (itemDropped)="moveTo('todo', $event)">
        <h3>To Do</h3>
        <div *ngFor="let task of todoTasks"
             appDraggable
             [dragData]="task"
             [dragType]="'task'">
          {{ task.title }}
        </div>
      </div>

      <div appDroppable
           [acceptType]="'task'"
           (itemDropped)="moveTo('done', $event)">
        <h3>Done</h3>
        <div *ngFor="let task of doneTasks"
             appDraggable
             [dragData]="task"
             [dragType]="'task'">
          {{ task.title }}
        </div>
      </div>
    </div>
  `
})
export class KanbanComponent {
  todoTasks = [...];
  doneTasks = [...];

  moveTo(column: string, event: DropEvent) {
    const task = event.data;
    // Move task between columns
  }
}
```

### Example 3: Conditional Dragging

```typescript
@Component({
  template: `
    <div appDraggable
         [dragData]="document"
         [dragDisabled]="!document.canMove">
      {{ document.name }}
    </div>
  `
})
export class DocumentComponent {
  document = {
    name: 'Report.pdf',
    canMove: true
  };
}
```

## Styling

### Default Classes

The directives automatically apply CSS classes during drag operations:

```css
/* Applied to draggable element when dragging */
.dragging {
  opacity: 0.5;
  transform: scale(0.95);
}

/* Applied to drop zone when dragging over */
.drop-over {
  border-color: #4ECDC4;
  background: #e8f8f7;
}

/* Applied when drop is allowed */
.drop-allowed {
  border-color: #4ECDC4;
  background: #d4f1ed;
}

/* Applied when drop is not allowed */
.drop-not-allowed {
  border-color: #e74c3c;
  background: #fce8e6;
}
```

### Custom Classes

You can customize the classes:

```html
<div appDraggable
     [dragActiveClass]="'my-custom-drag-class'">
  Drag me
</div>

<div appDroppable
     [dropActiveClass]="'my-drop-active'"
     [dropAllowedClass]="'my-drop-ok'"
     [dropNotAllowedClass]="'my-drop-forbidden'">
  Drop here
</div>
```

## Electron Compatibility

This implementation uses native HTML5 drag-and-drop APIs, making it fully compatible with Electron without any special configuration:

- No overlays or portals that might conflict with Electron's rendering
- No CDK dependency that could cause issues with Electron's build process
- Direct DOM manipulation that works seamlessly in Electron's Chromium environment

## TypeScript Support

Full type safety with generics:

```typescript
interface User {
  id: number;
  name: string;
}

// Type-safe drag data
<div appDraggable [dragData]="user">...</div>

// Type-safe drop event
onDrop(event: DropEvent<User>) {
  const user: User = event.data;
  console.log(user.name);
}
```

## Browser Support

Works in all modern browsers that support HTML5 Drag and Drop:

- Chrome/Edge (Chromium)
- Firefox
- Safari
- Electron

## Performance

- Minimal overhead - uses native browser APIs
- No virtual DOM or change detection overhead from CDK
- Efficient event handling with proper cleanup
- Observable-based state management

## Troubleshooting

### Drag not working

1. Ensure the element has `appDraggable` directive
2. Check that `dragDisabled` is not `true`
3. Verify the element is visible and interactive

### Drop not working

1. Ensure `dragover` event is handled (the directive does this automatically)
2. Check that `acceptType` matches the `dragType` if specified
3. Verify `dropDisabled` is not `true`

### Data not transferring

1. Ensure `dragData` is set on the draggable element
2. Check that the drop event handler receives the `DropEvent`
3. Verify types match if using type checking

## License

MIT
