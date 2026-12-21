const authService = require('../service/auth.service')

async function register(req, res) {
    try {
        const regex = /^\w+$/;

        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

        const { username, displayName, email, password } = req.body;

        if (typeof username !== "string") {
            return res.status(400).json({
                error: "dato ingresado invalido"
            })
        }

        const normalizedUsername = username.trim()

        if (!regex.test(normalizedUsername)) {
            return res.status(400).json({
                error: "El nombre contiene caracteres invalidos"
            })
        }

        if (!normalizedUsername ||
            typeof normalizedUsername !== "string" ||
            normalizedUsername.trim() === "") {
            return res.status(400).json({
                error: "Faltan campos por insertar o los cmapos deben ser validos"
            })
        }

        if (normalizedUsername.length < 3 || normalizedUsername.length > 25) {
            return res.status(400).json({
                error: "Tu nombre de usuario debe tener entre 5 y 15 caracteres"
            })
        }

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

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                error: "Tu correo electronico no es valido"
            })
        }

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

        await authService.registerUser(normalizedUsername, displayName, normalizedEmail, password)

        return res.status(202).json({
            state: "pending_verification",
        })
    } catch (err) {
        if (err.code === "USER_ALREADY_EXISTS") {
            return res.status(409).json({
                error: "Este usuario ya existe con este correo o nombre"
            })
        } else {
            return res.status(500).json({
                error: 'error interno del servicio'
            })
        }
    }
}

async function verifyEmail(req, res) {
    try {
        const regex = /^\d{6}$/

        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

        const { email, code } = req.body;

        if (!code) {
            return res.status(400).json({
                error: "Se requiere el codigo de verificacion"
            })
        }

        if (typeof code !== "string" ||
            !regex.test(code)
        ) {
            return res.status(400).json({
                error: "Codigo invalido"
            })
        }

        if (typeof email !== "string" ||
            !emailRegex.test(email)
        ) {
            return res.status(400).json({
                error: "correo invalido"
            })
        }

        const pendingRegistration = await authService.verifyRegistrationCode(email, code)

        const createdUser = await authService.createUserFromPendingRegistration(pendingRegistration)

        return res.status(201).json({
            state: "success",
            createdUser
        })
    } catch (error) {
        switch (error.code) {
            case "CODE_INVALID":
                res.status(400).json({
                    error: "Codigo invalido"
                })
                break;

            case "CODE_EXPIRED":
                res.status(400).json({
                    error: "El codigo ha expirado"
                })
                break;

            case "REQUIRED_CODE":
                res.status(400).json({
                    error: "Se requiere el codigo para continuar"
                })
                break;

            case "NON_EXISTENT_EMAIL":
                res.status(404).json({
                    error: "Correo inexistente"
                })
                break;
            default:
                res.status(500).json({
                    error: "Error inesperado en el servidor"
                })
                break;
        }
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || typeof email !== "string") {
            return res.status(400).json({
                error: "email ausente o invalido"
            })
        }

        if (!password || typeof password !== "string") {
            return res.status(400).json({
                error: "contraseña ausente o invalida"
            })
        }

        const userLoged = await authService.loginUser(email, password)

        res.status(200).json({
            state: "success",
            userLoged
        })
    } catch (error) {
        if (error.code === "INVALID_CREDENTIALS") {
            return res.status(401).json({
                error: "Credenciales invalidas"
            })
        }

        console.error(error, error.message, error.code)
        // return res.status(500).json({
        //     error: "error inesperado en el servidor"
        // })
    }
}

async function me(req, res) {
    try {
        const { id } = req.user;
        const result = await pool.query(
            `SELECT id, username, "displayName", email FROM "User" WHERE id = $1`,
            [id]
        );

        if (!result.rows[0]) return res.status(404).json({ error: 'No encontrado' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

module.exports = {
    register,
    verifyEmail,
    login,
    me
};