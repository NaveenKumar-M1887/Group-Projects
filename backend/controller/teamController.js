const mongoose = require("mongoose");
const Team = require("../models/team");
const User = require("../models/user");

const isId = (value) => mongoose.Types.ObjectId.isValid(value);

const validateMemberIds = async (memberIds) => {
    if (!Array.isArray(memberIds)) return { error: "members must be an array" };
    const ids = memberIds.map(String);
    if (new Set(ids).size !== ids.length) return { error: "A Team cannot contain duplicate members" };
    if (!ids.every(isId)) return { error: "One or more User ids are invalid" };

    const count = await User.countDocuments({ _id: { $in: ids }, role: "user" });
    if (count !== ids.length) return { error: "One or more registered Users were not found" };
    return { ids };
};

const teamQuery = (req, id = null) => ({
    ...(id ? { _id: id } : {}),
    ...(req.user.role === "user" ? { members: req.user.id, status: "active" } : {}),
});

const populateTeam = (query) => query
    .populate("members", "name email age role")
    .populate("createdBy", "name email role");

const getTeams = async (req, res) => {
    const teams = await populateTeam(Team.find({ status: { $in: ["active", "archived"] } }).sort({ createdAt: -1 }).limit(200));
    return res.status(200).json({ success: true, data: teams });
};

const getMyTeams = async (req, res) => {
    const teams = await populateTeam(Team.find({ members: req.user.id, status: "active" }).sort({ createdAt: -1 }));
    return res.status(200).json({ success: true, data: teams });
};

const getTeamById = async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid Team id" });
    const team = await populateTeam(Team.findOne(teamQuery(req, req.params.id)));
    if (!team) return res.status(404).json({ success: false, message: "Team not found" });
    return res.status(200).json({ success: true, data: team });
};

const createTeam = async (req, res) => {
    const { name, description = "", members = [] } = req.body || {};
    if (!String(name || "").trim()) return res.status(400).json({ success: false, message: "Team name is required" });

    const validated = await validateMemberIds(members);
    if (validated.error) return res.status(400).json({ success: false, message: validated.error });

    const team = await Team.create({
        name: String(name).trim(),
        description: String(description).trim(),
        members: validated.ids,
        createdBy: req.user.id,
    });

    return res.status(201).json({ success: true, data: await populateTeam(Team.findById(team._id)) });
};

const updateTeam = async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid Team id" });
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ success: false, message: "Team not found" });
    if (team.status === "archived") return res.status(409).json({ success: false, message: "Archived Teams cannot be edited" });

    const memberIds = req.body?.members === undefined ? team.members.map(String) : req.body.members;
    const validated = await validateMemberIds(memberIds);
    if (validated.error) return res.status(400).json({ success: false, message: validated.error });

    if (req.body?.name !== undefined) team.name = String(req.body.name).trim();
    if (req.body?.description !== undefined) team.description = String(req.body.description).trim();
    team.members = validated.ids;
    await team.save();

    return res.status(200).json({ success: true, data: await populateTeam(Team.findById(team._id)) });
};

const archiveTeam = async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid Team id" });
    const team = await Team.findByIdAndUpdate(req.params.id, { status: "archived" }, { new: true });
    if (!team) return res.status(404).json({ success: false, message: "Team not found" });
    return res.status(200).json({ success: true, message: "Team archived", data: team });
};

module.exports = { getTeams, getMyTeams, getTeamById, createTeam, updateTeam, archiveTeam };
