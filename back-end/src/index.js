require('dotenv').config()

const express = require('express')
const app = express()
const userRoutes = require('./routes/users.js')
const authRoutes = require('./routes/auth.js')
const cors = require('cors')

app.use(express.json())

app.get('/', (req, res) => {
    res.json({
        ok:true,
        message: 'API rodando'
    })
})

app.use(cors())
app.use('/api/users', userRoutes)
app.use('/auth', authRoutes)
app.use('/api/movies', require('./routes/movies.js'))

const pool = require('./db.js')
app.get('/db-test', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 + 1 AS result')
        res.json({
            db:rows[0]
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({
            error: 'Erro na conexão com o banco',
            details: err.message
        })
    }
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`))