<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';
import type { SystemApiApi } from '#/api/system/api';

import { computed, onMounted, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { getPopupContainer } from '@vben/utils';

import { breakpointsTailwind, useBreakpoints } from '@vueuse/core';

import { useVbenForm, z } from '#/adapter/form';
import { createApi, getApiGroups, updateApi } from '#/api/system/api';
import { $t } from '#/locales';

import { getMethodOptions } from '../data';

const emit = defineEmits<{
  success: [];
}>();

const formData = ref<SystemApiApi.Api>();
const groupOptions = ref<Array<{ label: string; value: string }>>([]);

// Load group options
async function loadGroupOptions() {
  try {
    const groups = await getApiGroups();
    groupOptions.value = groups.map((g) => ({
      label: g.group_name,
      value: g.group_name,
    }));
  } catch (error) {
    console.error('Failed to load group options:', error);
  }
}

onMounted(() => {
  loadGroupOptions();
});

const schema = computed((): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'path',
    label: $t('system.api.path'),
    rules: z
      .string()
      .min(1, $t('ui.formRules.required', [$t('system.api.path')]))
      .max(200, $t('ui.formRules.maxLength', [$t('system.api.path'), 200])),
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      getPopupContainer,
      options: getMethodOptions().map((item) => ({
        label: item.label,
        value: item.value,
      })),
    },
    fieldName: 'method',
    label: $t('system.api.method'),
    rules: z
      .string()
      .min(1, $t('ui.formRules.required', [$t('system.api.method')])),
  },
  {
    component: 'AutoComplete',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      filterOption: true,
      getPopupContainer,
      options: groupOptions.value,
      placeholder: $t('system.api.groupNamePlaceholder'),
    },
    fieldName: 'group_name',
    label: $t('system.api.groupName'),
  },
  {
    component: 'Textarea',
    componentProps: {
      allowClear: true,
      maxlength: 500,
      placeholder: $t('system.api.descriptionPlaceholder'),
      rows: 4,
      showCount: true,
    },
    fieldName: 'description',
    label: $t('system.api.description'),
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
    label: $t('system.api.status'),
  },
]);

const breakpoints = useBreakpoints(breakpointsTailwind);
const isHorizontal = computed(() => breakpoints.greaterOrEqual('md').value);

const [Form, formApi] = useVbenForm({
  commonConfig: {
    colon: true,
    formItemClass: 'col-span-2 md:col-span-1',
  },
  schema: schema.value,
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 gap-x-4',
});

const [Drawer, drawerApi] = useVbenDrawer({
  onConfirm: onSubmit,
  onOpenChange(isOpen) {
    if (isOpen) {
      // Reload group options when drawer opens
      loadGroupOptions();

      const data = drawerApi.getData<SystemApiApi.Api>();
      if (data) {
        formData.value = data;
        formApi.setValues(formData.value);
      } else {
        formApi.resetForm();
      }
    }
  },
});

async function onSubmit() {
  const { valid } = await formApi.validate();
  if (valid) {
    drawerApi.lock();
    const data = await formApi.getValues<SystemApiApi.ApiCreateRequest>();
    try {
      await (formData.value?.id
        ? updateApi(formData.value.id, data)
        : createApi(data));
      drawerApi.close();
      emit('success');
    } finally {
      drawerApi.unlock();
    }
  }
}

const getDrawerTitle = computed(() =>
  formData.value?.id
    ? $t('ui.actionTitle.edit', [$t('system.api.name')])
    : $t('ui.actionTitle.create', [$t('system.api.name')]),
);
</script>

<template>
  <Drawer class="w-full max-w-[800px]" :title="getDrawerTitle">
    <Form class="mx-4" :layout="isHorizontal ? 'horizontal' : 'vertical'" />
  </Drawer>
</template>
