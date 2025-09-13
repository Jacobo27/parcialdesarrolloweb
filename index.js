const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json()); // parse application/json

// --- Almacenamiento en memoria (array) ---
const quotes = [
  { id: 1, text: 'Cree en ti mismo y todo será posible.' },
  { id: 2, text: 'La disciplina de hoy es el éxito de mañana.' },
  { id: 3, text: 'No cuentes los días, haz que los días cuenten.' }
];

// --- Helpers ---
function getNextId() {
  if (quotes.length === 0) return 1;
  return Math.max(...quotes.map(q => q.id)) + 1;
}

// --- Rutas ---
// 1) GET /random/quotes → devuelve todas las frases
app.get('/random/quotes', (req, res) => {
  res.json(quotes);
});

// 2) GET /random/quotes/random → devuelve una frase aleatoria
app.get('/random/quotes/random', (req, res) => {
  if (quotes.length === 0) {
    return res.status(404).json({ error: 'No hay frases disponibles.' });
  }
  const index = Math.floor(Math.random() * quotes.length);
  res.json(quotes[index]);
});

// 3) POST /random/quotes → agregar una nueva frase
// Espera JSON: { "text": "Tu nueva frase" }
app.post('/random/quotes', (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'El campo "text" es requerido y debe ser una cadena no vacía.' });
  }

  const newQuote = {
    id: getNextId(),
    text: text.trim()
  };
  quotes.push(newQuote);

  // Devuelve 201 Created y la nueva entidad
  res.status(201)
     .location(`/random/quotes/${newQuote.id}`)
     .json(newQuote);
});

// Ruta para recursos no encontrados
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Middleware de manejo de errores (simple)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`✅ API de frases escuchando en http://localhost:${PORT}`);
}); 
