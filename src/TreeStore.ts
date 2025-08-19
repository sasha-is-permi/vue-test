export interface TreeItem {
  id: string | number;
  parent: string | number | null;
  [key: string]: any;
}

export class TreeStore {
  private items: TreeItem[];
  private itemById    = new Map<string | number, TreeItem>();
  private childrenMap = new Map<string | number | null, TreeItem[]>();

  constructor(rawItems: TreeItem[]) {
    this.items = [...rawItems];  // хранить копию, чтобы не менять внешний массив
    this.rebuildIndexes();
  }

  private rebuildIndexes(): void {
    this.itemById.clear();
    this.childrenMap.clear();

    for (const it of this.items) {
      this.itemById.set(it.id, it);
      if (!this.childrenMap.has(it.parent)) {
        this.childrenMap.set(it.parent, []);
      }
      this.childrenMap.get(it.parent)!.push(it);
    }
  }


  // 1) исходный массив
  getAll(): TreeItem[] {
    return [...this.items];
  }

  // 2) элемент по id
  getItem(id: string | number): TreeItem | null {
    return this.itemById.get(id) ?? null;
  }

  // 3) Получение потомков
  getChildren(id: string | number): TreeItem[] {
    return this.childrenMap.get(id)?.slice() ?? [];
  }

  // 4) все потомки 
  getAllChildren(id: string | number): TreeItem[] {
    const out: TreeItem[] = [];
    const stack: (string | number)[] = [id];

    while (stack.length) {
      const cur = stack.pop()!;
      for (const child of this.getChildren(cur)) {
        out.push(child);
        stack.push(child.id);
      }
    }
    return out;
  }

  // 5) цепочка родителей (сам элемент включён, порядок «снизу-вверх»)
  getAllParents(id: string | number): TreeItem[] {
    const chain: TreeItem[] = [];
    let cur: TreeItem | null = this.getItem(id);
    while (cur) {
      chain.push(cur);
      if (cur.parent === null) break;
      cur = this.getItem(cur.parent);
    }
    return chain;
  }

  // 6) добавить
  addItem(item: TreeItem): void {
    this.items.push(item);
    this.itemById.set(item.id, item);

    if (!this.childrenMap.has(item.parent)) {
      this.childrenMap.set(item.parent, []);
    }
    this.childrenMap.get(item.parent)!.push(item);
  }

  // 7) удалить элемент и всех потомков
  removeItem(id: string | number): void {
    const toDelete = new Set<string | number>();
    const stack = [id];

    while (stack.length) {
      const cur = stack.pop()!;
      toDelete.add(cur);
      for (const child of this.getChildren(cur)) {
        stack.push(child.id);
      }
    }

    this.items = this.items.filter(it => !toDelete.has(it.id));
    this.rebuildIndexes();
  }

  // 8) обновить
  updateItem(payload: Partial<TreeItem> & { id: string | number }): boolean {
    const stored = this.itemById.get(payload.id);
    if (!stored) return false;

    // если parent изменился — нужно поправить childrenMap
    const oldParent = stored.parent;
    const newParent = payload.parent ?? oldParent;

    Object.assign(stored, payload); // обновляем сам объект

    if (oldParent !== newParent) {
      // убрать из старого списка
      this.childrenMap.set(
        oldParent,
        (this.childrenMap.get(oldParent) ?? []).filter(it => it.id !== stored.id)
      );
      // добавить в новый
      if (!this.childrenMap.has(newParent)) {
        this.childrenMap.set(newParent, []);
      }
      this.childrenMap.get(newParent)!.push(stored);
    }
      return true;
  }
}