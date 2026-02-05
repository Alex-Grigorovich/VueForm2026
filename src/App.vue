<template>
  <div class="accounts-container">
    <div class="header">
      <h1>Учетные записи</h1>
      <el-button 
        type="primary" 
        @click="addAccount" 
        icon="Plus"
      >
        Добавить учетную запись
      </el-button>
    </div>

    <div class="hint">
      <el-alert 
        title="Подсказка для поля Метка" 
        type="info" 
        :closable="false"
      >
        Введите текстовые метки через знак ; (точка с запятой). Максимум 50 символов.
      </el-alert>
    </div>

    <div class="accounts-list">
      <div v-for="account in accounts" :key="account.id" class="account-item">
        <AccountItem 
          :account="account"
          @update="updateAccount"
          @remove="removeAccount"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useAccountsStore } from './store/accounts'
import AccountItem from './components/AccountItem.vue'

const accountsStore = useAccountsStore()

const accounts = computed(() => accountsStore.accounts)

onMounted(() => {
  accountsStore.loadFromStorage()
})

const addAccount = () => {
  accountsStore.addAccount()
}

const updateAccount = (id: number, updates: any) => {
  accountsStore.updateAccount(id, updates)
}

const removeAccount = (id: number) => {
  accountsStore.removeAccount(id)
}
</script>

<style scoped>
.accounts-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.hint {
  margin-bottom: 30px;
}

.accounts-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style> 