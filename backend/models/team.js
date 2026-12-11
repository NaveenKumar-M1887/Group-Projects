const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Team name is required"],
            trim: true,
            minlength: [2, "Team name must contain at least 2 characters"],
            maxlength: [160, "Team name must not exceed 160 characters"],
        },
        description: {
            type: String,
            trim: true,
            maxlength: [2000, "Team description must not exceed 2000 characters"],
            default: "",
        },
        members: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }],
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        status: {
            type: String,
            enum: ["active", "archived"],
            default: "active",
        },
    },
    { timestamps: true, collection: "teams" }
);

teamSchema.path("members").validate(
    (members) => new Set(members.map((member) => String(member))).size === members.length,
    "A Team cannot contain duplicate members"
);

teamSchema.index({ createdBy: 1, status: 1 });
teamSchema.index({ members: 1 });

module.exports = mongoose.model("Team", teamSchema);
