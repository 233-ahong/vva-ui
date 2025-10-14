import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemApiApi } from '#/api/system/api';

import { $t } from '#/locales';

export function getMethodOptions() {
  return [
    { color: 'processing', label: 'GET', value: 'GET' },
    { color: 'success', label: 'POST', value: 'POST' },
    { color: 'warning', label: 'PUT', value: 'PUT' },
    { color: 'error', label: 'DELETE', value: 'DELETE' },
    { color: 'default', label: 'PATCH', value: 'PATCH' },
  ];
}

export function useColumns(
  onActionClick: OnActionClickFn<SystemApiApi.Api>,
): VxeTableGridOptions<SystemApiApi.Api>['columns'] {
  return [
    {
      align: 'center',
      field: 'id',
      title: 'ID',
      width: 80,
    },
    {
      align: 'left',
      field: 'path',
      minWidth: 200,
      title: $t('system.api.path'),
    },
    {
      align: 'center',
      cellRender: { name: 'CellTag', options: getMethodOptions() },
      field: 'method',
      title: $t('system.api.method'),
      width: 120,
    },
    {
      align: 'left',
      field: 'description',
      minWidth: 200,
      title: $t('system.api.description'),
    },
    {
      align: 'center',
      field: 'group_name',
      title: $t('system.api.groupName'),
      width: 150,
    },
    {
      align: 'center',
      cellRender: { name: 'CellTag' },
      field: 'status',
      title: $t('system.api.status'),
      width: 100,
    },
    {
      align: 'center',
      field: 'created_at',
      formatter: 'formatDateTime',
      title: $t('system.api.createdAt'),
      width: 180,
    },
    {
      align: 'right',
      cellRender: {
        attrs: {
          nameField: 'path',
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: ['edit', 'delete'],
      },
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      title: $t('system.api.operation'),
      width: 150,
    },
  ];
}
