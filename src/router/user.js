const express = require('express')
const User = require('../models/user')
const auth  = require('../middleware/auth')
const sharp = require('sharp')
const multer = require('multer')
const {sendWelcomeEmail,sendCancelationEmail} = require('../email/account.js')
const router  = new express.Router()


router.post('/users',async(req,res) =>{
    const user = new User(req.body)
    try{
        await user.save()
        sendWelcomeEmail(user.email,user.name)
        const token = await user.generateAuthToken()
        console.log('Generated Token:', token)
        res.status(201).send({user,token})
    }catch(e){
      console.log('Error:', e)
        console.log('Error message:', e.message)

        res.status(400).send({
            error: e.message
        }) 
    }
})



router.post('/users/login',auth,async(req,res)=>{
   try{
     const user = await User.findByCredentials(req.body.email,req.body.password )
     const token = await user.generateAuthToken()
     res.send({ user,token })

   }catch(e){
    console.log(e)
    res.status(400).send()
   }
})

router.post('/users/logout',auth,async(req,res)=>{
    try{
      req.user.tokens = req.user.tokens.filter((token)=>{
        return token.token !== req.token
      })
      await req.user.save()

      res.send()
    }catch(e){      
        res.status(500).send()
    }
})

router.post('/users/logoutAll',auth,async(req,res)=>{
    try{
       req.user.tokens = []
       await req.user.save()
       res.send()   
    }catch(e){
     res.status(500).send()
    }
})

router.get('/users/me',auth,async(req,res) =>{
    res.send(req.user)
})

router.get('/users/:id',async(req,res)=>{
    const _id = req.params.id

    try{
        const user = await User.findById(_id)

        if(!user){
            return res.status(404).send()
        }

        res.send(user)
    }catch(e){
     
    }
})

router.patch('/users/me',auth, async(req,res) =>{
    const updates = Object.keys(req.body)
    const allowedUpdate = ["name","email","password","age"]
    const isValidOperation = updates.every((update) =>{ return allowedUpdate.includes(update)})

    if(!isValidOperation){
        return res.status(400).send({error:'Invalid updates! '})
    }

    try{
        const user =  req.user        
        updates.forEach((update) =>{user[update] = req.body[update]})

        await user.save()
        res.send(user)
    }catch(e){
        console.log(e)
       res.status(400).send(e)
    }
})

router.delete('/users/me',auth, async(req,res) =>{
    try{
       await req.user.deleteOne()
       res.send(req.user)
       sendCancelationEmail(req.user.email,req.user.name)
    }catch(e){
      console.log(e)
      res.status(500).send()
    }
})


const upload = multer({
    limits:{
        fileSize: 1000000
    },
    fileFilter(req,file,cb){
        if(!file.originalname.match(/\.(jpg|jpeg|png)$/)){
            return cb(new Error('Please upload an image'))
        }

        cb(undefined, true)
    }      
})

router.post('/users/me/avatar',auth,upload.single('avatar'),async(req,res)=>{
//  req.user.avatar = req.file.buffer //req.file contains the validated data from the multer 
const buffer =  await sharp(req.file.buffer).resize({width: 250, height:250}).png().toBuffer()
req.user.avatar = buffer 
 await req.user.save()
 res.send()
},(error,req,res,next)=>{
    res.status(400).send({error: error.message})
})

router.delete('/users/me/avatar',auth,async(req,res)=>{
    req.user.avatar = undefined
    await req.user.save()
    res.send()
})

router.get('/users/:id/avatar',async(req,res)=>{
    try{
      const user = await User.findById(req.params.id)

      if(!user || !user.avatar){
        throw new Error()
      }

      res.set('Content-Type','image/png')
      res.send(user.avatar)      
    }catch(e){
        res.status(404).send()
    }
})



module.exports= router