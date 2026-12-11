const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Project name is required"],
            trim: true,
            minlength: [2, "Project name must contain at least 2 characters"],
            maxlength: [200, "Project name must not exceed 200 characters"],
        },
        description: {
            type: String,
            trim: true,
            maxlength: [5000, "Project description must not exceed 5000 characters"],
            default: "",
        },
        deadline: {
            type: Date,
            default: null,
        },
        status: {
            type: String,
            enum: ["planning", "active", "completed", "on_hold", "archived"],
            default: "planning",
        },
        team: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Team",
            default: null,
        },
        assignedUsers: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }],
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        isArchived: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true, collection: "projects" }
);

projectSchema.index({ team: 1, isArchived: 1 });
projectSchema.index({ assignedUsers: 1, isArchived: 1 });
projectSchema.index({ createdBy: 1, status: 1 });

module.exports = mongoose.model("Project", projectSchema);
