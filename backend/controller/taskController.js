const mongoose = require("mongoose");
const Task = require("../models/task");
const Project = require("../models/project");
const Team = require("../models/team");
const User = require("../models/user");

const isId = (value) => mongoose.Types.ObjectId.isValid(value);

const parseDueDate = (value) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

const validateAssignment = async (projectId, assignedTo) => {
    if (!isId(projectId) || !isId(assignedTo)) return { error: "Valid Project and User ids are required" };

    const [project, user] = await Promise.all([
        Project.findOne({ _id: projectId, isArchived: false }).select("_id team").lean(),
        User.findOne({ _id: assignedTo, role: "user" }).select("_id").lean(),
    ]);
    if (!project) return { error: "Active Project not found" };
    if (!user) return { error: "Assigned User not found" };
    if (!project.team) return { error: "Assign a Team to the Project before creating Tasks" };

    const team = await Team.findOne({ _id: project.team, status: "active", members: assignedTo }).select("_id").lean();
    if (!team) return { error: "Assigned User must be a member of the Project Team" };
    return { project, user, team };
};

const populateTask = (query) => query
    .populate("project", "name deadline status team")
    .populate("assignedTo", "name email age")
    .populate("createdBy", "name email")
    .sort({ dueDate: 1, createdAt: -1 })
    .limit(500);

const getTasks = async (req, res) => {
    const query = req.user.role === "user" ? { assignedTo: req.user.id } : {};
    const tasks = await populateTask(Task.find(query));
    return res.status(200).json({ success: true, data: tasks });
};

const getTaskById = async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid Task id" });
    const query = req.user.role === "user"
        ? { _id: req.params.id, assignedTo: req.user.id }
        : { _id: req.params.id };
    const task = await populateTask(Task.findOne(query));
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    return res.status(200).json({ success: true, data: task });
};

const createTask = async (req, res) => {
    const { title, description = "", priority = "medium", dueDate, project, assignedTo, status = "todo" } = req.body || {};
    if (!String(title || "").trim()) return res.status(400).json({ success: false, message: "Task title is required" });
    const parsedDueDate = parseDueDate(dueDate);
    if (!parsedDueDate) return res.status(400).json({ success: false, message: "A valid dueDate is required" });

    const assignment = await validateAssignment(project, assignedTo);
    if (assignment.error) return res.status(400).json({ success: false, message: assignment.error });

    const task = await Task.create({
        title: String(title).trim(),
        description: String(description).trim(),
        priority,
        dueDate: parsedDueDate,
        status,
        project,
        assignedTo,
        createdBy: req.user.id,
    });

    return res.status(201).json({ success: true, data: task });
};

const updateTask = async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid Task id" });
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });

    const nextProject = req.body?.project === undefined ? String(task.project) : req.body.project;
    const nextAssignee = req.body?.assignedTo === undefined ? String(task.assignedTo) : req.body.assignedTo;
    const assignment = await validateAssignment(nextProject, nextAssignee);
    if (assignment.error) return res.status(400).json({ success: false, message: assignment.error });

    if (req.body?.title !== undefined) task.title = String(req.body.title).trim();
    if (req.body?.description !== undefined) task.description = String(req.body.description).trim();
    if (req.body?.priority !== undefined) task.priority = req.body.priority;
    if (req.body?.status !== undefined) task.status = req.body.status;
    if (req.body?.dueDate !== undefined) {
        const dueDate = parseDueDate(req.body.dueDate);
        if (!dueDate) return res.status(400).json({ success: false, message: "A valid dueDate is required" });
        task.dueDate = dueDate;
    }
    task.project = nextProject;
    task.assignedTo = nextAssignee;
    await task.save();
    return res.status(200).json({ success: true, data: task });
};

const updateOwnTaskStatus = async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid Task id" });
    const { status } = req.body || {};
    if (!["todo", "in_progress", "done"].includes(status)) {
        return res.status(400).json({ success: false, message: "Status must be todo, in_progress or done" });
    }

    const task = await Task.findOneAndUpdate(
        { _id: req.params.id, assignedTo: req.user.id },
        { status },
        { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ success: false, message: "Assigned Task not found" });
    return res.status(200).json({ success: true, data: task });
};

const deleteTask = async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid Task id" });
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    return res.status(200).json({ success: true, message: "Task deleted" });
};

module.exports = {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    updateOwnTaskStatus,
    deleteTask,
};
