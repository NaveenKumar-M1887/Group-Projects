const publicAccount = (user) => ({
    id: String(user._id),
    name: user.name,
    email: user.email,
    age: user.age,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
});

module.exports = { publicAccount };
