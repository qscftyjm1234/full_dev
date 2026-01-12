import { userService } from '../services/user.service';
import { UserSchemas } from '../schemas/user.schema';

export const userController = {
  async getUsers(req, res) {
    const users = await userService.getAllUsers();
    return res.status(200).json({
      success: true,
      total: users.length,
      data: users,
    });
  },

  async createUser(req, res) {
    // [Validation] Zod
    const validation = UserSchemas.create.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({ success: false, error: validation.error.issues[0].message });
    }

    try {
      const newUser = await userService.createUser(validation.data);
      return res.status(201).json({
        success: true,
        message: 'User Created',
        data: newUser,
      });
    } catch (error) {
      if (error.message === 'Email already exists') {
        return res.status(409).json({ success: false, error: error.message });
      }
      throw error;
    }
  },

  async updateUser(req, res) {
    // [Validation] Zod (id passed in body)
    const validation = UserSchemas.update.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({ success: false, error: validation.error.issues[0].message });
    }

    const { id, ...data } = validation.data;

    try {
      const updatedUser = await userService.updateUser(id, data);
      return res.status(200).json({
        success: true,
        message: 'User Updated',
        data: updatedUser,
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({ success: false, error: error.message });
      }
      throw error;
    }
  },

  async deleteUser(req, res) {
    // [Validation] Zod (id from query or body)
    const idInput = req.query.id || req.body.id;
    const validation = UserSchemas.delete.safeParse({ id: idInput });
    
    if (!validation.success) {
       return res.status(400).json({ success: false, error: 'Invalid User ID' });
    }

    try {
      await userService.deleteUser(validation.data.id);
      return res.status(200).json({
        success: true,
        message: `User ${validation.data.id} Deleted`,
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({ success: false, error: error.message });
      }
      throw error;
    }
  },
};

