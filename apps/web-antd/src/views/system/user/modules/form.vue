<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';
import type { SystemUserApi } from '#/api';

import { computed, nextTick, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';
import { createUser, getRoleList, getUserRoles, updateUser } from '#/api';
import { $t } from '#/locales';

const emits = defineEmits(['success']);

const formData = ref<SystemUserApi.User>();

const roleOptions = ref<Array<{ label: string; value: string | number }>>([]);

const id = ref();

const schema = computed((): VbenFormSchema[] => {
    const isEdit = !!id.value;
    return [
      {
        component: 'Input',
        componentProps: {
          disabled: isEdit,
          placeholder: $t('system.user.usernamePlaceholder'),
        },
        fieldName: 'username',
        label: $t('system.user.username'),
        rules: 'required',
      },
      {
        component: 'Input',
        componentProps: {
          placeholder: $t('system.user.realNamePlaceholder'),
        },
        fieldName: 'name',
        label: $t('system.user.realName'),
        rules: 'required',
      },
      {
        component: 'Input',
        componentProps: {
          placeholder: $t('system.user.emailPlaceholder'),
        },
        fieldName: 'email',
        label: $t('system.user.email'),
        rules: 'required|email',
      },
      {
        component: 'Input',
        componentProps: {
          placeholder: isEdit
            ? $t('system.user.passwordPlaceholderEdit')
            : $t('system.user.passwordPlaceholder'),
          type: 'password',
        },
        fieldName: 'password',
        label: $t('system.user.password'),
        rules: isEdit ? 'min:6' : 'required|min:6',
      },
      {
        component: 'RadioGroup',
        componentProps: {
          buttonStyle: 'solid',
          options: [
            { label: $t('common.enabled'), value: 1 },
            { label: $t('common.disabled'), value: 0 },
          ],
          optionType: 'button',
        },
        defaultValue: 1,
        fieldName: 'status',
        label: $t('system.user.status'),
      },
      {
        component: 'CheckboxGroup',
        componentProps: {
          options: roleOptions.value,
        },
        fieldName: 'roleIds',
        formItemClass: 'items-start',
        label: $t('system.user.roles'),
      },
    ];
  });

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
    },
  },
  layout: 'horizontal',
  schema: schema.value,
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1',
});

const [Drawer, drawerApi] = useVbenDrawer({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;
    const values = await formApi.getValues();

    // Remove password field if empty (for edit)
    if (id.value && !values.password) {
      delete values.password;
    }

    drawerApi.lock();
    try {
      if (id.value) {
        // For update, we need to cast to UserUpdateRequest
        const updateData: SystemUserApi.UserUpdateRequest = {
          username: values.username,
          email: values.email,
          password: values.password,
          name: values.name,
          status: values.status as 0 | 1,
        };
        await updateUser(Number(id.value), updateData);
      } else {
        // For create, cast to UserCreateRequest
        const createData: SystemUserApi.UserCreateRequest = {
          username: values.username,
          email: values.email,
          password: values.password,
          name: values.name,
          status: values.status as 0 | 1,
          roleIds: values.roleIds,
        };
        await createUser(createData);
      }
      emits('success');
      drawerApi.close();
    } catch {
      drawerApi.unlock();
    }
  },

  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData<SystemUserApi.User>();
      formApi.resetForm();

      if (data) {
        formData.value = data;
        id.value = data.id;
      } else {
        id.value = undefined;
      }

      if (roleOptions.value.length === 0) {
        await loadRoles();
      }

      // Load user roles if editing
      if (data?.id) {
        await loadUserRoles(Number(data.id));
      }

      // Wait for Vue to flush DOM updates (form fields mounted)
      await nextTick();
      if (data) {
        formApi.setValues(data);
      } else {
        formApi.setValues({ status: 1 });
      }
    }
  },
});

// Load roles for checkbox options
async function loadRoles() {
  try {
    const response = await getRoleList({
      page: 1,
      pageSize: 100,
    });
    roleOptions.value = response.map((role) => ({
      label: role.name,
      value: role.id,
    }));
  } catch (error) {
    console.error('Failed to load roles:', error);
  }
}

// Load user roles when editing
async function loadUserRoles(userId: number) {
  try {
    const roles = await getUserRoles(userId);
    const roleIds = roles.map((role) => role.id);
    formApi.setValues({ roleIds });
  } catch (error) {
    console.error('Failed to load user roles:', error);
  }
}

const getDrawerTitle = computed(() => {
  return formData.value?.id
    ? $t('common.edit', $t('system.user.name'))
    : $t('common.create', $t('system.user.name'));
});
</script>

<template>
  <Drawer :title="getDrawerTitle">
    <Form />
  </Drawer>
</template>
