// server.js
const express = require("express");
const linkedIn = require("linkedin-jobs-api");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rota de health check
app.get("/", (req, res) => {
  res.json({
    status: "online",
    message: "LinkedIn Jobs API - Server is running",
    endpoints: {
      jobs: "/api/jobs",
      jobDetails: "/api/jobs/:id",
    },
  });
});

// Rota principal de busca de vagas
app.get("/api/jobs", async (req, res) => {
  try {
    const {
      keyword = "",
      location = "",
      dateSincePosted = "",
      jobType = "",
      remoteFilter = "",
      salary = "",
      experienceLevel = "",
      limit = "10",
      sortBy = "",
      page = "0",
      has_verification = false,
      under_10_applicants = false,
    } = req.query;

    // Validação básica
    if (!keyword && !location) {
      return res.status(400).json({
        error: "É necessário fornecer pelo menos keyword ou location",
      });
    }

    const queryOptions = {
      keyword,
      location,
      dateSincePosted,
      jobType,
      remoteFilter,
      salary,
      experienceLevel,
      limit,
      sortBy,
      page,
      has_verification: has_verification === "true",
      under_10_applicants: under_10_applicants === "true",
    };

    // Remove campos vazios
    Object.keys(queryOptions).forEach((key) => {
      if (queryOptions[key] === "" || queryOptions[key] === false) {
        delete queryOptions[key];
      }
    });

    console.log("Buscando vagas com filtros:", queryOptions);

    const jobs = await linkedIn.query(queryOptions);

    res.json({
      success: true,
      count: jobs.length,
      filters: queryOptions,
      jobs: jobs,
    });
  } catch (error) {
    console.error("Erro ao buscar vagas:", error);
    res.status(500).json({
      success: false,
      error: "Erro ao buscar vagas no LinkedIn",
      message: error.message,
    });
  }
});

// Rota de busca com filtros múltiplos (POST)
app.post("/api/jobs/search", async (req, res) => {
  try {
    const queryOptions = req.body;

    if (!queryOptions.keyword && !queryOptions.location) {
      return res.status(400).json({
        error: "É necessário fornecer pelo menos keyword ou location",
      });
    }

    console.log("Busca avançada com filtros:", queryOptions);

    const jobs = await linkedIn.query(queryOptions);

    res.json({
      success: true,
      count: jobs.length,
      filters: queryOptions,
      jobs: jobs,
    });
  } catch (error) {
    console.error("Erro na busca avançada:", error);
    res.status(500).json({
      success: false,
      error: "Erro ao buscar vagas no LinkedIn",
      message: error.message,
    });
  }
});

// Rota para buscar vagas recentes
app.get("/api/jobs/recent", async (req, res) => {
  try {
    const { keyword = "", location = "", limit = "20" } = req.query;

    const queryOptions = {
      keyword,
      location,
      dateSincePosted: "24hr",
      sortBy: "recent",
      limit,
    };

    const jobs = await linkedIn.query(queryOptions);

    res.json({
      success: true,
      count: jobs.length,
      type: "recent",
      jobs: jobs,
    });
  } catch (error) {
    console.error("Erro ao buscar vagas recentes:", error);
    res.status(500).json({
      success: false,
      error: "Erro ao buscar vagas recentes",
      message: error.message,
    });
  }
});

// Middleware de erro global
app.use((err, req, res, next) => {
  console.error("Erro não tratado:", err);
  res.status(500).json({
    success: false,
    error: "Erro interno do servidor",
    message: err.message,
  });
});

// Rota 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Rota não encontrada",
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📍 Acesse: http://localhost:${PORT}`);
  console.log(`📋 Documentação: http://localhost:${PORT}/`);
});
