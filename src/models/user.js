const validator = require('validator');
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const jwt  = require('jsonwebtoken')
const Task = require('./task')

const userSchema = new mongoose.Schema({
    name:{
      type:String,
      required:true,
      trim: true
    },

    email:{
      type:String,
      unique:true,
      requied:true,
      trim:true,
      lowercase:true,
       validate: {
      validator: (value) => validator.isEmail(value),
      message: (props) => `${props.value} is not a valid email address`,
    },

    },
    age:{
      type:Number,
      validate(value){
        if(value < 0){
             throw new Error('Age must be a positive number')
        }
      }
    },
    password:{
        type:String,
        required:true,
        minLength:7,
        trim:true,
        validate: {
        validator: function (v) {
            // Returns false if the string contains "password" (case-insensitive)
            return !v.toLowerCase().includes('password');
        }},
        
    },

    tokens:[{ //way to declare sub documents
      token:{
        type:String,
        required:true
      }
    }],

    avatar:{
      type:Buffer
    }
}, {
  timestamps:true
}
)

userSchema.virtual('tasks',{
  ref: 'Task',
  localField:'_id',
  foreignField:'owner'
})

// userSchema.statics.findByCredentials = async (email, password) => {

//     console.log('Email received:', email)
//     console.log('Password received:', !!password)

//     const user = await User.findOne({ email: email })

//     console.log('User found:', !!user)

//     if (!user) {
//         throw new Error('Unable to login')
//     }

//     console.log('Stored password exists:', user.password)

//     const isMatch = await bcrypt.compare(password, user.password)

//     console.log('Password matched:', isMatch)

//     if (!isMatch) {
//         throw new Error('Unable to login')
//     }

//     return user
// }

//to manipulate the response object 
userSchema.methods.toJSON = function(){
  const user = this
  const userObject = user.toObject()

  delete userObject.password
  delete userObject.tokens
  delete userObject.avatar

  return userObject
}

// Use methods when you want to perform an operation on an individual user document.
userSchema.methods.generateAuthToken = async function(){
  const user = this
  const token = jwt.sign({_id: user._id.toString()},process.env.JWT_SECRET)

  user.tokens = user.tokens.concat({token:token})
  await user.save()

  return token 
}

// Use statics when you want to perform an operation using the Model itself, rather than an individual document.
userSchema.statics.findByCredentials = async(email,password) =>{
  const user = await User.findOne({ email: email})


      if(!user){
        throw new Error('Unable to login')
      }

      const isMatch = await bcrypt.compare(password,user.password)

      if(!isMatch){
        throw new Error('Unable to login')
      }

      return user
}

// Hash the plain text model before saving
userSchema.pre('save', async function(){
   const user = this
   
   if(user.isModified('password')){
    user.password  = await bcrypt.hash(this.password,8)
   }
})

//Delete user task when user is removed 
userSchema.pre('deleteOne', { document: true, query: false }, async function () {
    const user = this

    await Task.deleteMany({ owner: user._id })
})

const User = mongoose.model('User',userSchema)

module.exports = User