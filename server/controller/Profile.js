const Profile = require("../models/Profile");
const CourseProgress = require("../models/CourseProgress");
const Course = require("../models/Course");
const User = require("../models/User");
const { uploadImageToCloudinary } = require("../utils/imageUploader");
const mongoose = require("mongoose");
const { convertSecondsToDuration } = require("../utils/secToDuration");

exports.updateProfile = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      dateOfBirth,
      about,
      contactNumber,
      gender,
    } = req.body

    const id = req.user.id

    // Find the user and profile
    const userDetails = await User.findById(id)
    if (!userDetails) {
      return res.status(404).json({ success: false, message: "User not found" })
    }

    const profile = await Profile.findById(userDetails.additionalDetails)

    // Update user fields only if provided
    if (firstName) userDetails.firstName = firstName
    if (lastName) userDetails.lastName = lastName
    await userDetails.save()

    // Update profile fields only if provided
    if (dateOfBirth) profile.dateOfBirth = dateOfBirth
    if (about) profile.about = about
    if (contactNumber) profile.contactNumber = contactNumber
    if (gender) profile.gender = gender
    await profile.save()

    // Return updated details
    const updatedUserDetails = await User.findById(id).populate("additionalDetails")

    return res.json({
      success: true,
      message: "Profile updated successfully",
      updatedUserDetails,
    })
  } catch (error) {
    console.error(error)
    return res.status(500).json({
      success: false,
      error: error.message,
    })
  }
}

// Delete account
exports.deleteAccount = async (req, res) => {
  try {
    const id = req.user.id;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Delete associated profile
    await Profile.findByIdAndDelete(user.additionalDetails);

    // Remove user from courses
    for (const courseId of user.courses) {
      await Course.findByIdAndUpdate(courseId, {
        $pull: { studentsEnrolled: id },
      });
    }

    // Delete course progress
    await CourseProgress.deleteMany({ userId: id });

    // Delete user
    await User.findByIdAndDelete(id);

    return res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "User could not be deleted",
    });
  }
};

// Get all user details
exports.getAllUserDetails = async (req, res) => {
  try {
    const id = req.user.id;
    const userDetails = await User.findById(id).populate("additionalDetails");
    if (!userDetails) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "User data fetched successfully",
      data: userDetails,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update display picture
exports.updateDisplayPicture = async (req, res) => {
  try {
    if (!req.files || !req.files.displayPicture) {
      return res.status(400).json({ success: false, message: "No image uploaded" });
    }

    const displayPicture = req.files.displayPicture;
    const userId = req.user.id;

    const image = await uploadImageToCloudinary(
      displayPicture,
      process.env.FOLDER_NAME,
      1000,
      1000
    );

    const updatedProfile = await User.findByIdAndUpdate(
      userId,
      { image: image.secure_url },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Image updated successfully",
      data: updatedProfile,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get enrolled courses
exports.getEnrolledCourses = async (req, res) => {
  try {
    const userId = req.user.id;
    let userDetails = await User.findById(userId)
      .populate({
        path: "courses",
        populate: {
          path: "courseContent",
          populate: { path: "subSection" },
        },
      })
      .lean();

    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    for (let course of userDetails.courses) {
      let totalDurationInSeconds = 0;
      let subSectionLength = 0;

      for (let section of course.courseContent) {
        totalDurationInSeconds += section.subSection.reduce(
          (acc, curr) => acc + parseInt(curr.timeDuration || 0),
          0
        );
        subSectionLength += section.subSection.length;
      }

      course.totalDuration = convertSecondsToDuration(totalDurationInSeconds);

      const courseProgress = await CourseProgress.findOne({
        courseID: course._id,
        userId,
      });

      const completedCount = courseProgress?.completedVideos.length || 0;

      course.progressPercentage = subSectionLength
        ? Math.round((completedCount / subSectionLength) * 10000) / 100
        : 100;
    }

    return res.status(200).json({
      success: true,
      data: userDetails.courses,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Instructor dashboard
exports.instructorDashboard = async (req, res) => {
  try {
    const courseDetails = await Course.find({ instructor: req.user.id });

    const courseData = courseDetails.map((course) => ({
      _id: course._id,
      courseName: course.courseName,
      courseDescription: course.courseDescription,
      totalStudentsEnrolled: course.studentsEnrolled.length,
      totalAmountGenerated: course.studentsEnrolled.length * course.price,
    }));

    res.status(200).json({ success: true, courses: courseData });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
