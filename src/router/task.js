const express = require('express')
const Task = require('../models/task')
const auth = require('../middleware/auth')  
const User = require('../models/user')
const router  = new express.Router()


// Goal: Setup support for skip

// 1. Setup "skip" option
// - Parse query value to integer
// 2. Fire off some requests  test it's working
// - Fetch the 1st page of 2 and then the 3rd page of 2
// - Fetch the 1st page of 3 and then the 2nd page of 3

router.get('/task',auth,async (req,res)=>{
    const match = {}
    const sort = {}

    if(req.query.completed){
      match.completed = req.query.completed === 'true'
    }

    if(req.query.sortBy){
      const parts = req.query.sortBy.split(':')
      sort[parts[0]] = parts[1] ==='desc' ? -1 : 1
    }

    try{
    const user = await User.findById(req.user._id)
    await user.populate({
      path:'tasks',
      match,
      options:{
        limit:parseInt(req.query.limit),
        skip:parseInt(req.query.skip),
        sort
      }
    })
    res.send(user.tasks)
    }catch(e){

    }
    
})

router.get('/task/:id',auth,async(req,res)=>{
    const _id = req.params.id

    try{
    const task = await Task.findOne({_id,owner:req.user._id})

     if(!task){
        return res.status(404).send()
     }

     res.send(task)
    }catch(e){
      res.send(500).send()
    }
})




router.patch('/task/:id',auth,async (req,res)=>{
    const updates = Object.keys(req.body)
    const allowedUpdate = ["description","completed"]
    const isValidOperation = updates.every((update) =>{return allowedUpdate.includes(update)})

    if(!isValidOperation){
        return res.status(400).send({error:'Invalid updates! '})
    }

    try{

        const task = await Task.findOne({_id:req.params.id,owner:req.user._id}) 
        
    
      if(!task){
        res.status(404).send()
      }

        updates.forEach((update) =>task[update] = req.body[update])
        await task.save()

      res.send(task)
    }catch(e){
       res.status(400).send(e)
    }
})



router.delete('/task/:id',auth,async(req,res)=>{
    try{
       const task  = await Task.findByIdAndDelete({_id:req.params.id,owner:req.user._id})

       if(!task){
        return res.status(404).send()
       }

       res.send(task)
    }catch(e){
      res.status(500).send()
    }
})

router.post('/task',auth,(req,res) =>{
    const task = new Task({
        ...req.body,
        owner:req.user._id

    })
    console.log(req.user)
    console.log(req.user._id)

     task.save().then(() =>{
        res.send(task)
     }).catch((e) =>{
        res.status(400)
        res.send(e)
     })
})

module.exports = router