const API_URL = 'http://localhost:3000/api/users'

const registerForm = document.getElementById('registerForm')
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault()
        const name = document.getElementById('name').value
        const email = document.getElementById('email').value
        const password = document.getElementById('passwordInput').value

        try {
            const res = await fetch(`${API_URL}/createUser`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            })
            const data = await res.json()
            alert(data.message || 'Usuário cadastrado com sucesso!')
            window.location.href = 'login.html'
        } catch (error) {
            console.error('Erro ao cadastrar usuário:', error)
        }
    })
}

const loginForm = document.getElementById('loginForm')
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault()
        const email = document.getElementById('email').value
        const password = document.getElementById('passwordInput').value
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        })
        const data = await res.json()
        if (res.ok) {
            localStorage.setItem('token', data.token)
            alert('Login bem-sucedido!')
            window.location.href = 'dashboard.html'
        }
        else {
            alert(data.error || 'Erro ao fazer login.')
        }
    })
}

if(window.location.pathname.endsWith('dashboard.html')) {
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('token')
        window.location.href = 'login.html'
    })
    if (!token || token === 'undefined') {
        window.location.href = 'login.html'
    } else {
        fetchUserData()
        document.getElementById('userInfo').textContent = `Olá, ${userData.username} (${userData.email})`
    }
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('token')
        window.location.href = 'login.html'
    })
}

let token = localStorage.getItem('token')