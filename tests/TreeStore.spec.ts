import { describe, it, expect } from 'vitest';
import { TreeStore } from '../src/TreeStore';

const sample = [
  { id: 1, parent: null },
  { id: 2, parent: 1 },
  { id: 3, parent: 1 },
  { id: 4, parent: 2 }
];

describe('TreeStore', () => {
  const store = new TreeStore(sample);

  it('getItem', () => {
    expect(store.getItem(3)?.id).toBe(3);
  });

  it('children', () => {
    expect(store.getChildren(1).map(i => i.id)).toEqual([2, 3]);
  });

  it('allChildren', () => {
    expect(store.getAllChildren(1).length).toBe(3);
  });

  it('parents order', () => {
       expect(store.getAllParents(4).map(i => i.id)).toEqual([4, 2, 1]);
  });

  it('add/remove/update', () => {
    store.addItem({ id: 10, parent: 2 });
    expect(store.getItem(10)).not.toBeNull();

    store.updateItem({ id: 10, parent: 3 });
    expect(store.getAllParents(10).map(i => i.id)).toEqual([10, 3, 1]);

    store.removeItem(2);
    expect(store.getItem(2)).toBeNull();   // вместе с дочерними
    expect(store.getItem(4)).toBeNull();
  });
});