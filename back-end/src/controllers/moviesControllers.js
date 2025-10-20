const pool = require('../db')

exports.getAllMovies = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM movies')
        res.json(rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ 
            error: 'Erro ao buscar filmes' 
        })
    }
}

exports.getMovieById = async (req, res) => {
    const { id } = req.params
    try {
        const [rows] = await pool.query('SELECT * FROM movies WHERE id = ?', [id])
        if (rows.length === 0) {
            return res.status(404).json({ 
                error: 'Filme não encontrado' 
            })
        }
        res.json(rows[0])
    } catch (err) {
        console.error(err)
        res.status(500).json({
            error: 'Erro ao buscar filme'
        })
    }
}

exports.createMovie = async (req, res) => {
    const { 
        title, 
        director, 
        release_year, 
        genre,
        duration_min,
        total_copies,
        available_copies,
        rental_price,
        cover_image_url
     } = req.body
    if (!title || !director || !release_year || !genre || !rental_price) {
        return res.status(400).json({
            error: 'Preencha todos os campos'
        })
    }
    if (isNaN(release_year) || release_year < 1800 || release_year > new Date().getFullYear()) {
        return res.status(400).json({
            error: 'Ano de lançamento inválido'
        })
    }
    if (isNaN(rental_price) || rental_price < 0) {
        return res.status(400).json({
            error: 'Preço de locação inválido'
        })
    }
    if (duration_min && (isNaN(duration_min) || duration_min <= 0)) {
        return res.status(400).json({
            error: 'Duração inválida'
        })
    }
    if (total_copies && (isNaN(total_copies) || total_copies < 0)) {
        return res.status(400).json({
            error: 'Número total de cópias inválido'
        })
    }
    if (available_copies > total_copies) {
        return res.status(400).json({
            error: 'Número de cópias disponíveis não pode ser maior que o número total de cópias'
        })
    }
    try {
        const [result] = await pool.query(
            'INSERT INTO movies (title, director, release_year, genre, duration_min, total_stock, available_stock, rental_price, cover_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [title, director, release_year, genre, duration_min, total_copies, available_copies, rental_price, cover_image_url]
        )
        res.status(201).json({
            message: 'Filme criado com sucesso',
            movieId: result.insertId
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({
            error: 'Erro ao criar filme'
        })
    }
}