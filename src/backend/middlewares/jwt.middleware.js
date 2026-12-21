const jwt = require('jsonwebtoken')
require('dotenv').config()

function autenticateToken(req, res, next){ 
    const token = req.headers.autorization?.split(' ')[1];
    if (!token){
        return res.status(401).json({
            error: "token no encontrado"
        })
    }
    try{
        req.user = jwt.verify(token, process.env.JWT_SECRET)
        next()
    }catch{
        res.sendStatus(403)
    }
}

module.exports = {
    autenticateToken
}