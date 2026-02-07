import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
    const userInfo = ref({
        username: '',
        phone: '',
    })

    const isLoggedIn = ref(false)
    const token = ref('')

    // 初始化方法，从localStorage恢复登录状态
    const initializeFromStorage = () => {
        const storedToken = localStorage.getItem('token')
        if (storedToken) {
            token.value = storedToken
            isLoggedIn.value = true
            
            // 尝试从localStorage获取用户信息
            const storedUserInfo = localStorage.getItem('userInfo')
            if (storedUserInfo) {
                try {
                    const parsedUserInfo = JSON.parse(storedUserInfo)
                    userInfo.value = parsedUserInfo
                } catch (e) {
                    console.error('Failed to parse stored user info:', e)
                }
            }
        }
    }

    // 初始化时自动执行一次
    initializeFromStorage()

    const setUserInfo = (user: { username: string, phone: string }) => {
        userInfo.value = user
        // 保存用户信息到localStorage
        localStorage.setItem('userInfo', JSON.stringify(user))
    }

    const login = (tokenValue: string, user: { username: string, phone: string }) => {
        token.value = tokenValue
        setUserInfo(user)
        isLoggedIn.value = true
        localStorage.setItem('token', token.value)
    }

    const logout = () => {
        userInfo.value = { username: '', phone: '' }
        isLoggedIn.value = false
        token.value = ''
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
    }

    return {
        userInfo,
        isLoggedIn,
        token,
        setUserInfo,
        login,
        logout,
        initializeFromStorage
    }
})