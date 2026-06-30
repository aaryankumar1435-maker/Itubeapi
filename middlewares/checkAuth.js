const jwt = require('jsonwebtoken');

module.exports = async (req , res , next) =>{
  try{

    const token = req.headers.authorization.split(" ")[1]
    await jwt.verify(token , process.env.JWT_SECRET)
    next()
  }
  catch(err){

    console.log(err);
    return res.status(500).json({
      error:"Invalid Token"
    })
  }
}




























// const jwt = require('jsonwebtoken')

// module.exports = async (req , res , next)=>{
// try{

//   console.log(req.headers.authorization.split(" ")[1]);
//   console.log(req.headers);
// // await jwt.verify('')

// }catch(err){
//   console.log(err)

//   return res.status(500).json({
//     error:'invalid token'
//   })
// }
// next()
// }

// // const jwt = require('jsonwebtoken');

// // module.exports = async (req, res, next) => {
// //   try {
// //     console.log(req.headers);

// //     const authHeader = req.headers.authorization;

// //     if (!authHeader) {
// //       return res.status(401).json({
// //         error: 'Authorization header missing'
// //       });
// //     }

// //     const token = authHeader.split(" ")[1];

// //     console.log(token);

// //     next();
// //   } catch (err) {
// //     console.log(err);

// //     return res.status(401).json({
// //       error: 'Invalid token'
// //     });
// //   }
// // };