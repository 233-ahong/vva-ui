import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemRoleApi {
  export interface SystemRole {
    [key: string]: any;
    id: string;
    name: string;
    permissions: string[];
    remark?: string;
    status: 0 | 1;
  }

  /** API 权限 */
  export interface ApiPermission {
    resource: string;
    action: string;
  }

  /** 分配权限请求 */
  export interface AssignPermissionsRequest {
    roleId: number;
    permissions: ApiPermission[];
  }

  /** 策略规则 */
  export interface PolicyRule {
    roleId: string;
    resource: string;
    action: string;
  }
}

/**
 * 获取角色列表数据
 */
async function getRoleList(params: Recordable<any>) {
  return requestClient.get<Array<SystemRoleApi.SystemRole>>(
    '/system/role/list',
    { params },
  );
}

/**
 * 创建角色
 * @param data 角色数据
 */
async function createRole(data: Omit<SystemRoleApi.SystemRole, 'id'>) {
  return requestClient.post<SystemRoleApi.SystemRole>('/system/role', data);
}

/**
 * 更新角色
 *
 * @param id 角色 ID
 * @param data 角色数据
 */
async function updateRole(
  id: string,
  data: Omit<SystemRoleApi.SystemRole, 'id'>,
) {
  return requestClient.put('/system/role/update', data, { params: { id } });
}

/**
 * 删除角色
 * @param id 角色 ID
 */
async function deleteRole(id: string) {
  return requestClient.delete('/system/role/delete', { params: { id } });
}

/**
 * 为角色分配API权限
 * @param data 权限数据
 */
async function assignPermissions(data: SystemRoleApi.AssignPermissionsRequest) {
  return requestClient.post('/system/role/permissions', data);
}

/**
 * 获取角色的权限策略
 * @param id 角色 ID
 */
async function getRolePolicies(id: string) {
  return requestClient.get<SystemRoleApi.PolicyRule[]>(
    '/system/role/policies',
    { params: { id } },
  );
}

export {
  assignPermissions,
  createRole,
  deleteRole,
  getRoleList,
  getRolePolicies,
  updateRole,
};
