const sgMail = require('@sendgrid/mail')

sgMail.setApiKey(process.env.SENDGRID_API_Key)    

const sendWelcomeEmail = (email,name) =>{
    sgMail.send({
        to: email,
        from:'adityagodsay16032004@gmail.com',
        subject:'Welcome to the App',
        text:`Welcome to the app ${name}, Let me know how you get along with the app.`,
    })
}

// Goal: Pull JWT secret and database URL into env vars

// 1. Create two new env vars: JWT_SECRET and MONGODB_URL
// 2. Setup values for each in the development env files
// 3. Swap out three hardcoded values
// 4. Test your work. Create new user and get their profile

const sendCancelationEmail = (email,name) =>{
   sgMail.send({
        to: email,
        from:'adityagodsay16032004@gmail.com',
        subject:'Sorry to see you go',
        text:`Goodbye ${name}  hope to see you back soon`,
    })
}

module.exports ={
    sendWelcomeEmail,
    sendCancelationEmail
}