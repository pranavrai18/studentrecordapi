const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();

const dataFile = path.join(__dirname, "data.json");
app.use(express.json());

const readStudents = (callback) => {
  let data = "";

  const readStream = fs.createReadStream(dataFile, { encoding: "utf-8" });

  readStream.on("data", chunk => {
    data += chunk;
  });

  readStream.on("end", () => {
    callback(null, JSON.parse(data || "[]"));
  });

  readStream.on("error", err => {
    callback(err, null);
  });
};
const writeStudents = (students, callback) => {
  const writeStream = fs.createWriteStream(dataFile);

  writeStream.write(JSON.stringify(students, null, 2));
  writeStream.end();

  writeStream.on("finish", () => callback(null));
  writeStream.on("error", err => callback(err));
};

app.post("/students", (req, res) => {
  readStudents((err, students) => {
    if (err) return res.status(500).json({ error: err.message });

    const { id, name, email, course } = req.body;

    if (students.find(s => s.id === id)) {
      return res.status(400).json({ message: "Student already exists" });
    }

    students.push({ id, name, email, course });

    writeStudents(students, () => {
      res.status(201).json({ message: "Student added successfully" });
    });
  });
});

app.get("/students", (req, res) => {
  readStudents((err, students) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(students);
  });
});
app.get("/students/:id", (req, res) => {
  readStudents((err, students) => {
    const student = students.find(s => s.id === req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
  });
});

app.put("/students/:id", (req, res) => {
  readStudents((err, students) => {
    const index = students.findIndex(s => s.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ message: "Student not found" });
    }
    students[index] = { ...students[index], ...req.body };

    writeStudents(students, () => {
      res.json({ message: "Student updated successfully" });
    });
  });
});

app.delete("/students/:id", (req, res) => {
  readStudents((err, students) => {
    const filtered = students.filter(s => s.id !== req.params.id);

    if (students.length === filtered.length) {
      return res.status(404).json({ message: "Student not found" });
    }

    writeStudents(filtered, () => {
      res.json({ message: "Student deleted successfully" });
    });
  });
});
app.listen(3000, () => {
  console.log(`Server running on http://localhost:3000`);
});
