const Project = require("../models/project");
const Team = require("../models/team");
const Task = require("../models/task");

const activityItems = ({ projects = [], teams = [], tasks = [] }) => [
    ...projects.map((project) => ({ type: "project", title: project.name, status: project.status, createdAt: project.createdAt })),
    ...teams.map((team) => ({ type: "team", title: team.name, status: team.status, createdAt: team.createdAt })),
    ...tasks.map((task) => ({ type: "task", title: task.title, status: task.status, createdAt: task.createdAt })),
].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt)).slice(0, 8);

const taskSummary = async (query) => Promise.all([
    Task.countDocuments(query),
    Task.countDocuments({ ...query, status: "todo" }),
    Task.countDocuments({ ...query, status: "in_progress" }),
    Task.countDocuments({ ...query, status: "done" }),
]);

const getAdminDashboard = async (req, res) => {
    const [myTasks, recentProjects, recentTeams, recentTasks] = await Promise.all([
        Task.find({ createdBy: req.user.id }).populate("project", "name").sort({ dueDate: 1, createdAt: -1 }).limit(5).lean(),
        Project.find({ isArchived: false }).sort({ createdAt: -1 }).limit(5).lean(),
        Team.find({ status: "active" }).sort({ createdAt: -1 }).limit(5).lean(),
        Task.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);
    const [totalTasks, pendingTasks, inProgressTasks, completedTasks] = await taskSummary({});

    return res.status(200).json({
        success: true,
        data: {
            totals: {
                projects: await Project.countDocuments({ isArchived: false }),
                teams: await Team.countDocuments({ status: "active" }),
                tasks: totalTasks,
                pendingTasks,
                inProgressTasks,
                completedTasks,
            },
            myTasks,
            recentProjects,
            recentActivity: activityItems({ projects: recentProjects, teams: recentTeams, tasks: recentTasks }),
        },
    });
};

const getUserDashboard = async (req, res) => {
    const teams = await Team.find({ members: req.user.id, status: "active" }).select("_id").lean();
    const projectQuery = {
        isArchived: false,
        $or: [{ team: { $in: teams.map((team) => team._id) } }, { assignedUsers: req.user.id }],
    };
    const taskQuery = { assignedTo: req.user.id };
    const [totals, myTasks, recentProjects, recentTeams, recentTasks] = await Promise.all([
        taskSummary(taskQuery),
        Task.find(taskQuery).populate("project", "name").sort({ dueDate: 1, createdAt: -1 }).limit(5).lean(),
        Project.find(projectQuery).sort({ createdAt: -1 }).limit(5).lean(),
        Team.find({ members: req.user.id, status: "active" }).sort({ createdAt: -1 }).limit(5).lean(),
        Task.find(taskQuery).sort({ createdAt: -1 }).limit(8).lean(),
    ]);
    const [totalTasks, pendingTasks, inProgressTasks, completedTasks] = totals;

    return res.status(200).json({
        success: true,
        data: {
            totals: {
                projects: await Project.countDocuments(projectQuery),
                teams: teams.length,
                tasks: totalTasks,
                pendingTasks,
                inProgressTasks,
                completedTasks,
            },
            myTasks,
            recentProjects,
            recentActivity: activityItems({ projects: recentProjects, teams: recentTeams, tasks: recentTasks }),
        },
    });
};

module.exports = { getAdminDashboard, getUserDashboard };
