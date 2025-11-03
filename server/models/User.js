const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true,
    },
    lastName: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    accountType: {
        type: String,
        enum: ["Admin", "Student", "Instructor"],
        required: true,
    },
    active: {
		type: Boolean,
    	default: true,
	},
	approved: {
		type: Boolean,
		default: true,
	},
    additionalDetails: { // fixed name
        type: mongoose.Schema.Types.ObjectId,
        ref: "Profile",
    },
    courses: [ // lowercase plural, no required
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
        }
    ],
    image: {
        type: String,
    },
    token: {
        type: String,
    },
    resetPasswordExpires: {
        type: Date,
    },
    courseProgress: [ // fixed name
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CourseProgress", // case fixed
        }
    ],
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
