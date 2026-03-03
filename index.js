import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import fs from "fs"

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const FILE_PATH = "./usuarios.json"

// 🔹 Leer usuarios del archivo
function leerUsuarios() {
  if (!fs.existsSync(FILE_PATH)) {
    fs.writeFileSync(FILE_PATH, JSON.stringify([]))
  }

  const data = fs.readFileSync(FILE_PATH)
  return JSON.parse(data)
}

// 🔹 Guardar usuarios en archivo
function guardarUsuarios(usuarios) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(usuarios, null, 2))
}

// 🔹 GET - Obtener todos los usuarios
app.get("/usuarios", (req, res) => {
  const usuarios = leerUsuarios()
  res.status(200).json(usuarios)
})

// 🔹 GET - Obtener un usuario por ID
app.get("/usuarios/:id", (req, res) => {
  const usuarios = leerUsuarios()
  const id = parseInt(req.params.id)

  const usuario = usuarios.find(u => u.id === id)

  if (!usuario) {
    return res.status(404).json({ message: "Usuario no encontrado" })
  }

  res.json(usuario)
})

// 🔹 POST - Crear usuario
app.post("/usuarios", (req, res) => {
  const usuarios = leerUsuarios()
  const { name, email } = req.body

  if (!name || !email) {
    return res.status(400).json({
      message: "Nombre y correo son obligatorios"
    })
  }

  const nuevoUsuario = {
    id: usuarios.length > 0 ? usuarios[usuarios.length - 1].id + 1 : 1,
    name,
    email,
    createdAt: new Date()
  }

  usuarios.push(nuevoUsuario)
  guardarUsuarios(usuarios)

  res.status(201).json(nuevoUsuario)
})

// 🔹 PUT - Actualizar usuario
app.put("/usuarios/:id", (req, res) => {
  const usuarios = leerUsuarios()
  const id = parseInt(req.params.id)
  const { name, email } = req.body

  const usuario = usuarios.find(u => u.id === id)

  if (!usuario) {
    return res.status(404).json({ message: "Usuario no encontrado" })
  }

  usuario.name = name ?? usuario.name
  usuario.email = email ?? usuario.email
  usuario.updatedAt = new Date()

  guardarUsuarios(usuarios)

  res.json(usuario)
})

// 🔹 DELETE - Eliminar usuario
app.delete("/usuarios/:id", (req, res) => {
  let usuarios = leerUsuarios()
  const id = parseInt(req.params.id)

  const usuario = usuarios.find(u => u.id === id)

  if (!usuario) {
    return res.status(404).json({ message: "Usuario no encontrado" })
  }

  usuarios = usuarios.filter(u => u.id !== id)

  guardarUsuarios(usuarios)

  res.json({ message: "Usuario eliminado correctamente" })
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`)
})