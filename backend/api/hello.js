export default function handler(request, response) {
  response.status(200).json({
    message: 'Hello from Node.js Backend!',
    time: new Date().toLocaleString()
  });
}
