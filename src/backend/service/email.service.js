const nodemailer = require('nodemailer')
require('dotenv').config()

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.GMAIL_USER,
        type: 'OAuth2',
        clientId: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        refreshToken: process.env.REFRESH_TOKEN
    }
})

async function sendVerificationCode(email, code){
    await transporter.sendMail({
        from: process.env.GMAIL_USER,
        to:email,
        subject: 'Verifica tu cuenta de XClone',
        text: `Este es el codigo de autenticacion ${code}`
    })
}

module.exports = {
    sendVerificationCode
}