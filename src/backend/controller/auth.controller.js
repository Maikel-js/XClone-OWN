const authService = require('../service/auth.service')

async function register(req, res) {
    try {
        const { username, displayName, email, password } = req.body;

        if (!username || 
            typeof username !== "string" || 
            username.trim() === "" ) {
            return res.status(400).json({
                error: "Faltan campos por insertar o los cmapos deben ser validos"
            })
        }

        if (username.length < 5 || username.length > 15) {
            return res.status(400).json({
                error: "Tu nombre de usuario debe tener entre 5 y 15 caracteres"    
            })
        }

        const normalizedUsername = username.trim()

        if (displayName !== undefined &&
            typeof displayName !== "string"
        ) {
            return res.status(400).json({
                error: "Faltan campos por insertar o los campos deben ser validos"
            })
        }

        if (!email ||
            typeof email !== "string" ||
            email.trim() === ""
        ) {
            return res.status(400).json({
                error: "Faltan campos por insertar o los campos deben ser validos"
            })
        }

        const normalizedEmail = email.trim();

        if (!password ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                error: "Faltan campos por insertar"
            })
        }

        if (password.length < 10) {
            return res.status(400).json({
                error: "la contraseña debe tener minimo 10 caracteres"
            })
        }
        
        const user = await authService.registerUser(normalizedUsername, displayName, normalizedEmail, password)

        return res.status(201).json({
            state: "success",
            user
        })
    }catch(err){
        if (err.code === "USER_ALREADY_EXISTS") {
            return res.status(409).json({
                error: "Este usuario ya existe con este correo o nombre"
            })
        }else{
            return res.status(500).json({
                error: 'error interno del servicio'
            })
        }
    }
}

module.exports = {
    register
};