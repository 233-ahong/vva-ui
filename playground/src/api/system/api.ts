import { requestClient } from '#/api/request';

export namespace SystemApiApi {
  /** API 接口 */
  export interface Api {
    created_at: string;
    description: string;
    group_name: string;
    id: number;
    method: string;
    path: string;
    status: number;
    updated_at: string;
  }

  /** 创建 API 请求 */
  export interface ApiCreateRequest {
    description?: string;
    group_name?: string;
    method: string;
    path: string;
    status?: number;
  }

  /** 更新 API 请求 */
  export interface ApiUpdateRequest {
    description?: string;
    group_name?: string;
    method?: string;
    path?: string;
    status?: number;
  }

  /** API 列表请求 */
  export interface ApiListRequest {
    groupName?: string;
    keyword?: string;
    page?: number;
    pageSize?: number;
  }

  /** API 列表响应 */
  export interface ApiListResponse {
    list: Api[];
    page: number;
    pageSize: number;
    total: number;
  }

  /** API 分组响应 */
  export interface ApiGroupResponse {
    count: number;
    group_name: string;
  }

  /** 批量创建 API 请求 */
  export interface ApiBatchCreateRequest {
    apis: ApiCreateRequest[];
  }

  /** 批量创建 API 响应 */
  export interface ApiBatchCreateResponse {
    failed_count: number;
    success_count: number;
  }
}

/**
 * 获取 API 列表
 * @param params 查询参数
 */
async function getApiList(params?: SystemApiApi.ApiListRequest) {
  return requestClient.get<SystemApiApi.ApiListResponse>('/apis', {
    params,
  });
}

/**
 * 创建 API
 * @param data API 数据
 */
async function createApi(data: SystemApiApi.ApiCreateRequest) {
  return requestClient.post<SystemApiApi.Api>('/apis', data);
}

/**
 * 获取所有 API
 */
async function getAllApis() {
  return requestClient.get<SystemApiApi.Api[]>('/apis/all');
}

/**
 * 获取 API 分组
 */
async function getApiGroups() {
  return requestClient.get<SystemApiApi.ApiGroupResponse[]>('/apis/groups');
}

/**
 * 获取 API 详情
 * @param id API ID
 */
async function getApiDetail(id: number) {
  return requestClient.get<SystemApiApi.Api>('/apis/detail', {
    params: { id },
  });
}

/**
 * 更新 API
 * @param id API ID
 * @param data 更新数据
 */
async function updateApi(id: number, data: SystemApiApi.ApiUpdateRequest) {
  return requestClient.put<SystemApiApi.Api>('/apis/update', data, {
    params: { id },
  });
}

/**
 * 删除 API
 * @param id API ID
 */
async function deleteApi(id: number) {
  return requestClient.delete('/apis/delete', {
    params: { id },
  });
}

/**
 * 批量创建 API
 * @param data 批量创建数据
 */
async function batchCreateApis(data: SystemApiApi.ApiBatchCreateRequest) {
  return requestClient.post<SystemApiApi.ApiBatchCreateResponse>(
    '/apis/batch',
    data,
  );
}

/**
 * 根据分组获取 API
 * @param groupName 分组名称
 */
async function getApisByGroup(groupName: string) {
  return requestClient.get<SystemApiApi.Api[]>('/apis/group', {
    params: { groupName },
  });
}

export {
  batchCreateApis,
  createApi,
  deleteApi,
  getAllApis,
  getApiDetail,
  getApiGroups,
  getApiList,
  getApisByGroup,
  SystemApiApi,
  updateApi,
};
