import { ObjectId } from 'mongodb';
import { getCollection } from '../config/database.js';

export const sendMessage = async (req, res, next) => {
  try {
    const { recipientEmail, title, content, productImage, productTitle } = req.body;
    const senderEmail = req.user.email;

    if (!recipientEmail || !title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Recipient email, title, and content are required',
      });
    }

    const messagesCollection = getCollection('messages');
    const newMessage = {
      senderEmail,
      recipientEmail,
      title,
      content,
      productImage: productImage || '',
      productTitle: productTitle || '',
      read: false,
      createdAt: new Date(),
    };

    const result = await messagesCollection.insertOne(newMessage);

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      messageId: result.insertedId,
    });
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (req, res, next) => {
  try {
    const email = req.user.email;
    const { unreadOnly = false, page = 1, limit = 10 } = req.query;

    const messagesCollection = getCollection('messages');
    const filter = { recipientEmail: email };

    if (unreadOnly === 'true') {
      filter.read = false;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const messages = await messagesCollection
      .find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 })
      .toArray();

    const total = await messagesCollection.countDocuments(filter);

    res.status(200).json({
      success: true,
      messages,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const { messageId } = req.params;

    if (!ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid message ID',
      });
    }

    const messagesCollection = getCollection('messages');
    const result = await messagesCollection.updateOne(
      { _id: new ObjectId(messageId) },
      { $set: { read: true } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Message marked as read',
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const email = req.user.email;

    if (!ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid message ID',
      });
    }

    const messagesCollection = getCollection('messages');
    const message = await messagesCollection.findOne({ _id: new ObjectId(messageId) });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    if (message.recipientEmail !== email) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own messages',
      });
    }

    await messagesCollection.deleteOne({ _id: new ObjectId(messageId) });

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const getUnreadCount = async (req, res, next) => {
  try {
    const email = req.user.email;

    const messagesCollection = getCollection('messages');
    const unreadCount = await messagesCollection.countDocuments({
      recipientEmail: email,
      read: false,
    });

    res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
};
