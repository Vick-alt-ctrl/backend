import { ObjectId } from 'mongodb';
import { getCollection } from '../config/database.js';
import { validateProduct } from '../utils/validators.js';

export const createProduct = async (req, res, next) => {
  try {
    const { title, description, price, category, subcategory, images, additionalDetails } = req.body;
    const email = req.user.email;
    const firstName = req.user.firstName;

    // Validate input
    const validation = validateProduct({ title, description, price, category, images });
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    // Create new product
    const productsCollection = getCollection('products');
    const newProduct = {
      title,
      description,
      price: parseFloat(price),
      category,
      subcategory: subcategory || '',
      images: Array.isArray(images) ? images : [images],
      additionalDetails: additionalDetails || {},
      userEmail: email,
      userName: firstName,
      status: 'Pending', // Admin approval required
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await productsCollection.insertOne(newProduct);

    res.status(201).json({
      success: true,
      message: 'Product created successfully and pending approval',
      product: {
        _id: result.insertedId,
        ...newProduct,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (req, res, next) => {
  try {
    const { status, category, search, page = 1, limit = 10 } = req.query;

    const productsCollection = getCollection('products');
    const filter = {};

    // Only show approved products to users
    if (!req.user || req.user.accountType !== 'admin') {
      filter.status = 'Approved';
    }

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const products = await productsCollection
      .find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 })
      .toArray();

    const total = await productsCollection.countDocuments(filter);

    res.status(200).json({
      success: true,
      products,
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

export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    const productsCollection = getCollection('products');
    const product = await productsCollection.findOne({ _id: new ObjectId(id) });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, price, category, subcategory, additionalDetails } = req.body;
    const email = req.user.email;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    // Check if product belongs to user
    const productsCollection = getCollection('products');
    const product = await productsCollection.findOne({ _id: new ObjectId(id) });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    if (product.userEmail !== email) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own products',
      });
    }

    // Update product
    const updateData = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (price) updateData.price = parseFloat(price);
    if (category) updateData.category = category;
    if (subcategory) updateData.subcategory = subcategory;
    if (additionalDetails) updateData.additionalDetails = additionalDetails;
    updateData.updatedAt = new Date();
    updateData.status = 'Pending'; // Resubmit for approval

    const result = await productsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    res.status(200).json({
      success: true,
      message: 'Product updated and resubmitted for approval',
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const email = req.user.email;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    // Check if product belongs to user
    const productsCollection = getCollection('products');
    const product = await productsCollection.findOne({ _id: new ObjectId(id) });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    if (product.userEmail !== email) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own products',
      });
    }

    // Delete product
    await productsCollection.deleteOne({ _id: new ObjectId(id) });

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const getPendingProducts = async (req, res, next) => {
  try {
    // Only admins can access this
    if (req.user.accountType !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    const productsCollection = getCollection('products');
    const products = await productsCollection
      .find({ status: 'Pending' })
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    next(error);
  }
};

export const approveProduct = async (req, res, next) => {
  try {
    // Only admins can approve
    if (req.user.accountType !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    const productsCollection = getCollection('products');
    const result = await productsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: 'Approved', updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product approved',
    });
  } catch (error) {
    next(error);
  }
};

export const rejectProduct = async (req, res, next) => {
  try {
    // Only admins can reject
    if (req.user.accountType !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    const { id } = req.params;
    const { reason } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    const productsCollection = getCollection('products');
    const result = await productsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: 'Rejected', rejectionReason: reason || '', updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product rejected',
    });
  } catch (error) {
    next(error);
  }
};
