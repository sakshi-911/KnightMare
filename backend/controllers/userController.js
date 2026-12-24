import User, { activeStreak } from '../models/User.js';
import Game from '../models/Game.js';
import { v2 as cloudinary } from "cloudinary"
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
import crypto from "crypto";
import { unlink } from "fs/promises";
import nodemailer from "nodemailer";

const isText = (value) => typeof value === "string" && value.trim().length > 0;
const isEmail = (value) => isText(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const MIN_PASSWORD = 8;
const PASSWORD_MESSAGE = `Password must be at least ${MIN_PASSWORD} characters.`;
const USERNAME_MESSAGE = "Username must be 3 to 20 letters, numbers, dots, dashes or underscores.";
const isUsername = (value) => typeof value === "string" && /^[A-Za-z0-9._-]{3,20}$/.test(value);
const escapeHtml = (text) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const freeUsername = async (email) => {
  const base = email.split("@")[0].replace(/[^A-Za-z0-9._-]/g, "").slice(0, 14).padEnd(3, "0");
  let name = base;
  while (await User.exists({ username: name })) name = `${base}-${crypto.randomInt(1000, 99999)}`;
  return name;
};

export const registerUser = async (req, res) => {
  const { username, email, password } = req.body;
  if (!isUsername(username)) return res.status(400).json({ success: false, message: USERNAME_MESSAGE });
  if (!isEmail(email)) return res.status(400).json({ success: false, message: "Enter a valid email address." });
  if (typeof password !== "string" || password.length < MIN_PASSWORD) {
    return res.status(400).json({ success: false, message: PASSWORD_MESSAGE });
  }
  try {
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Username or email already exists" });
    }
    const passwordHash = password;
    const newUser = new User({
      username,
      email,
      passwordHash,
      authProvider: "local",
    });
    await newUser.save();
    const token = newUser.generateAuthToken();
    res.status(201).json({
      success: true,
      message: "Registration successful",
      user: newUser,
      token,
    });
  } catch (error) {
    console.error("Error during registration:", error);
    res.status(500).json({ success: false, message: "An error occurred during registration" });
  }
};
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  if (!isText(email) || !isText(password)) {
    return res.status(400).json({ success: false, message: "Email and password are required." });
  }
  try {
    const user = await User.findOne({ email });
    if (user && !user.passwordHash) {
      return res.status(400).json({ success: false, message: "This account uses Google. Choose \"Sign in with Google\"." });
    }
    if (!user) {
      return res.status(400).json({ success: false, message: "Wrong email or password." });
    }
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({ success: false, message: "Wrong email or password." });
    }
    const token = user.generateAuthToken();
    res.status(200).json({
      success: true,
      message: "Login successful",
      user: user,
      token,
    });

  } catch (error) {
    console.error("Error during login:", error);
    res.status(500).json({ success: false, message: "An error occurred during login" });
  }
};
export const googleLogin = async (req, res) => {
  const { token } = req.body;
  if (!isText(token)) {
    return res.status(400).json({ message: 'Token is required' });
  }
  let payload;
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch (error) {
    console.error('Google sign-in rejected:', error.message || error);
    return res.status(401).json({ message: "Google sign-in could not be confirmed. Please try again." });
  }
  try {
    const { email, email_verified, sub } = payload;
    if (!email_verified) {
      return res.status(401).json({ message: 'Verify your Google email address first.' });
    }
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({ username: await freeUsername(email), email, authProvider: "google", profilePicture:"https://res.cloudinary.com/dzqazpfsq/image/upload/v1742382970/zgp1qxjtz2yca3qkbhb3.png", googleId: sub, isVerified: true });
      await user.save();
    } else {
      if (user.googleId !== sub) {
        user.googleId = sub;
        await user.save();
      }
    }
    const jwtToken = user.generateAuthToken();

    res.status(200).json({ message: 'Login successful', token: jwtToken, user });
  } catch (error) {
    console.error('Google sign-in failed on the server:', error.message || error);
    res.status(500).json({ message: "Something went wrong on the server. Please try again." });
  }
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!isEmail(email)) return res.status(400).json({ success: false, message: "Enter a valid email address." });
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetToken = resetToken;
    user.resetTokenExpires = Date.now() + 3600000;
    await user.save();
    const resetLink = `${process.env.FRONTEND_URL}/resetpassword?token=${resetToken}`;
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Password Reset Request",
      html: `<p>You requested a password reset. Click <a href="${resetLink}">here</a> to reset your password.</p><p>If you didn't request this, please ignore this email.</p>`
    };
    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: "Reset link sent to your email" });
  } catch (error) {
    console.error("Error in forgotPassword:", error);
    res.status(500).json({ success: false, message: "Server error. Please try again later." });
  }
};

export const resetPassword = async (req, res) => {
  const { token, password } = req.body;
  if (!isText(token)) return res.status(400).json({ success: false, message: "Invalid or expired token." });
  if (typeof password !== "string" || password.length < MIN_PASSWORD) {
    return res.status(400).json({ success: false, message: PASSWORD_MESSAGE });
  }
  try {
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpires: { $gt: Date.now() },
    });
    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid or expired token." });
    }

    user.passwordHash = password;
    user.resetToken = null;
    user.resetTokenExpires = null;
    await user.save();
    res.json({ success: true, message: "Password reset successfully!" });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(500).json({ success: false, message: "Server error. Please try again later." });
  }
};

export const sendFeedback = async (req, res) => {
  const { name, email, Feedback } = req.body;
  if (!isText(name) || !isEmail(email) || !isText(Feedback)) {
    return res.status(400).json({ success: false, message: "Enter your name, a valid email and a message." })
  }
  try {

    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.FEEDBACK_EMAIL || process.env.EMAIL_USER,
      replyTo: email,
      subject: `KnightMare feedback from ${req.user.username}`,
      text: `From: ${name} <${email}>\nAccount: ${req.user.username} (${req.user.email})\n\n${Feedback}`,
    });
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: req.user.email,
      subject: "Feedback Sent Successfully",
      html: `<!DOCTYPE html>
      <html>
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Feedback Confirmation</title>
          <style>
              body {
                  font-family: Arial, sans-serif;
                  background-color: #f4f4f4;
                  margin: 0;
                  padding: 0;
              }
              .container {
                  max-width: 600px;
                  margin: 20px auto;
                  background: #ffffff;
                  padding: 20px;
                  border-radius: 8px;
                  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
              }
              .header {
                  background: #000000;
                  color: #ffffff;
                  text-align: center;
                  padding: 15px;
                  font-size: 22px;
                  font-weight: bold;
                  border-radius: 8px 8px 0 0;
              }
              .content {
                  padding: 20px;
                  color: #333333;
                  line-height: 1.6;
              }
              .footer {
                  text-align: center;
                  font-size: 14px;
                  color: #777777;
                  margin-top: 20px;
              }
              .highlight {
                  font-weight: bold;
                  color: #e63946;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">Feedback Successfully Sent</div>
              <div class="content">
                  <p>Dear <span class="highlight">${escapeHtml(name)}</span>,</p>
                  <p>Thank you for reaching out to the <strong>KnightMare Team</strong>! We have successfully received your feedback.</p>
                  <p><strong>Your Feedback:</strong></p>
                  <blockquote style="background: #f8f8f8; padding: 15px; border-left: 5px solid #e63946;">
                      ${escapeHtml(Feedback)}
                  </blockquote>
                  <p>We truly value your input and will carefully review your message. If necessary, our team will get back to you as soon as possible.</p>
                  <p>Best Regards,</p>
                  <p><strong>KnightMare Support Team</strong></p>
              </div>
              <div class="footer">
                  &copy; 2025 KnightMare Team. All rights reserved.
              </div>
          </div>
      </body>
      </html>`,
    };
    // The team already has the message, so a failed confirmation is not an error
    await transporter.sendMail(mailOptions).catch((error) => console.error("Confirmation email failed:", error));
    res.json({ success: true, message: "Feedback successfully sent to the KnightMare team!" });

  } catch (error) {
    console.error("Error in sendFeedback:", error);
    res.status(500).json({ success: false, message: "Server error. Please try again later." });
  }
};

export const uploadProfilePic = async (req, res) => {
  const image = req.file;

  if (!image) {
    return res.status(400).json({ success: false, message: "No image file provided." });
  }
  try {
    const result = await cloudinary.uploader.upload(image.path, { resource_type: 'image' });
    req.user.profilePicture = result.secure_url;
    await req.user.save();
    res.json({ success: true, message: "Profile picture updated successfully!", user: req.user });
  } catch (error) {
    console.error("Error updating profile picture:", error);
    res.status(500).json({ success: false, message: "Server error. Please try again later." });
  } finally {
    await unlink(image.path).catch(() => {});
  }
}

export const getUser = async (req, res) => {
  try {
    const rank = (await User.countDocuments({ score: { $gt: req.user.score } })) + 1;
    res.json({ success: true, user: req.user, rank });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
};

export const changeUsername = async (req, res) => {
  const { username } = req.body;
  if (!isUsername(username)) return res.status(400).json({ success: false, message: USERNAME_MESSAGE });
  try {
    if (await User.exists({ username, _id: { $ne: req.user._id } })) {
      return res.status(400).json({ success: false, message: "That username is taken." });
    }
    req.user.username = username;
    await req.user.save();
    res.json({ success: true, message: "Username updated.", user: req.user });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "That username is taken." });
    }
    console.error("Error changing username:", error);
    res.status(500).json({ success: false, message: "Server error. Please try again later." });
  }
};

export const deactivateAccount = async (req, res) => {
  const { password } = req.body;
  try {
    // Google accounts have no password, so the signed-in session is the proof
    if (req.user.passwordHash && !(isText(password) && await req.user.comparePassword(password))) {
      return res.status(400).json({ success: false, message: "Wrong password." });
    }
    await Game.deleteMany({ player: req.user._id });
    await User.deleteOne({ _id: req.user._id });
    res.json({ success: true, message: "Account deleted." });
  } catch (error) {
    console.error("Error deactivating account:", error);
    res.status(500).json({ success: false, message: "Server error. Please try again later." });
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);

    const [users, totalUsers] = await Promise.all([
      User.find()
        .sort({ score: -1, _id: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select("username score gamesPlayed gamesWon currentStreak secondsPlayed profilePicture dailyActivity"),
      User.countDocuments(),
    ]);

    // Equal scores share a rank, and the next score skips ahead: 1, 2, 2, 4
    let rank = users.length ? (await User.countDocuments({ score: { $gt: users[0].score } })) + 1 : 1;
    const data = users.map((user, index) => {
      if (index > 0 && user.score !== users[index - 1].score) rank = (page - 1) * limit + index + 1;
      return {
        _id: user._id,
        rank,
        username: user.username,
        profilePicture: user.profilePicture,
        score: user.score,
        gamesPlayed: user.gamesPlayed,
        gamesWon: user.gamesWon,
        secondsPlayed: user.secondsPlayed,
        currentStreak: activeStreak(user.currentStreak, user.dailyActivity.at(-1)?.date),
      };
    });

    const totalPages = Math.max(Math.ceil(totalUsers / limit), 1);
    res.json({ success: true, data, pagination: { page, limit, totalUsers, totalPages } });
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).json({ success: false, message: "Failed to fetch leaderboard" });
  }
};
