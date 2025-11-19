import { Component } from '@angular/core';
import { DragDropDemoComponent } from './components/drag-drop-demo/drag-drop-demo.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DragDropDemoComponent],
  template: '<app-drag-drop-demo></app-drag-drop-demo>',
  styles: []
})
export class AppComponent {
  title = 'angular-custom-drag-drop';
}
