const path = require("path");
const readline = require("readline");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

if (path.basename(process.cwd()).toLowerCase() !== "backend") {
    console.error("Run this command from the backend directory.");
    process.exit(1);
}

require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/user");

const enabled = String(process.env.ADMIN_BOOTSTRAP_ENABLED || "").toLowerCase() === "true";

const ask = (question) => new Promise((resolve) => {
    const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
    prompt.question(question, (answer) => {
        prompt.close();
        resolve(answer.trim());
    });
});

const askHidden = (question) => new Promise((resolve, reject) => {
    if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") {
        reject(new Error("A backend terminal with interactive password input is required."));
        return;
    }

    let answer = "";
    const onData = (chunk) => {
        const input = chunk.toString("utf8");
        for (const character of input) {
            if (character === "\u0003") {
                cleanup();
                reject(new Error("Bootstrap cancelled."));
                return;
            }
            if (character === "\r" || character === "\n") {
                process.stdout.write("\n");
                cleanup();
                resolve(answer);
                return;
            }
            if (character === "\u0008" || character === "\u007f") {
                if (answer.length > 0) {
                    answer = answer.slice(0, -1);
                    process.stdout.write("\b \b");
                }
                continue;
            }
            answer += character;
        }
    };
    const cleanup = () => {
        process.stdin.removeListener("data", onData);
        process.stdin.setRawMode(false);
        process.stdin.pause();
    };

    process.stdout.write(question);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on("data", onData);
});

const run = async () => {
    if (!enabled) {
        console.error("Admin bootstrap is disabled. Set ADMIN_BOOTSTRAP_ENABLED=true in backend/.env for the one-time bootstrap.");
        return 1;
    }

    await connectDB();
    const existingAdmin = await User.findOne({ role: "admin" }).select("_id").lean();
    if (existingAdmin) {
        console.error("An Admin account already exists. Bootstrap aborted.");
        return 1;
    }

    const name = await ask("Admin name: ");
    const email = (await ask("Admin email: ")).toLowerCase();
    const ageText = await ask("Admin age (18+): ");
    const password = await askHidden("Admin password: ");
    const confirmation = await askHidden("Confirm password: ");
    const age = Number(ageText);

    if (!name || name.length < 3) {
        console.error("Admin name must contain at least 3 characters.");
        return 1;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
        console.error("A valid Admin email is required.");
        return 1;
    }
    if (!Number.isInteger(age) || age < 18) {
        console.error("Admin age must be an integer of at least 18.");
        return 1;
    }
    if (password.length < 8) {
        console.error("Admin password must contain at least 8 characters.");
        return 1;
    }
    if (password !== confirmation) {
        console.error("Passwords do not match.");
        return 1;
    }

    const existingEmail = await User.findOne({ email }).select("_id").lean();
    if (existingEmail) {
        console.error("That email is already in use. No account was changed.");
        return 1;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({ name, email, age, password: passwordHash, role: "admin" });
    console.log("Admin account created. Disable ADMIN_BOOTSTRAP_ENABLED in backend/.env now.");
    return 0;
};

run()
    .catch(() => {
        console.error("Admin bootstrap failed. No existing account was modified.");
        process.exitCode = 1;
    })
    .finally(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    })
    .then((exitCode) => {
        if (typeof exitCode === "number") process.exitCode = exitCode;
    });
