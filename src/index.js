const express = require('express');
require('./db/mongoose')
const User = require('./models/user')
const Task = require('./models/task')
const userRouter = require('./router/user')
const taskRouter = require('./router/task')
const app = express();
const auth = require('./middleware/auth')
const port = process.env.PORT || 3000;

const multer = require('multer')
const upload = multer({
    dest:'images',
    limits:{
        fileSize: 1000000
    },
    filefilter(req,file,cb){
         if(!file.originalname.endsWith('.pdf')){
            return cb(new Error('Please upload a PDF'))
         }
         
        // cb(new Error('File must be a PDF'))
        // cb(undefined,true)
        // cb(undefined,false)
    }
})

const errorMiddleware = (req,res,next) =>{
    throw new Error("From my middleware")
}

app.post('/upload',upload.single('upload'),(req,res)=>{
    res.send()
}, (error,req,res,next)=>{
    res.status(400).send({error: error.message})
})

app.delete('/users/me/avatar',auth)

app.use(express.json())
app.use(userRouter)
app.use(taskRouter)

app.listen(port,()=>{
    console.log('Server is up on port'+ port);
})



