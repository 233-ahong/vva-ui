import { requestClient } from '#/api/request';

export namespace SystemUserApi {
  export interface User {
    id: number;
    username: string;
    email: string;
    name: string;
    status: 0 | 1;
    createdAt: string;
    updatedAt: string;
    roles?: Role[];
  }

  export interface Role {
    id: number;
    name: string;
  }

  export interface UserListRequest {
    page: number;
    pageSize: number;
    keyword?: string;
  }

  export interface UserListResponse {
    items: User[];
    total: number;
    page: number;
    pageSize: number;
  }

  export interface UserCreateRequest {
    username: string;
    email: string;
    password: string;
    name: string;
    status?: 0 | 1;
    roleIds?: number[];
  }

  export interface UserUpdateRequest {
    username?: string;
    email?: string;
    password?: string;
    name?: string;
    status?: 0 | 1;
  }

  export interface AssignRolesRequest {
    userId: number;
    roleIds: number[];
  }
}

/**
 * 获取用户列表
 */
async function getUserList(params: SystemUserApi.UserListRequest) {
  return requestClient.get<SystemUserApi.UserListResponse>('/users', {
    params,
  });
}

/**
 * 获取用户详情
 */
async function getUserDetail(id: number) {
  return requestClient.get<SystemUserApi.User>('/users/detail', {
    params: { id },
  });
}

/**
 * 创建用户
 */
async function createUser(data: SystemUserApi.UserCreateRequest) {
  return requestClient.post<SystemUserApi.User>('/users', data);
}

/**
 * 更新用户
 */
async function updateUser(id: number, data: SystemUserApi.UserUpdateRequest) {
  return requestClient.put<SystemUserApi.User>('/users/update', data, {
    params: { id },
  });
}

/**
 * 删除用户
 */
async function deleteUser(id: number) {
  return requestClient.delete('/users/delete', {
    params: { id },
  });
}

/**
 * 为用户分配角色
 */
async function assignRolesToUser(data: SystemUserApi.AssignRolesRequest) {
  return requestClient.post('/users/assign-roles', data);
}

/**
 * 获取用户角色
 */
async function getUserRoles(id: number) {
  return requestClient.get<SystemUserApi.Role[]>('/users/roles', {
    params: { id },
  });
}

export {
  assignRolesToUser,
  createUser,
  deleteUser,
  getUserDetail,
  getUserList,
  getUserRoles,
  updateUser,
};
