const jwt = require("jsonwebtoken");
const prisma = require("../prisma");

const SECRET = "segredo";

module.exports = async (req, res, next) => {
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : authorization;

  if (!token) return res.sendStatus(401);

  try {
    const decoded = jwt.verify(token, SECRET);
    const usuario = await prisma.usuario.findUnique({
      where: { id: Number(decoded.id) },
      include: { role: true },
    });

    if (!usuario) return res.sendStatus(401);

    req.userId = usuario.id;
    req.usuario = usuario;
    next();
  } catch {
    res.sendStatus(401);
  }
};
