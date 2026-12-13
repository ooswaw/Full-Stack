
const http = require("node:http");

const PORT = 3004;

// In-memory storage for all four modules
const database = {
    students: [],
    teachers: [],
    attendance: [],
    marks: []
};

// Auto-increment IDs for each module
const nextId = {
    students: 1,
    teachers: 1,
    attendance: 1,
    marks: 1
};

// Send JSON response
function send(res, status, body) {
    res.writeHead(status, {
        "Content-Type": "application/json"
    });
    res.end(JSON.stringify(body));
}

// Read JSON request body safely
async function readBody(req) {
    let raw = "";

    for await (const chunk of req) {
        raw += chunk;

        if (Buffer.byteLength(raw) > 65536) {
            const error = new Error("Request body too large");
            error.status = 413;
            throw error;
        }
    }

    let data;

    try {
        data = JSON.parse(raw);
    } catch {
        const error = new Error("Invalid JSON");
        error.status = 400;
        throw error;
    }

    if (!data || typeof data !== "object" ||
        Array.isArray(data)) {
        const error = new Error("JSON object required");
        error.status = 400;
        throw error;
    }

    return data;
}

// Validation rules
function validate(module, data) {
    const text = value =>
        typeof value === "string" && value.trim() !== "";

    const validStudentId = id =>
        Number.isInteger(id) &&
        database.students.some(s => s.id === id);

    switch (module) {
        case "students":
            if (!text(data.name) || !text(data.email) ||
                !text(data.department)) {
                return "Student requires name, email and department";
            }
            break;

        case "teachers":
            if (!text(data.name) || !text(data.email) ||
                !text(data.subject)) {
                return "Teacher requires name, email and subject";
            }
            break;

        case "attendance":
            if (!validStudentId(data.studentId)) {
                return "Valid existing studentId required";
            }
            if (!text(data.date) ||
                !["Present", "Absent", "Leave"].includes(data.status)) {
                return "Attendance requires date and valid status";
            }
            break;

        case "marks":
            if (!validStudentId(data.studentId)) {
                return "Valid existing studentId required";
            }
            if (!text(data.subject) ||
                typeof data.score !== "number" ||
                !Number.isFinite(data.score) ||
                data.score < 0 || data.score > 100) {
                return "Marks require subject and score (0-100)";
            }
            break;
    }

    return null;
}

// Allowed fields for each module
const fields = {
    students: ["name", "email", "department"],
    teachers: ["name", "email", "subject"],
    attendance: ["studentId", "date", "status"],
    marks: ["studentId", "subject", "score"]
};

function cleanData(module, body) {
    const result = {};

    for (const field of fields[module]) {
        if (Object.hasOwn(body, field)) {
            result[field] = body[field];
        }
    }

    return result;
}

// Main HTTP Server
const server = http.createServer(async (req, res) => {
    try {
        const url = new URL(req.url, "http://localhost");
        const parts = url.pathname.split("/").filter(Boolean);

        const module = parts[0];

        if (!Object.hasOwn(database, module) || parts.length > 2) {
            return send(res, 404, { error: "Endpoint not found" });
        }

        const collection = database[module];

        let id = null;

        if (parts.length === 2) {
            id = Number(parts[1]);

            if (!Number.isSafeInteger(id) || id <= 0) {
                return send(res, 400, { error: "Invalid ID" });
            }
        }

        // READ ALL
        if (req.method === "GET" && id === null) {
            return send(res, 200, collection);
        }

        // READ ONE
        if (req.method === "GET" && id !== null) {
            const item = collection.find(item => item.id === id);

            if (!item) {
                return send(res, 404, { error: "Record not found" });
            }

            return send(res, 200, item);
        }

        // CREATE
        if (req.method === "POST" && id === null) {
            const body = await readBody(req);
            const data = cleanData(module, body);

            const error = validate(module, data);

            if (error) {
                return send(res, 400, { error });
            }

            const item = {
                id: nextId[module]++,
                ...data
            };

            collection.push(item);

            return send(res, 201, {
                message: "Record created successfully",
                data: item
            });
        }

        // UPDATE
        if (req.method === "PUT" && id !== null) {
            const index = collection.findIndex(item => item.id === id);

            if (index === -1) {
                return send(res, 404, { error: "Record not found" });
            }

            const body = await readBody(req);
            const changes = cleanData(module, body);

            const updatedItem = {
                ...collection[index],
                ...changes,
                id
            };

            const error = validate(module, updatedItem);

            if (error) {
                return send(res, 400, { error });
            }

            collection[index] = updatedItem;

            return send(res, 200, {
                message: "Record updated successfully",
                data: updatedItem
            });
        }

        // DELETE
        if (req.method === "DELETE" && id !== null) {
            const index = collection.findIndex(item => item.id === id);

            if (index === -1) {
                return send(res, 404, { error: "Record not found" });
            }

            // Prevent deleting students referenced by other records
            if (module === "students") {
                const hasAttendance = database.attendance.some(
                    a => a.studentId === id
                );

                const hasMarks = database.marks.some(
                    m => m.studentId === id
                );

                if (hasAttendance || hasMarks) {
                    return send(res, 409, {
                        error: "Delete student's attendance and marks first"
                    });
                }
            }

            const deletedItem = collection.splice(index, 1)[0];

            return send(res, 200, {
                message: "Record deleted successfully",
                data: deletedItem
            });
        }

        return send(res, 405, {
            error: "Method not allowed"
        });

    } catch (error) {
        console.error(error);

        return send(res, error.status || 500, {
            error: error.status ? error.message : "Server error"
        });
    }
});

// Start server
server.listen(PORT, () => {
    console.log("Student Management System started!");
    console.log(`Server: http://localhost:${PORT}`);
    console.log("Available modules:");
    console.log("/students");
    console.log("/teachers");
    console.log("/attendance");
    console.log("/marks");
});
