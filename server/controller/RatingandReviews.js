const RatingandReviews=require("../models/RatingAndReviews");

const Course = require("../models/Course");
const { default: mongoose } = require("mongoose");

//create rating
exports.createRating=async(req,res)=>{
    try{

        //get user id
        const userId=req.user.id;

        //fetch data from req body
        const{rating,review,courseId}=req.body;
        

        //check if user is enrolled in that course for which he is giving review and rating

        const courseDetail=await Course.findOne(
                                                {_id:courseId,
                                                    studentsEnrolled:{$elemMatch:{$eq:user}},
                                                }
        );
        if(!courseDetail){
            return res.status(404).json({
                success:false,
                message:"Student is not enrolled in this course",
            });
        }
        //check user has not reviewed it previously
        const alreadyReviewed=await RatingandReviews.findOne({
                                                        user:userId,
                                                        course:courseId
        });
        if(alreadyReviewed){
            return res.status(403).json({
                success:false,
                message:"course is already reviewed by the user",
            });
        }

        //create rating and review
        const  ratingReview=await RatingandReviews.create({
                                                    rating,
                                                    review,
                                                    course:courseId,
                                                    user:userId,
        });
        //update the course wuth rating and review
        const updatedCourseDeatil=await Course.findByIdAndUpdate({_id:courseId} ,
                                        {
                                            $push:{
                                                ratingAndReviews:ratingReview._id,
                                            }
                                        },
                                        {new:true},
                                    )
        console.log(updatedCourseDeatil);
        //return response
        return res.status(200).json({
            success:true,
            message:"Rating and Review created successfully",
            ratingReview,
        });

    }catch(error){
        return res.status(500).json({
            success:false,
            message:error.message,
        });

    }
}
//get average rating

exports.getAverageRating=async(req,res)=>{
    try{
        const courseId=req.body.courseId;
        
        //calculate average rating

        const result=await RatingandReviews.aggregate([
            {
                $match:{
                    course: new mongoose.Types.ObjectId(courseId),
                },
            },
            {
                $group:{
                    _id:null,
                    averageRating:{$avg:"$rating"},
                }
            }
        ])
        //return average rating
        if(result.lenght>0){
            return res.status(200).json({
                success:true,
                averageRating:result[0].averageRating,
            })
        }
        //if no rating exits no rating given
        return res.status(200).json({
            success:true,
            message:"Average Rating is 0,no rating given till now",
            averageRating:0,
        })

    }catch(error){
        return res.status(500).json({
            success:false,
            message:error.message,
        });
    }
}

//get all rating and reviews
exports.getAllRating = async (req, res) => {
    try{
        const allReviews = await RatingAndReview.find({})
                                    .sort({rating: "desc"})
                                    .populate({
                                        path:"user",
                                        select:"firstName lastName email image",
                                    })
                                    .populate({
                                        path:"course",
                                        select: "courseName",
                                    })
                                    .exec();
        return res.status(200).json({
            success:true,
            message:"All reviews fetched successfully",
            data:allReviews,
            });
    }   
    catch(error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:error.message,
        })
    } 
}