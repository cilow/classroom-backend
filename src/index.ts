import express, { Request, Response } from "express";

const app = express();
const PORT = 800;

// Middleware to parse JSON bodies
app.use(express.json());

// Root GET route
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Hello from Classroom Backend!" });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
