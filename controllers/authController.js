import bcryptjs from 'bcryptjs';
import { getCollection } from '../config/database.js';
import { generateToken } from '../middleware/auth.js';
import { validateSignup, validateLogin } from '../utils/validators.js';
import { AppError } from '../middleware/errorHandler.js';

const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS) || 10;

export const signup = async (req, res, next) => {
  try {
    const { email, firstName, lastName, password, accountType, phone } = req.body;

    // Validate input
    const validation = validateSignup({ email, firstName, lastName, password, accountType });
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    // Check if user exists
    const usersCollection = getCollection('users');
    const existingUser = await usersCollection.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, SALT_ROUNDS);

    // Create new user
    const newUser = {
      email,
      firstName,
      lastName,
      password: hashedPassword,
      phone: phone || '',
      accountType,
      profilePicture: '',
      status: 'active',
      createdAt: new Date(),
    };

    const result = await usersCollection.insertOne(newUser);

    // Create device session
    const sessionId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const sessionsCollection = getCollection('deviceSessions');
    await sessionsCollection.insertOne({
      userId: result.insertedId.toString(),
      email,
      sessionId,
      deviceName: req.body.deviceName || 'Unknown Device',
      lastSeen: new Date(),
      active: true,
      createdAt: new Date(),
    });

    // Generate token
    const token = generateToken({
      email,
      firstName,
      accountType,
      sessionId,
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: {
        email,
        firstName,
        lastName,
        accountType,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password, deviceName } = req.body;

    // Validate input
    const validation = validateLogin({ email, password });
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    // Find user
    const usersCollection = getCollection('users');
    const user = await usersCollection.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Verify password
    const isPasswordValid = await bcryptjs.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Create device session
    const sessionId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const sessionsCollection = getCollection('deviceSessions');
    await sessionsCollection.insertOne({
      userId: user._id.toString(),
      email,
      sessionId,
      deviceName: deviceName || 'Unknown Device',
      lastSeen: new Date(),
      active: true,
      createdAt: new Date(),
    });

    // Generate token
    const token = generateToken({
      email: user.email,
      firstName: user.firstName,
      accountType: user.accountType,
      sessionId,
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        accountType: user.accountType,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    const email = req.user.email;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Session ID is required',
      });
    }

    // Mark session as inactive
    const sessionsCollection = getCollection('deviceSessions');
    await sessionsCollection.updateOne(
      { email, sessionId },
      { $set: { active: false, lastSeen: new Date() } }
    );

    res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error) {
    next(error);
  }
};

export const logoutAllDevices = async (req, res, next) => {
  try {
    const email = req.user.email;

    // Mark all sessions as inactive
    const sessionsCollection = getCollection('deviceSessions');
    await sessionsCollection.updateMany(
      { email },
      { $set: { active: false, lastSeen: new Date() } }
    );

    res.status(200).json({
      success: true,
      message: 'Logged out from all devices',
    });
  } catch (error) {
    next(error);
  }
};

export const getDeviceSessions = async (req, res, next) => {
  try {
    const email = req.user.email;

    const sessionsCollection = getCollection('deviceSessions');
    const sessions = await sessionsCollection
      .find({ email })
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({
      success: true,
      sessions,
    });
  } catch (error) {
    next(error);
  }
};
