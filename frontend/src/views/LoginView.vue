<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import JqxInput from '@/vendor/jqwidgets-vue3/vue_jqxinput.vue'
import JqxPasswordInput from '@/vendor/jqwidgets-vue3/vue_jqxpasswordinput.vue'
import JqxButton from '@/vendor/jqwidgets-vue3/vue_jqxbuttons.vue'
import JqxValidator from '@/vendor/jqwidgets-vue3/vue_jqxvalidator.vue'
import AppIcon from '@/components/AppIcon.vue'
import { useAuthStore } from '../stores/auth'
import logo from '@/assets/logo.jpg'

const authStore = useAuthStore()
const router = useRouter()

const host = ref('')
const username = ref('')
const password = ref('')

const hostRef = ref(null)
const userRef = ref(null)
const passRef = ref(null)
const validatorRef = ref(null)

const features = [
  { icon: 'shield', text: 'vSphere 8+ 支援' },
  { icon: 'cube', text: 'OVA 自動封裝' },
  { icon: 'server', text: 'MinIO 安全儲存' },
]

// 為 jQWidgets 內部實際的 <input> 補上 id 與 autocomplete（label for 與瀏覽器自動填入皆需要）
const bindField = (comp, id, autocomplete) => {
  const el = document.querySelector(`${comp.componentSelector} input`)
  if (el) {
    el.id = id
    el.setAttribute('autocomplete', autocomplete)
  }
}

// JqxValidator 目標指向外層 .field__control（無 jqxWidget），讓錯誤 label 整齊插入於各輸入框正下方而不被裁切
onMounted(() => {
  bindField(hostRef.value, 'login-host', 'off')
  bindField(userRef.value, 'login-user', 'username')
  bindField(passRef.value, 'login-pass', 'current-password')

  const requiredRule = (controlSelector, comp, message, trim = true) => ({
    input: controlSelector,
    message,
    action: 'keyup, blur',
    hintRender: (msg, inputEl) => {
      const label = window.JQXLite('<label class="jqx-validator-error-label jqx-validator-error-label-fluent"></label>')
      label.html(msg)
      label.insertAfter(inputEl)
      return label
    },
    rule: () => {
      const v = comp.val() || ''
      return Boolean(trim ? v.trim() : v)
    },
  })

  validatorRef.value?.createComponent({
    rules: [
      requiredRule('#field-host', hostRef.value, '請輸入 vCenter Host'),
      requiredRule('#field-user', userRef.value, '請輸入使用者名稱'),
      requiredRule('#field-pass', passRef.value, '請輸入密碼', false),
    ],
    hintType: 'label',
    animationDuration: 150,
  })
})

const doLogin = async () => {
  const success = await authStore.login({
    host: host.value.trim(),
    username: username.value.trim(),
    password: password.value,
  })
  if (success) {
    router.push('/dashboard')
    return
  }
  password.value = ''
  passRef.value?.val('')
}

// JqxButton 底層為 <div>，需手動觸發驗證；驗證成功後才送出
const onSubmit = () => {
  if (authStore.loading) return
  host.value = hostRef.value?.val() ?? host.value
  username.value = userRef.value?.val() ?? username.value
  password.value = passRef.value?.val() ?? password.value
  validatorRef.value?.validate(document.getElementById('login-form'))
}
</script>

<template>
  <section class="page-shell login-page">
    <div class="login-grid">
      <div class="login-brand">
        <figure class="brand-frame glass-panel">
          <img
            :src="logo"
            alt="vSphere VM Exporter"
            class="brand-frame__img"
          >
        </figure>
        <h1 class="login-brand__title">
          vSphere VM Exporter
        </h1>
        <p class="login-brand__desc">
          安全登入 vCenter，快速管理與匯出 VM。
        </p>
        <ul class="feature-list">
          <li
            v-for="f in features"
            :key="f.text"
            class="feature-chip"
          >
            <AppIcon
              :name="f.icon"
              :size="16"
            />
            {{ f.text }}
          </li>
        </ul>
      </div>

      <div class="login-card glass-panel">
        <div class="login-card__head">
          <span
            class="login-card__icon"
            aria-hidden="true"
          >
            <AppIcon
              name="server"
              :size="22"
            />
          </span>
          <h2>登入 vCenter</h2>
          <p>請輸入連線資訊</p>
        </div>

        <JqxValidator
          ref="validatorRef"
          :auto-create="false"
          @validation-success="doLogin"
        >
          <form
            id="login-form"
            class="form-stack"
            novalidate
            @submit.prevent="onSubmit"
          >
            <div class="field">
              <label
                class="field__label"
                for="login-host"
              >vCenter Host</label>
              <div
                id="field-host"
                class="field__control"
              >
                <JqxInput
                  ref="hostRef"
                  v-model="host"
                  theme="fluent"
                  width="100%"
                  :height="44"
                  place-holder="例如：vcenter.example.local"
                  @keyup.enter="onSubmit"
                />
              </div>
            </div>
            <div class="field">
              <label
                class="field__label"
                for="login-user"
              >Username</label>
              <div
                id="field-user"
                class="field__control"
              >
                <JqxInput
                  ref="userRef"
                  v-model="username"
                  theme="fluent"
                  width="100%"
                  :height="44"
                  place-holder="administrator@vsphere.local"
                  @keyup.enter="onSubmit"
                />
              </div>
            </div>
            <div class="field">
              <label
                class="field__label"
                for="login-pass"
              >Password</label>
              <div
                id="field-pass"
                class="field__control"
              >
                <JqxPasswordInput
                  ref="passRef"
                  v-model="password"
                  theme="fluent"
                  width="100%"
                  :height="44"
                  :show-password-icon="true"
                  place-holder="請輸入密碼"
                  @keyup.enter="onSubmit"
                />
              </div>
            </div>

            <div
              v-if="authStore.error"
              class="inline-alert is-error"
              role="alert"
            >
              <AppIcon
                name="alert"
                :size="18"
              />
              <span>{{ authStore.error }}</span>
            </div>

            <JqxButton
              class="neo-btn neo-btn-primary"
              theme="fluent"
              width="100%"
              :height="46"
              :disabled="authStore.loading"
              @click="onSubmit"
            >
              <span class="btn-inner">{{ authStore.loading ? '連線驗證中...' : '登入' }}</span>
            </JqxButton>
          </form>
        </JqxValidator>
      </div>
    </div>
  </section>
</template>
