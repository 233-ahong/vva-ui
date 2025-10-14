<script lang="ts" setup>
import type { DataNode } from 'ant-design-vue/es/tree';

import type { Recordable } from '@vben/types';

import type { SystemApiApi } from '#/api/system/api';
import type { SystemRoleApi } from '#/api/system/role';

import { computed, nextTick, ref } from 'vue';

import { Tree, useVbenDrawer } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Spin, Tabs } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { getAllApis } from '#/api/system/api';
import { getMenuList } from '#/api/system/menu';
import {
  assignPermissions,
  createRole,
  getRolePolicies,
  updateRole,
} from '#/api/system/role';
import { $t } from '#/locales';

import { useFormSchema } from '../data';

const emits = defineEmits(['success']);

const formData = ref<SystemRoleApi.SystemRole>();

const [Form, formApi] = useVbenForm({
  schema: useFormSchema(),
  showDefaultActions: false,
});

const permissions = ref<DataNode[]>([]);
const loadingPermissions = ref(false);

// API权限相关
const apis = ref<SystemApiApi.Api[]>([]);

const loadingApis = ref(false);
const selectedApis = ref<string[]>([]);
const activeTab = ref('menu');

const id = ref();
const [Drawer, drawerApi] = useVbenDrawer({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;
    const values = await formApi.getValues();
    drawerApi.lock();
    try {
      if (id.value) {
        // 更新角色基本信息和菜单权限
        await updateRole(id.value, values);

        // 更新API权限（Casbin策略）
        const permissions: SystemRoleApi.ApiPermission[] = [];
        selectedApis.value.forEach((apiKey) => {
          const api = apis.value.find(
            (a) => `${a.path}:${a.method}` === apiKey,
          );
          if (api) {
            permissions.push({
              resource: api.path,
              action: api.method,
            });
          }
        });
        await assignPermissions({
          roleId: Number.parseInt(id.value),
          permissions,
        });
      } else {
        // 创建角色
        const result = await createRole(values);

        // 如果创建成功且有API权限，分配API权限
        if (result && selectedApis.value.length > 0) {
          const permissions: SystemRoleApi.ApiPermission[] = [];
          selectedApis.value.forEach((apiKey) => {
            const api = apis.value.find(
              (a) => `${a.path}:${a.method}` === apiKey,
            );
            if (api) {
              permissions.push({
                resource: api.path,
                action: api.method,
              });
            }
          });
          // 从创建结果中获取角色ID（string类型）
          const roleId = Number.parseInt(result.id);
          await assignPermissions({
            roleId,
            permissions,
          });
        }
      }
      emits('success');
      drawerApi.close();
    } catch {
      drawerApi.unlock();
    }
  },

  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData<SystemRoleApi.SystemRole>();
      formApi.resetForm();
      selectedApis.value = [];

      if (data) {
        formData.value = data;
        id.value = data.id;
      } else {
        id.value = undefined;
      }

      if (permissions.value.length === 0) {
        await loadPermissions();
      }
      if (apis.value.length === 0) {
        await loadApis();
      }

      // 如果是编辑模式，加载API权限
      if (data?.id) {
        await loadRolePolicies(data.id);
      }

      // Wait for Vue to flush DOM updates (form fields mounted)
      await nextTick();
      if (data) {
        formApi.setValues(data);
      }
    }
  },
});

async function loadPermissions() {
  loadingPermissions.value = true;
  try {
    const res = await getMenuList();
    permissions.value = res as unknown as DataNode[];
  } finally {
    loadingPermissions.value = false;
  }
}

async function loadApis() {
  loadingApis.value = true;
  try {
    const res = await getAllApis();
    apis.value = res;
  } finally {
    loadingApis.value = false;
  }
}

async function loadRolePolicies(roleId: string) {
  try {
    const policies = await getRolePolicies(roleId);
    selectedApis.value = policies.map(
      (p: SystemRoleApi.PolicyRule) => `${p.resource}:${p.action}`,
    );
  } catch (error) {
    console.error('加载角色权限失败:', error);
  }
}

const getDrawerTitle = computed(() => {
  return formData.value?.id
    ? $t('common.edit', $t('system.role.name'))
    : $t('common.create', $t('system.role.name'));
});

function getNodeClass(node: Recordable<any>) {
  const classes: string[] = [];
  if (node.value?.type === 'button') {
    classes.push('inline-flex');
  }

  return classes.join(' ');
}

// 按分组分类API
const apisByGroup = computed(() => {
  const groups: Record<string, SystemApiApi.Api[]> = {};
  apis.value.forEach((api) => {
    const groupName = api.group_name || '未分组';
    if (!groups[groupName]) {
      groups[groupName] = [];
    }
    groups[groupName].push(api);
  });
  return groups;
});

// 全选所有API
function selectAllApis() {
  selectedApis.value = apis.value.map((api) => `${api.path}:${api.method}`);
}

// 取消全选所有API
function deselectAllApis() {
  selectedApis.value = [];
}

// 全选某个分组的API
function selectGroupApis(groupApis: SystemApiApi.Api[]) {
  const groupKeys = groupApis.map((api) => `${api.path}:${api.method}`);
  // 合并到已选中的API中（去重）
  selectedApis.value = [...new Set([...groupKeys, ...selectedApis.value])];
}

// 取消选择某个分组的API
function deselectGroupApis(groupApis: SystemApiApi.Api[]) {
  const groupKeys = new Set(
    groupApis.map((api) => `${api.path}:${api.method}`),
  );
  selectedApis.value = selectedApis.value.filter((key) => !groupKeys.has(key));
}

// 检查分组是否全选
function isGroupAllSelected(groupApis: SystemApiApi.Api[]) {
  const groupKeys = groupApis.map((api) => `${api.path}:${api.method}`);
  return groupKeys.every((key) => selectedApis.value.includes(key));
}

// 检查是否全部选中
const isAllApisSelected = computed(() => {
  return (
    apis.value.length > 0 && selectedApis.value.length === apis.value.length
  );
});
</script>
<template>
  <Drawer :title="getDrawerTitle">
    <Form>
      <template #permissions="slotProps">
        <Tabs v-model:active-key="activeTab" class="w-full">
          <!-- 菜单权限标签页 -->
          <Tabs.TabPane key="menu" :tab="$t('system.role.menuPermissions')">
            <Spin :spinning="loadingPermissions" wrapper-class-name="w-full">
              <Tree
                :tree-data="permissions"
                multiple
                bordered
                :default-expanded-level="2"
                :get-node-class="getNodeClass"
                v-bind="slotProps"
                value-field="id"
                label-field="meta.title"
                icon-field="meta.icon"
              >
                <template #node="{ value }">
                  <IconifyIcon v-if="value.meta.icon" :icon="value.meta.icon" />
                  {{ $t(value.meta.title) }}
                </template>
              </Tree>
            </Spin>
          </Tabs.TabPane>

          <!-- API权限标签页 -->
          <Tabs.TabPane key="api" :tab="$t('system.role.apiPermissions')">
            <Spin :spinning="loadingApis" wrapper-class-name="w-full">
              <div class="space-y-4">
                <!-- 全选控制 -->
                <div class="flex items-center justify-between border-b pb-3">
                  <span class="font-semibold">
                    {{ $t('system.role.apiPermissions') }}
                    <span class="ml-2 text-sm text-gray-500">
                      ({{ selectedApis.length }} / {{ apis.length }})
                    </span>
                  </span>
                  <div class="space-x-2">
                    <button
                      v-if="!isAllApisSelected"
                      type="button"
                      class="rounded bg-blue-500 px-3 py-1 text-sm text-white hover:bg-blue-600"
                      @click="selectAllApis"
                    >
                      {{ $t('system.role.selectAll') }}
                    </button>
                    <button
                      v-else
                      type="button"
                      class="rounded bg-gray-500 px-3 py-1 text-sm text-white hover:bg-gray-600"
                      @click="deselectAllApis"
                    >
                      {{ $t('system.role.deselectAll') }}
                    </button>
                  </div>
                </div>

                <div
                  v-for="(groupApis, groupName) in apisByGroup"
                  :key="groupName"
                  class="rounded border p-3"
                >
                  <div class="mb-2 flex items-center justify-between">
                    <div class="text-base font-semibold">
                      {{ groupName }}
                      <span class="ml-2 text-sm text-gray-500">
                        ({{
                          groupApis.filter((api) =>
                            selectedApis.includes(`${api.path}:${api.method}`),
                          ).length
                        }}
                        / {{ groupApis.length }})
                      </span>
                    </div>
                    <div class="space-x-2">
                      <button
                        v-if="!isGroupAllSelected(groupApis)"
                        type="button"
                        class="rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700 hover:bg-blue-200"
                        @click="selectGroupApis(groupApis)"
                      >
                        {{ $t('system.role.selectAll') }}
                      </button>
                      <button
                        v-else
                        type="button"
                        class="rounded bg-gray-200 px-2 py-0.5 text-xs text-gray-700 hover:bg-gray-300"
                        @click="deselectGroupApis(groupApis)"
                      >
                        {{ $t('system.role.deselectAll') }}
                      </button>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label
                      v-for="api in groupApis"
                      :key="`${api.path}:${api.method}`"
                      class="flex cursor-pointer items-center space-x-2 rounded p-2 hover:bg-gray-50"
                    >
                      <input
                        v-model="selectedApis"
                        type="checkbox"
                        :value="`${api.path}:${api.method}`"
                        class="rounded"
                      />
                      <span class="flex-1">
                        <span
                          class="mr-2 inline-block rounded px-2 py-0.5 text-xs font-medium"
                          :class="{
                            'bg-blue-100 text-blue-800': api.method === 'GET',
                            'bg-green-100 text-green-800':
                              api.method === 'POST',
                            'bg-yellow-100 text-yellow-800':
                              api.method === 'PUT',
                            'bg-red-100 text-red-800': api.method === 'DELETE',
                          }"
                        >
                          {{ api.method }}
                        </span>
                        <span class="text-sm">{{ api.path }}</span>
                        <span
                          v-if="api.description"
                          class="ml-2 text-xs text-gray-500"
                        >
                          - {{ api.description }}
                        </span>
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </Spin>
          </Tabs.TabPane>
        </Tabs>
      </template>
    </Form>
  </Drawer>
</template>
<style lang="css" scoped>
:deep(.ant-tree-title) {
  .tree-actions {
    display: none;
    margin-left: 20px;
  }
}

:deep(.ant-tree-title:hover) {
  .tree-actions {
    display: flex;
    flex: auto;
    justify-content: flex-end;
    margin-left: 20px;
  }
}
</style>
