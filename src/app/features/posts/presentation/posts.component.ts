import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  signal,
} from '@angular/core';

import { PostsStore } from '../application/posts.store';
import { Post } from '../domain/post.model';
import { ConfirmModalComponent } from '../../../shared/components/modal/confirm-modal.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

const NEW_POST_DRAFT_KEY = 'apicenter:draft:post-new';
const EDIT_POST_DRAFT_KEY = 'apicenter:draft:post-edit';

@Component({
  selector: 'app-posts',
  imports: [ConfirmModalComponent, PaginationComponent],
  templateUrl: './posts.component.html',
  styleUrl: './posts.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.ShadowDom,
  providers: [PostsStore],
})
export class PostsComponent {
  protected readonly store = inject(PostsStore);

  protected readonly newTitle = signal('');
  protected readonly newBody = signal('');
  protected readonly canCreate = computed(
    () => this.newTitle().trim().length > 0 && this.newBody().trim().length > 0,
  );

  protected readonly editingId = signal<number | null>(null);
  protected readonly editTitle = signal('');
  protected readonly editBody = signal('');
  protected readonly canSaveEdit = computed(
    () => this.editTitle().trim().length > 0 && this.editBody().trim().length > 0,
  );

  protected readonly showDeleteModal = signal(false);
  protected readonly postToDelete = signal<Post | null>(null);
  protected readonly deleteMessage = computed(() => {
    const post = this.postToDelete();

    return post
      ? `Tem certeza que deseja deletar o post '${post.title}' (#${post.id})? Essa acao nao pode ser desfeita.`
      : '';
  });

  constructor() {
    this.restaurarRascunhos();
  }

  private restaurarRascunhos(): void {
    try {
      const novo = localStorage.getItem(NEW_POST_DRAFT_KEY);
      if (novo) {
        const draft = JSON.parse(novo) as { title?: string; body?: string };
        if (typeof draft.title === 'string') this.newTitle.set(draft.title);
        if (typeof draft.body === 'string') this.newBody.set(draft.body);
      }
      const edicao = localStorage.getItem(EDIT_POST_DRAFT_KEY);
      if (edicao) {
        const draft = JSON.parse(edicao) as { id?: number; title?: string; body?: string };
        if (typeof draft.title === 'string') this.editTitle.set(draft.title);
        if (typeof draft.body === 'string') this.editBody.set(draft.body);
        if (draft.id != null) this.editingId.set(Number(draft.id));
      }
    } catch {
      void 0;
    }
  }

  private salvarRascunhoNovo(): void {
    try {
      localStorage.setItem(
        NEW_POST_DRAFT_KEY,
        JSON.stringify({ title: this.newTitle(), body: this.newBody() }),
      );
    } catch {
      void 0;
    }
  }

  private salvarRascunhoEdicao(): void {
    try {
      localStorage.setItem(
        EDIT_POST_DRAFT_KEY,
        JSON.stringify({
          id: this.editingId(),
          title: this.editTitle(),
          body: this.editBody(),
        }),
      );
    } catch {
      void 0;
    }
  }

  private limparRascunhoNovo(): void {
    try {
      localStorage.removeItem(NEW_POST_DRAFT_KEY);
    } catch {
      void 0;
    }
  }

  private limparRascunhoEdicao(): void {
    try {
      localStorage.removeItem(EDIT_POST_DRAFT_KEY);
    } catch {
      void 0;
    }
  }

  protected onNewTitleInput(event: Event): void {
    this.newTitle.set(inputValue(event));
    this.salvarRascunhoNovo();
  }

  protected onNewBodyInput(event: Event): void {
    this.newBody.set(inputValue(event));
    this.salvarRascunhoNovo();
  }

  protected onEditTitleInput(event: Event): void {
    this.editTitle.set(inputValue(event));
    this.salvarRascunhoEdicao();
  }

  protected onEditBodyInput(event: Event): void {
    this.editBody.set(inputValue(event));
    this.salvarRascunhoEdicao();
  }

  protected createPost(): void {
    if (!this.canCreate()) return;

    this.store.create({ title: this.newTitle(), body: this.newBody() });
    this.newTitle.set('');
    this.newBody.set('');
    this.limparRascunhoNovo();
  }

  protected startEdit(post: Post): void {
    this.editingId.set(post.id);
    this.editTitle.set(post.title);
    this.editBody.set(post.body);
    this.salvarRascunhoEdicao();
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
    this.editTitle.set('');
    this.editBody.set('');
    this.limparRascunhoEdicao();
  }

  protected saveEdit(): void {
    const id = this.editingId();

    if (id === null || !this.canSaveEdit()) return;

    this.store.update(id, { title: this.editTitle(), body: this.editBody() });
    this.cancelEdit();
  }

  protected openDeleteModal(post: Post): void {
    this.postToDelete.set(post);
    this.showDeleteModal.set(true);
  }

  protected closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.postToDelete.set(null);
  }

  protected confirmDelete(): void {
    const post = this.postToDelete();

    if (!post) return;

    this.store.remove(post.id);

    if (this.editingId() === post.id) this.cancelEdit();

    this.closeDeleteModal();
  }

  protected reload(): void {
    this.store.reload();
  }

  protected goToPage(page: number): void {
    this.store.goToPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected nextPage(): void {
    if (this.store.hasNext()) this.goToPage(this.store.currentPage() + 1);
  }

  protected prevPage(): void {
    if (this.store.hasPrev()) this.goToPage(this.store.currentPage() - 1);
  }
}

function inputValue(event: Event): string {
  return (event.target as HTMLInputElement | HTMLTextAreaElement).value;
}
