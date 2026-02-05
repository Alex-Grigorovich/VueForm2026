echo <template>
  <el-card class="account-card">
    <template #header>
      <div class="card-header">
        <span>Учетная запись #{{ account.id }}</span>
        <el-button 
          type="danger" 
          @click="$emit('remove', account.id)"
          icon="Delete"
          circle
        />
      </div>
    </template>

    <div class="account-fields">
      <!-- Метки -->
      <div class="field">
        <label>Метка:</label>
        <el-input
          v-model="localLabels"
          placeholder="Введите метки через ;"
          :maxlength="50"
          @blur="updateLabels"
          show-word-limit
        />
        <div class="field-hint">Необязательное поле. Максимум 50 символов</div>
      </div>

      <!-- Тип записи -->
      <div class="field">
        <label>Тип записи:</label>
        <el-select 
          v-model="localType" 
          @change="onTypeChange"
          class="type-select"
        >
          <el-option label="LDAP" value="LDAP" />
          <el-option label="Локальная" value="Локальная" />
        </el-select>
      </div>

      <!-- Логин -->
      <div class="field">
        <label class="required">Логин:</label>
        <el-input
          v-model="localLogin"
          placeholder="Введите логин"
          :maxlength="100"
          @blur="updateLogin"
          :class="{ 'error-field': account.errors?.login }"
        />
        <div class="field-hint">Обязательное поле. Максимум 100 символов</div>
      </div>

      <!-- Пароль (только для локального типа) -->
      <div v-if="localType === 'Локальная'" class="field">
        <label class="required">Пароль:</label>
        <el-input
          v-model="localPassword"
          type="password"
          placeholder="Введите пароль"
          :maxlength="100"
          @blur="updatePassword"
          show-password
          :class="{ 'error-field': account.errors?.password }"
        />
        <div class="field-hint">Обязательное поле. Максимум 100 символов</div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed, watch, defineProps, defineEmits } from 'vue'
import { useAccountsStore } from '../store/accounts'
import type { Account } from '../store/accounts'

const props = defineProps<{
  account: Account
}>()

const emit = defineEmits<{
  update: [id: number, updates: Partial<Account>]
  remove: [id: number]
}>()

const accountsStore = useAccountsStore()

// Локальные реактивные данные для редактирования
const localLabels = ref(accountsStore.labelsToString(props.account.labels))
const localType = ref(props.account.type)
const localLogin = ref(props.account.login)
const localPassword = ref(props.account.password || '')

// Обработчики изменений
const updateLabels = () => {
  const labels = accountsStore.parseLabels(localLabels.value)
  emit('update', props.account.id, { labels })
}

const onTypeChange = () => {
  const updates: Partial<Account> = { type: localType.value }
  if (localType.value === 'LDAP') {
    updates.password = null
    localPassword.value = ''
  }
  emit('update', props.account.id, updates)
}

const updateLogin = () => {
  emit('update', props.account.id, { login: localLogin.value })
}

const updatePassword = () => {
  emit('update', props.account.id, { password: localPassword.value })
}

// Следим за изменениями извне
watch(() => props.account, (newAccount) => {
  localLabels.value = accountsStore.labelsToString(newAccount.labels)
  localType.value = newAccount.type
  localLogin.value = newAccount.login
  localPassword.value = newAccount.password || ''
}, { deep: true })
</script>

<style scoped>
.account-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.account-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.field {
  display: flex;
  flex-direction: column;
}

.field label {
  margin-bottom: 8px;
  font-weight: 500;
}

.field label.required::after {
  content: " *";
  color: #f56c6c;
}

.field-hint {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.error-field {
  :deep(.el-input__wrapper) {
    border-color: #f56c6c;
  }
}

@media (max-width: 768px) {
  .account-fields {
    grid-template-columns: 1fr;
  }
}
</style> 