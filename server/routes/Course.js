const express = require("express");
const router = express.Router();

// Course Controllers
const CourseController = require("../controller/Course");
const {
  createCourse,
  showAllCourses,
  getCourseDetails,
  getFullCourseDetails,
  editCourse,
  getInstructorCourses,
  deleteCourse,
} = CourseController;

// Category Controllers
const CategoryController = require("../controller/Category");
const {
  showAllCategories,
  createCategory,
  categoryPageDetails,
} = CategoryController;

// Section Controllers
const SectionController = require("../controller/Section");
const { createSection, updateSection, deleteSection } = SectionController;

// SubSection Controllers
const SubSectionController = require('../controller/SubSection')
const { createSubSection, updateSubSection, deleteSubSection } = SubSectionController;

// Rating Controllers
const RatingController = require("../controller/RatingandReviews");
const { createRating, getAverageRating, getAllRating } = RatingController;

// Course Progress Controller
const { updateCourseProgress } = require("../controller/courseProgress");

// Middlewares
const { auth, isInstructor, isStudent, isAdmin } = require("../middlewares/auth");

// --- ROUTES ---

// Courses
router.post("/createCourse", auth, isInstructor, createCourse);
router.get("/getAllCourses", showAllCourses);
router.post("/getCourseDetails", getCourseDetails);
router.post("/getFullCourseDetails", auth, getFullCourseDetails);
router.post("/editCourse", auth, isInstructor, editCourse);
router.get("/getInstructorCourses", auth, isInstructor, getInstructorCourses);
router.delete("/deleteCourse", deleteCourse);
router.post("/updateCourseProgress", auth, isStudent, updateCourseProgress);

// Sections
router.post("/addSection", auth, isInstructor, createSection);
router.post("/updateSection", auth, isInstructor, updateSection);
router.post("/deleteSection", auth, isInstructor, deleteSection);

// SubSections
router.post("/addSubSection", auth, isInstructor, createSubSection);
router.post("/updateSubSection", auth, isInstructor, updateSubSection);
router.post("/deleteSubSection", auth, isInstructor, deleteSubSection);

// Categories
router.post("/createCategory", auth, isAdmin, createCategory);
router.get("/showAllCategories", showAllCategories);
router.post("/getCategoryPageDetails", categoryPageDetails);

// Ratings
router.post("/createRating", auth, isStudent, createRating);
router.get("/getAverageRating", getAverageRating);
router.get("/getReviews", getAllRating);



module.exports = router;
