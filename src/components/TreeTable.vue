<template>
  <ag-grid-vue
    class="ag-theme-alpine"
    style="width:100%;height:600px;"
    :rowData="rowData"
    :columnDefs="columnDefs"
    :treeData="true"
    :getDataPath="getDataPath"
    :autoGroupColumnDef="autoGroupCol"
    :groupDefaultExpanded="1"
    :animateRows="true"
    rowSelection="single"
    @grid-ready="onReady"
  />
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { AgGridVue } from 'ag-grid-vue3';
import { TreeStore, TreeItem } from '../TreeStore';

const raw: TreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' }
];

const store = new TreeStore(raw);

/* ---- подготовка rowData для ag-grid ---- */
function buildPath(item: TreeItem): string[] {
  // цепочка снизу-вверх → разворачиваем
  return store.getAllParents(item.id)
              .reverse()
              .map(i => String(i.label));
}

const rowData = ref(
  store.getAll().map(it => ({
    ...it,
    _path: buildPath(it),
    category: store.getChildren(it.id).length ? 'Группа' : 'Элемент'
  }))
);

const columnDefs = [
  { headerName: '№ п\п',
    valueGetter: 'node.rowIndex + 1',
    width: 80
  },
  { headerName: 'Категория', field: 'category', width: 120 },
  { headerName: 'Наименование', field: 'label', flex: 1 }
];

const autoGroupCol = {
  headerName: '',
  cellRendererParams: {
    suppressCount: true,
    innerRenderer: (p: any) => p.data.label
  }
};

const getDataPath = (data: any) => data._path;

function onReady(params: any) {
  params.api.sizeColumnsToFit();
}
</script>

<style>
@import "ag-grid-community/styles/ag-grid.css";
@import "ag-grid-community/styles/ag-theme-alpine.css";
</style>