import { ChangeDetectionStrategy, Component, ViewEncapsulation, signal } from '@angular/core';

import { PostsComponent } from '../features/posts/presentation/posts.component';
import { CrudLabComponent } from '../lab/crud/crud-lab.component';

type EmbeddedTab = 'posts' | 'lab';

/**
 * Componente de borda do Web Component <posts-crud>.
 *
 * O app standalone continua roteado por app.routes.ts (/posts e /lab).
 * Quando embarcado na shell (micro frontend), as duas rotas viram abas:
 *  - "Lista de posts" -> PostsComponent
 *  - "Laboratorio"    -> CrudLabComponent (rota /lab)
 */
@Component({
  selector: 'app-posts-web-component',
  imports: [PostsComponent, CrudLabComponent],
  templateUrl: './posts-web-component.html',
  styleUrl: './posts-web-component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.ShadowDom,
})
export class PostsWebComponent {
  protected readonly activeTab = signal<EmbeddedTab>('posts');

  protected readonly tabs: readonly { id: EmbeddedTab; label: string }[] = [
    { id: 'posts', label: 'Lista de posts' },
    { id: 'lab', label: 'Laboratório' },
  ];

  protected selectTab(tab: EmbeddedTab): void {
    this.activeTab.set(tab);
  }
}
