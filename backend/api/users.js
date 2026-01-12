import { userController } from '../lib/controllers/user.controller';
import { apiHandler } from '../lib/utils/apiHandler';

async function handler(request, response) {
    const { method } = request;

    switch (method) {
        case 'GET':
            return await userController.getUsers(request, response);

        case 'POST':
            return await userController.createUser(request, response);

        case 'PUT':
            return await userController.updateUser(request, response);

        case 'DELETE':
            return await userController.deleteUser(request, response);

        default:
            response.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
            return response.status(405).json({
                success: false,
                error: `Method ${method} Not Allowed`
            });
    }
}

export default apiHandler(handler);
