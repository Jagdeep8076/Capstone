import express from "express";
import morgan from "morgan";
import { v7 as uuid } from "uuid";

import { createPod } from "./kubernetes/pod.js";
import { createService } from "./kubernetes/service.js";

const app = express();

app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.get("/api/sandbox/health", (req, res) => {
    res.status(200).json({
        message: "Sandbox API is healthy",
        status: "ok"
    });
});


app.post("/api/sandbox/start", async (req, res) => {

    try {
        const sandboxId = uuid();

        await Promise.all([
            createPod(sandboxId),
            createService(sandboxId)
        ]);

        return res.status(201).json({
            message: "Sandbox Environment Created Successfully",
            sandboxId,
            previewUrl: `http://${sandboxId}.preview.localhost`
        });

    } catch (error) {
        console.error("Sandbox creation failed:", error);

        return res.status(500).json({
            message: "Failed to create Sandbox Environment",
            error: error.message
        });
    }
});

export default app;