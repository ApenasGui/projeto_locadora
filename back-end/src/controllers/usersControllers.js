const pool = require('../db')
const bcrypt = require('bcrypt')
const emailValidator = require('email-validator')

exports.getUserById = async (req, res) => {
    const {id} = req.params
    try {
        const [rows] = await pool.query(`SELECT * FROM users WHERE id = ?`, [id])
        if (rows.length === 0){
            return res.status(404).json({
                error: 'User ID not found'
            })
        }
        res.json(rows[0])
    } catch(err) {
        console.error(err)
        res.status(500).json({
            error: 'Erro no server'
        })
    }
}

exports.getAllUsers = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM users')
        res.json(rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({
            error: 'Erro'
        })
    }
}

const saltRounds = 10


function passwordValidator(password) {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/
    return regex.test(password)
}

async function comparePasswords(nonHash, hashed) {
    const comparando_senhas = bcrypt.compare(nonHash, hashed)
    return await comparando_senhas
}

exports.createUser = async(req, res) => {
    const {
        name,
        email,
        password,
    } = req.body

    // validações
    if (!name || !email || !password) {
        return res.status(400).json({
            error: "Preencha todos os campos"
        })
    }
    
    if(!emailValidator.validate(email)) {
        return res.status(400).json({
            error: 'Email inválido'
        })
    }
    if(!passwordValidator(password)){
        return res.status(400).json({
            error: 'Senha inválida'
        })
    }
    
    try {
        let hashedPassword = await bcrypt.hash(password, saltRounds)
        const [result] = await pool.query(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email, hashedPassword]
        )
    } catch (err) {
        console.error(err)

        if (err.code == 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'Email ou CPF já cadastrado'
            })
        }

        res.status(500).json({
            error: 'Erro ao criar usuário',
            details: err.message
        })
    }
}

exports.deleteUser = async (req, res) => {
    const {id} = req.params
    try {
        const [result] = await pool.query('DELETE FROM users WHERE id = ?', [id])
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    error: 'User ID not found'
                })
            }
            res.json({message: 'User deleted successfully'})

        } catch (err) {
            console.error(err)
            res.status(500).json({
                error: 'Erro ao deletar usuário'
            })
        }
    }

exports.updateUser = async (req, res) => {
    const {id} = req.params
    const {password, newPassword} = req.body

    if (!password || !newPassword) {
        return res.status(400).json({
            error: 'Preencha todos os campos'
        })
    }

    if (!passwordValidator(newPassword)) {
        return res.status(400).json({
            error: 'Senha inválida'
        })
    }

    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id])
        if (rows.length === 0) {
            return res.status(404).json({
                error: 'User ID not found'
            })
        }
        const user = rows[0]
        const passwordMatch = await comparePasswords(password, user.password)
        if (!passwordMatch) {
            return res.status(401).json({
                error: 'Senha incorreta'
            })
        }
        const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds)
        await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedNewPassword, id])
        res.json({message: 'Password updated successfully'})
    } catch (err) {
        console.error(err)
        res.status(500).json({
            error: 'Erro ao atualizar senha'
        })
    }
}