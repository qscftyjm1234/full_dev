import { prisma } from '../prisma';

export const userService = {
  // [R] Get all users
  async getAllUsers() {
    return await prisma.user.findMany({
      orderBy: { id: 'asc' },
    });
  },

  // [C] Create user
  async createUser(data) {
    // Check for existing email (Business Logic)
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('Email already exists');
    }

    return await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        role: 'user',
      },
    });
  },

  // [U] Update user
  async updateUser(id, data) {
    try {
      return await prisma.user.update({
        where: { id },
        data: {
            name: data.name,
            role: data.role
        },
      });
    } catch (error) {
      if (error.code === 'P2025') {
        throw new Error('User not found');
      }
      throw error;
    }
  },

  // [D] Delete user
  async deleteUser(id) {
    try {
      return await prisma.user.delete({
        where: { id },
      });
    } catch (error) {
       if (error.code === 'P2025') {
        throw new Error('User not found');
      }
      throw error;
    }
  }
};
