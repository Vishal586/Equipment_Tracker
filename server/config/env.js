const { JWT_SECRET, MONGO_URI = 'mongodb://127.0.0.1:27017/equipment', PORT = 4000 } = process.env;
if (!JWT_SECRET || JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');
export default { JWT_SECRET, MONGO_URI, PORT };
