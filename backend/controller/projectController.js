const mongoose = require("mongoose");
const Project = require("../models/project");
const Team = require("../models/team");
const User = require("../models/user");
const Task = require("../models/task");

const isId = (value) => mongoose.Types.ObjectId.isValid(value);

const validateTeam = async (teamId) => {
    if (teamId === null || teamId === undefined || teamId === "") return null;
    if (!isId(teamId)) return { error: "Invalid Team id" };
    const team = await Team.findOne({ _id: teamId, status: "active" }).select("_id").lean();
    return team ? team._id : { error: "Active Team not found" };
};

const validateAssignedUsers = async (assignedUsers) => {
    if (!Array.isArray(assignedUsers)) return { error: "assignedUsers must be an array" };
    const ids = assignedUsers.map(String);
    if (new Set(ids).size !== ids.length) return { error: "A Project cannot contain duplicate Users" };
    if (!ids.every(isId)) return { error: "One or more User ids are invalid" };
    const count = await User.countDocuments({ _id: { $in: ids }, role: "user" });
    if (count !== ids.length) return { error: "One or more assigned Users were not found" };
    return { ids };
};

const projectListQueryForUser = async (userId) => {
    const teams = await Team.find({ members: userId, status: "active" }).select("_id").lean();
    return {
        isArchived: false,
        $or: [
            { team: { $in: teams.map((item) => item._id) } },
            { assignedUsers: userId },
        ],
    };
};

const projectList = (query) => Project.find(query)
    .populate("team", "name description status members")
    .populate("assignedUsers", "name email age")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 })
    .limit(300)
    .lean();

const getProjects = async (req, res) => {
    const projects = await projectList({});
    return res.status(200).json({ success: true, data: projects });
};

const getMyProjects = async (req, res) => {
    const projects = await projectList(await projectListQueryForUser(req.user.id));
    return res.status(200).json({ success: true, data: projects });
};

const getProjectById = async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid Project id" });

    const query = req.user.role === "admin"
        ? { _id: req.params.id }
        : { _id: req.params.id, ...(await projectListQueryForUser(req.user.id)) };
    const project = await Project.findOne(query)
        .populate({ path: "team", select: "name description status members", populate: { path: "members", select: "name email age role" } })
        .populate("assignedUsers", "name email age")
        .populate("createdBy", "name email")
        .lean();

    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    const tasks = await Task.find({ project: project._id })
        .populate("assignedTo", "name email age")
        .sort({ dueDate: 1, createdAt: -1 })
        .lean();

    return res.status(200).json({ success: true, data: { ...project, tasks } });
};

const createProject = async (req, res) => {
    const { name, description = "", deadline = null, status = "planning", team = null, assignedUsers = [] } = req.body || {};
    if (!String(name || "").trim()) return res.status(400).json({ success: false, message: "Project name is required" });

    const validatedTeam = await validateTeam(team);
    if (validatedTeam?.error) return res.status(400).json({ success: false, message: validatedTeam.error });
    const validatedUsers = await validateAssignedUsers(assignedUsers);
    if (validatedUsers.error) return res.status(400).json({ success: false, message: validatedUsers.error });

    const project = await Project.create({
        name: String(name).trim(),
        description: String(description).trim(),
        deadline: deadline || null,
        status,
        team: validatedTeam,
        assignedUsers: validatedUsers.ids,
        createdBy: req.user.id,
    });

    return res.status(201).json({ success: true, data: project });
};

const updateProject = async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid Project id" });
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    if (project.isArchived) return res.status(409).json({ success: false, message: "Archived Projects cannot be edited" });

    if (req.body?.team !== undefined) {
        const validatedTeam = await validateTeam(req.body.team);
        if (validatedTeam?.error) return res.status(400).json({ success: false, message: validatedTeam.error });
        project.team = validatedTeam;
    }
    if (req.body?.assignedUsers !== undefined) {
        const validatedUsers = await validateAssignedUsers(req.body.assignedUsers);
        if (validatedUsers.error) return res.status(400).json({ success: false, message: validatedUsers.error });
        project.assignedUsers = validatedUsers.ids;
    }
    if (req.body?.name !== undefined) project.name = String(req.body.name).trim();
    if (req.body?.description !== undefined) project.description = String(req.body.description).trim();
    if (req.body?.deadline !== undefined) project.deadline = req.body.deadline || null;
    if (req.body?.status !== undefined) project.status = req.body.status;
    await project.save();

    return res.status(200).json({ success: true, data: project });
};

const archiveProject = async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid Project id" });
    const project = await Project.findByIdAndUpdate(
        req.params.id,
        { isArchived: true, status: "archived" },
        { new: true }
    );
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    return res.status(200).json({ success: true, message: "Project archived", data: project });
};

module.exports = {
    getProjects,
    getMyProjects,
    getProjectById,
    createProject,
    updateProject,
    archiveProject,
};
