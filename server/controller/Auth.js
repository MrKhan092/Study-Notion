const User=require('../models/User');
const OTP=require('../models/OTP');
const otpGenerator=require('otp-generator');
const Profile = require('../models/Profile');
const bcrypt=require('bcrypt');
const jwt=require("jsonwebtoken");
require('dotenv').config();




//send otp
exports.sendOTP=async(req,res)=>{

  try{
      //fetch the email of user
        const {email}=req.body;

        //finding if user 
        const checkUserPresent=await User.findOne({email});

        //if user already exist
        if(checkUserPresent){
            return res.status(401).json({
                success:false,
                message:"User already registered",
            });
        }


        //generate opt

        var otp=otpGenerator.generate(6,{
            upperCaseAlphabets:false,
            lowerCaseAlphabets:false,
            specialChars:false,
        });
        console.log("OTP generated :",otp);

        //check otp is unique or not
        let result=await OTP.findOne({otp:otp});
        while(result){
            
            otp=otpGenerator.generate(6,{
                upperCaseAlphabets:false,
                lowerCaseAlphabets:false,
                specialChars:false,
            });
            result=await OTP.findOne({otp:otp});
        }



        const otpPayload={email,otp};
        //create an entry for OTP

        const otpBody=await OTP.create(otpPayload);
        console.log(otpBody);

        //return successfull response
        res.status(200).json({
            success:true,
            message:"OTP Sent Successfully",
            otp,
        });

    }catch(error){
        console.log(error);
        return res.status(500).json({
            success:false,
            message:error.message,
        });
        
    }
}




//sign up
exports.signUp=async(req,res)=>{

    try{
        //fetch all the data from request
        const{
            firstName,
            lastName,
            email,
            password,
            confirmPassword,
            accountType,
            contactNumber,
            otp
        }=req.body;

        //do validation that user is entering all the data
        if (!firstName || !lastName || !email || !password || !confirmPassword || !otp) {
  return res.status(403).json({
    success: false,
    message: "All fields are required",
  });
}
        //check two password are equal or not
        if(password!==confirmPassword){
            return res.status(400).json({
                success:false,
                message:"Password and Confirm Password Values do not match,please try again",
            });
        }


        //check if user already exist
        const userExisting=await User.findOne({email});
        if(userExisting){
            return res.status(400).json({
                success:false,
                message:"User is already registed"
            });
        }

        const response = await OTP.find({ email }).sort({ createdAt: -1 }).limit(1)
        console.log(response)
        if (response.length === 0) {
            // OTP not found for the email
            return res.status(400).json({
                success: false,
                message: "The OTP is not valid",
            })
        } else if (otp !== response[0].otp) {
         // Invalid OTP
            return res.status(400).json({
                success: false,
                message: "The OTP is not valid",
            })
        }   
        //  Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        //create entry in password
         // Create the user
        let approved = ""
        approved === "Instructor" ? (approved = false) : (approved = true)


        //before it create the null profiledetails
        const profileDetails=await Profile.create({
            gender:null,
            dateOfBirth:null,
            about:null,
            contactNumber:null,
        });
        const user = await User.create({
            firstName,
            lastName,
            email,
            contactNumber,
            password: hashedPassword,
            accountType: accountType,
            approved: approved,
            additionalDetails: profileDetails._id,
            image:`https://api.dicebear.com/5.x/initials/svg?seed=${firstName} ${lastName}`,
        })
        // return res
        return res.status(200).json({
            success:true,
            message:"User is registered successfully",
            user,
        });

    }catch(error){
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"User cannot be registered , please try again"
        });
    }
}



//login
// Login controller for authenticating users
exports.login = async (req, res) => {
  try {
    // Get email and password from request body
    const { email, password } = req.body

    // Check if email or password is missing
    if (!email || !password) {
      // Return 400 Bad Request status code with error message
      return res.status(400).json({
        success: false,
        message: `Please Fill up All the Required Fields`,
      })
    }

    // Find user with provided email
    const user = await User.findOne({ email }).populate("additionalDetails")

    // If user not found with provided email
    if (!user) {
      // Return 401 Unauthorized status code with error message
      return res.status(401).json({
        success: false,
        message: `User is not Registered with Us Please SignUp to Continue`,
      })
    }

    // Generate JWT token and Compare Password
    if (await bcrypt.compare(password, user.password)) {
      const token = jwt.sign(
        { email: user.email, id: user._id, accountType: user.accountType },
        process.env.JWT_SECRET,
        {
          expiresIn: "24h",
        }
      )

      // Save token to user document in database
      user.token = token
      user.password = undefined
      // Set cookie for token and return success response
      const options = {
        expires: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        httpOnly: true,
      }
      res.cookie("token", token, options).status(200).json({
        success: true,
        token,
        user,
        message: `User Login Success`,
      })
    } else {
      return res.status(401).json({
        success: false,
        message: `Password is incorrect`,
      })
    }
  } catch (error) {
    console.error(error)
    // Return 500 Internal Server Error status code with error message
    return res.status(500).json({
      success: false,
      message: `Login Failure Please Try Again`,
    })
  }
}
//Change password
exports.changePassword=async (req,res)=>{
    try{
        //get data from req body
        const {oldPassword ,newPassword,confirmNewPassword}=req.body;
        //validation
        if(!oldPassword || !newPassword || !confirmNewPassword){

            return res.status(403).json({
                success:false,
                message:"All fieds are required , try again"
            });
        }
        if(newPassword!==confirmNewPassword){
            return res.status(401).json({
                success:false,
                message:"New password and Confirm password do not match",
            });
        }
        // 2. Get the logged-in user from JWT middleware
        const userId = req.user.id; // req.user is set in auth middleware
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        // 3. Check if old password is correct
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Old password is incorrect"
            });

        }
        
        // 4. Hash and save the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    }catch(error){
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Error changing password"
        });
    }
    
}