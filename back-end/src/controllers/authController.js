const pool = require('../db')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const SECRET_KEY = process.env.JWT_TOKEN_SECRET

exports.login = async (req, res) => {
    const { email, password } = req.body
    if (!email || !password) {
        return res.status(400).json({
            error: "Preencha todos os campos"
        })
    }
    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email])
        if (rows.length === 0) {
            return res.status(401).json({
                error: 'Email ou senha incorretos'
            })
        }
        const user = rows[0]
        const isValidPassword = await bcrypt.compare(password, user.password)
        if (!isValidPassword) {
            return res.status(401).json({
                error: 'Senha incorreta'
            })
        }

        const token = jwt.sign(
            { id: user.id, 
            email: user.email }, SECRET_KEY, { expiresIn: '30min' })
        res.json({
            message: 'Login bem-sucedido',
            token,
            user: { id: user.id, email: user.email, name: user.name }
        })
    }
    catch (err) {
        console.error(err)
        res.status(500).json({
            error: 'Erro ao processar login'
        })
    }
}