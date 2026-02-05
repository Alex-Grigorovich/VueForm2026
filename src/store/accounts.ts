import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Label {
  text: string
}

export interface Account {
  id: number
  labels: Label[]
  type: 'LDAP' | 'Локальная'
  login: string
  password: string | null
  errors?: {
    login?: boolean
    password?: boolean
  }
}

export const useAccountsStore = defineStore('accounts', () => {
  const accounts = ref<Account[]>([])

  // Загрузка из localStorage при инициализации
  const loadFromStorage = () => {
    const saved = localStorage.getItem('accounts')
    if (saved) {
      accounts.value = JSON.parse(saved)
    }
  }

  // Сохранение в localStorage
  const saveToStorage = () => {
    localStorage.setItem('accounts', JSON.stringify(accounts.value))
  }

  // Добавление новой учетной записи
  const addAccount = () => {
    const newAccount: Account = {
      id: Date.now(),
      labels: [],
      type: 'Локальная',
      login: '',
      password: ''
    }
    accounts.value.push(newAccount)
  }

  // Удаление учетной записи
  const removeAccount = (id: number) => {
    accounts.value = accounts.value.filter(account => account.id !== id)
    saveToStorage()
  }

  // Обновление учетной записи
  const updateAccount = (id: number, updates: Partial<Account>) => {
    const index = accounts.value.findIndex(acc => acc.id === id)
    if (index !== -1) {
      accounts.value[index] = { ...accounts.value[index], ...updates }
      validateAccount(accounts.value[index])
      saveToStorage()
    }
  }

  // Валидация учетной записи
  const validateAccount = (account: Account) => {
    const errors: Account['errors'] = {}
    
    if (!account.login.trim()) {
      errors.login = true
    }
    
    if (account.type === 'Локальная' && !account.password) {
      errors.password = true
    }
    
    account.errors = errors
    return Object.keys(errors).length === 0
  }

  // Преобразование строки меток в массив объектов
  const parseLabels = (labelsString: string): Label[] => {
    if (!labelsString.trim()) return []
    
    return labelsString
      .split(';')
      .map(label => label.trim())
      .filter(label => label.length > 0)
      .map(label => ({ text: label }))
  }

  // Преобразование массива меток в строку
  const labelsToString = (labels: Label[]): string => {
    return labels.map(label => label.text).join('; ')
  }

  return {
    accounts,
    loadFromStorage,
    addAccount,
    removeAccount,
    updateAccount,
    validateAccount,
    parseLabels,
    labelsToString
  }
}) 