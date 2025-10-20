const express = require('express')
const router = express.Router()
const userController = require('../controllers/usersControllers')
const {authenticateToken} = require('../../middleware/authMiddleware')

router.post('/createUser', userController.createUser)   
router.get('/', userController.getAllUsers)
router.get('/:id', userController.getUserById)
router.put('/updatePassword/:id', authenticateToken, userController.updateUser)
router.delete('/deleteUser/:id', authenticateToken, userController.deleteUser)

module.exports = router